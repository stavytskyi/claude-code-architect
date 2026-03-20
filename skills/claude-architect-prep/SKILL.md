---
name: claude-architect-prep
description: Use when working in this repository on Claude Certified Architect exam prep, course-source navigation, or local hybrid RAG queries. This skill covers how to use `sources/`, `exams/`, `working-notes/`, and the local `.local-rag/` index built by the repo scripts.
---

# Claude Architect Prep

Use this skill when the task is about this repository's study content, exam prep flow, or local search across the imported course materials.

## Repository Layout

- `sources/` holds the canonical course materials
- `exams/` holds exam guides and official exam-related source material
- `working-notes/` holds derived navigation docs for this repo
- `course-reference/` is local raw staging and is not the default source for answers

Prefer `sources/`, `exams/`, and `working-notes/` for normal work. Use `course-reference/` only when you explicitly need raw artifacts that are not in the canonical layer.

## Local RAG Workflow

The local search index is stored in `.local-rag/` and is intentionally ignored by git.

Rebuild the index when:

- `.local-rag/` does not exist
- source files changed materially
- search results look stale

Build command:

```bash
python3 scripts/local_rag_build.py
```

Query command:

```bash
python3 scripts/local_rag_query.py "your query" --limit 8
```

This search is hybrid:

- `BM25` for exact terms like `CLAUDE.md`, `StreamableHTTP`, `sampling`
- semantic ranking via local TF-IDF + latent semantic vectors for meaning-level similarity
- `RRF` merges both rankings

## Working Pattern

1. Run the local RAG query for the user's topic.
2. Open the top matching files in `sources/`, `exams/`, or `working-notes/`.
3. Verify against the underlying source files before answering.
4. Cite repo paths in responses when explaining where the answer came from.

Do not answer only from `working-notes/` if the user needs precise source fidelity. Treat `working-notes/` as navigation, not as the final authority.

## High-Value Queries

- MCP topics: `python3 scripts/local_rag_query.py "StreamableHTTP roots sampling resources prompts" --limit 8`
- Claude Code topics: `python3 scripts/local_rag_query.py "CLAUDE.md custom commands hooks plan mode" --limit 8`
- Exam topics: `python3 scripts/local_rag_query.py "exam domains structured output reliability" --limit 8`

## NotebookLM Guidance

If the task is to prepare NotebookLM-ready material, start from:

- `sources/`
- `exams/`
- `working-notes/`

Do not derive NotebookLM uploads from `course-reference/` unless the canonical layer is missing something important.

Do not generate flashcards by default. NotebookLM should own that downstream transformation unless the user explicitly asks for repo-managed flashcard source material.
