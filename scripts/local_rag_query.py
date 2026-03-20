#!/usr/bin/env python3

from __future__ import annotations

import argparse
import pickle
import re
import sqlite3
from pathlib import Path

import numpy as np


def tokenize_fts(query: str) -> str:
    terms = re.findall(r"[A-Za-z0-9_./:-]+", query.lower())
    terms = [term for term in terms if len(term) > 1]
    return " OR ".join(f'"{term}"' for term in terms[:12])


def bm25_search(conn: sqlite3.Connection, query: str, limit: int) -> list[dict]:
    fts_query = tokenize_fts(query)
    if not fts_query:
        return []
    rows = conn.execute(
        """
        SELECT chunks.id, chunks.path, chunks.title, chunks.chunk_index, chunks.text, bm25(chunks_fts) AS score
        FROM chunks_fts
        JOIN chunks ON chunks.id = chunks_fts.rowid
        WHERE chunks_fts MATCH ?
        ORDER BY score
        LIMIT ?
        """,
        (fts_query, limit),
    ).fetchall()
    return [
        {
            "id": row[0],
            "path": row[1],
            "title": row[2],
            "chunk_index": row[3],
            "text": row[4],
            "bm25_score": float(row[5]),
        }
        for row in rows
    ]


def semantic_search(index_dir: Path, conn: sqlite3.Connection, query: str, limit: int) -> list[dict]:
    with (index_dir / "semantic.pkl").open("rb") as fh:
        model = pickle.load(fh)
    vectors = np.load(index_dir / "semantic_vectors.npy")

    vectorizer = model["vectorizer"]
    svd = model["svd"]
    q = vectorizer.transform([query])
    if svd is not None:
        q = svd.transform(q)
    else:
        q = q.astype(np.float32).toarray()
    q = q.astype(np.float32)
    norm = np.linalg.norm(q)
    if norm == 0:
        return []
    q = q / norm

    scores = vectors @ q[0]
    top_idx = np.argpartition(scores, -min(limit, len(scores)))[-min(limit, len(scores)) :]
    top_idx = top_idx[np.argsort(scores[top_idx])[::-1]]

    results = []
    for idx in top_idx:
        rowid = int(idx) + 1
        row = conn.execute(
            "SELECT id, path, title, chunk_index, text FROM chunks WHERE id = ?",
            (rowid,),
        ).fetchone()
        if row is None:
            continue
        results.append(
            {
                "id": row[0],
                "path": row[1],
                "title": row[2],
                "chunk_index": row[3],
                "text": row[4],
                "semantic_score": float(scores[idx]),
            }
        )
    return results


def rrf_merge(bm25: list[dict], semantic: list[dict], limit: int) -> list[dict]:
    by_id: dict[int, dict] = {}

    for rank, item in enumerate(bm25, start=1):
        merged = by_id.setdefault(item["id"], dict(item))
        merged["rrf"] = merged.get("rrf", 0.0) + 1.0 / (60 + rank)
        merged["bm25_rank"] = rank

    for rank, item in enumerate(semantic, start=1):
        merged = by_id.setdefault(item["id"], dict(item))
        merged["rrf"] = merged.get("rrf", 0.0) + 1.0 / (60 + rank)
        merged["semantic_rank"] = rank
        if "semantic_score" in item:
            merged["semantic_score"] = item["semantic_score"]

    return sorted(by_id.values(), key=lambda item: item["rrf"], reverse=True)[:limit]


def preview(text: str, max_chars: int = 320) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    return text if len(text) <= max_chars else text[: max_chars - 1] + "…"


def main() -> None:
    parser = argparse.ArgumentParser(description="Query the local hybrid search index.")
    parser.add_argument("query", help="Search query")
    parser.add_argument("--index-dir", default=".local-rag", help="Index directory")
    parser.add_argument("--limit", type=int, default=8, help="Number of results")
    args = parser.parse_args()

    index_dir = Path(args.index_dir).resolve()
    conn = sqlite3.connect(index_dir / "index.sqlite")

    bm25 = bm25_search(conn, args.query, limit=max(args.limit * 3, 20))
    semantic = semantic_search(index_dir, conn, args.query, limit=max(args.limit * 3, 20))
    merged = rrf_merge(bm25, semantic, args.limit)

    for idx, item in enumerate(merged, start=1):
        print(f"{idx}. {item['path']}#chunk-{item['chunk_index']}")
        print(f"   title: {item['title']}")
        if "bm25_rank" in item or "semantic_rank" in item:
            print(
                f"   ranks: bm25={item.get('bm25_rank', '-')}, semantic={item.get('semantic_rank', '-')}, rrf={item['rrf']:.4f}"
            )
        print(f"   {preview(item['text'])}")
        print()


if __name__ == "__main__":
    main()
