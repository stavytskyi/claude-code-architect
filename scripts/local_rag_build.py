#!/usr/bin/env python3

from __future__ import annotations

import argparse
import hashlib
import json
import pickle
import re
import sqlite3
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer


TEXT_EXTENSIONS = {".md", ".json", ".srt", ".vtt", ".txt", ".xml"}
SOURCE_DIRS = ("sources", "exams", "working-notes")
CHUNK_SIZE = 1400
CHUNK_OVERLAP = 200
MAX_FEATURES = 50000
MAX_COMPONENTS = 256


@dataclass
class Chunk:
    path: str
    title: str
    chunk_index: int
    text: str


def read_text(path: Path) -> str:
    suffix = path.suffix.lower()
    raw = path.read_text(encoding="utf-8", errors="ignore")

    if suffix in {".srt", ".vtt"}:
        lines = []
        for line in raw.splitlines():
            stripped = line.strip()
            if not stripped:
                continue
            if stripped.isdigit():
                continue
            if "-->" in stripped:
                continue
            if stripped.upper() == "WEBVTT":
                continue
            lines.append(stripped)
        return "\n".join(lines)

    if suffix == ".json":
        try:
            data = json.loads(raw)
            if isinstance(data, dict):
                parts = []
                for key in [
                    "course",
                    "section",
                    "title",
                    "lesson_id",
                    "source_url",
                    "page_excerpt",
                ]:
                    value = data.get(key)
                    if value:
                        parts.append(f"{key}: {value}")
                return "\n".join(parts) if parts else raw
        except Exception:
            return raw
        return raw

    if suffix == ".xml":
        try:
            root = ET.fromstring(raw)
            text = " ".join(t.strip() for t in root.itertext() if t.strip())
            return text or raw
        except Exception:
            return raw

    return raw


def normalize_whitespace(text: str) -> str:
    text = text.replace("\r", "\n")
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def chunk_text(text: str, chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> list[str]:
    text = normalize_whitespace(text)
    if not text:
        return []

    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    if not paragraphs:
        return [text]

    chunks: list[str] = []
    current = ""
    for paragraph in paragraphs:
        candidate = f"{current}\n\n{paragraph}".strip() if current else paragraph
        if len(candidate) <= chunk_size:
            current = candidate
            continue

        if current:
            chunks.append(current)

        if len(paragraph) <= chunk_size:
            current = paragraph
            continue

        start = 0
        while start < len(paragraph):
            end = min(len(paragraph), start + chunk_size)
            piece = paragraph[start:end].strip()
            if piece:
                chunks.append(piece)
            if end >= len(paragraph):
                break
            start = max(end - overlap, start + 1)
        current = ""

    if current:
        chunks.append(current)

    return chunks


def collect_chunks(root: Path) -> list[Chunk]:
    chunks: list[Chunk] = []

    for source_dir in SOURCE_DIRS:
        base = root / source_dir
        if not base.exists():
            continue
        for path in sorted(base.rglob("*")):
            if not path.is_file() or path.suffix.lower() not in TEXT_EXTENSIONS:
                continue
            text = read_text(path)
            text = normalize_whitespace(text)
            if not text:
                continue
            title = path.stem
            for idx, piece in enumerate(chunk_text(text)):
                chunks.append(
                    Chunk(
                        path=str(path.relative_to(root)),
                        title=title,
                        chunk_index=idx,
                        text=piece,
                    )
                )
    return chunks


def init_db(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.executescript(
        """
        DROP TABLE IF EXISTS chunks;
        DROP TABLE IF EXISTS meta;
        DROP TABLE IF EXISTS chunks_fts;

        CREATE TABLE chunks (
          id INTEGER PRIMARY KEY,
          path TEXT NOT NULL,
          title TEXT NOT NULL,
          chunk_index INTEGER NOT NULL,
          text TEXT NOT NULL
        );

        CREATE VIRTUAL TABLE chunks_fts USING fts5(
          text,
          content='chunks',
          content_rowid='id'
        );

        CREATE TABLE meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
        """
    )
    return conn


def save_semantic_index(index_dir: Path, chunks: list[Chunk]) -> None:
    texts = [chunk.text for chunk in chunks]
    vectorizer = TfidfVectorizer(
        lowercase=True,
        strip_accents="unicode",
        stop_words="english",
        ngram_range=(1, 2),
        max_features=MAX_FEATURES,
    )
    tfidf = vectorizer.fit_transform(texts)

    n_features = tfidf.shape[1]
    if n_features >= 2:
        n_components = min(MAX_COMPONENTS, n_features - 1, tfidf.shape[0] - 1)
    else:
        n_components = 1
    n_components = max(1, n_components)

    if n_components >= tfidf.shape[1]:
        dense = tfidf.astype(np.float32).toarray()
        model = {"vectorizer": vectorizer, "svd": None}
    else:
        svd = TruncatedSVD(n_components=n_components, random_state=0)
        dense = svd.fit_transform(tfidf).astype(np.float32)
        model = {"vectorizer": vectorizer, "svd": svd}

    norms = np.linalg.norm(dense, axis=1, keepdims=True)
    norms[norms == 0] = 1.0
    dense = dense / norms

    with (index_dir / "semantic.pkl").open("wb") as fh:
        pickle.dump(model, fh)
    np.save(index_dir / "semantic_vectors.npy", dense)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build a local hybrid search index for this repo.")
    parser.add_argument("--root", default=".", help="Repository root")
    parser.add_argument("--index-dir", default=".local-rag", help="Output directory for the local index")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    index_dir = (root / args.index_dir).resolve()
    index_dir.mkdir(parents=True, exist_ok=True)

    chunks = collect_chunks(root)
    if not chunks:
        raise SystemExit("No indexable text files found.")

    conn = init_db(index_dir / "index.sqlite")
    for chunk in chunks:
        cursor = conn.execute(
            "INSERT INTO chunks(path, title, chunk_index, text) VALUES (?, ?, ?, ?)",
            (chunk.path, chunk.title, chunk.chunk_index, chunk.text),
        )
        rowid = cursor.lastrowid
        conn.execute("INSERT INTO chunks_fts(rowid, text) VALUES (?, ?)", (rowid, chunk.text))

    digest = hashlib.sha256(
        "\n".join(f"{chunk.path}:{chunk.chunk_index}:{len(chunk.text)}" for chunk in chunks).encode("utf-8")
    ).hexdigest()
    conn.execute("INSERT INTO meta(key, value) VALUES (?, ?)", ("chunk_count", str(len(chunks))))
    conn.execute("INSERT INTO meta(key, value) VALUES (?, ?)", ("build_fingerprint", digest))
    conn.commit()
    conn.close()

    save_semantic_index(index_dir, chunks)
    print(f"Indexed {len(chunks)} chunks into {index_dir}")


if __name__ == "__main__":
    main()
