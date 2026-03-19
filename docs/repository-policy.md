# Repository Policy

## Goal

This repository is optimized for fast exam preparation and downstream knowledge workflows such as NotebookLM bundles and optional local RAG.

## Canonical Layer

The canonical layer is the set of files that should be versioned and reviewed:

- `course-overview.md`
- `course-notes.md`
- `page.md`
- normalized `lesson.json`
- `transcript.*`
- meaningful lesson `downloads/`
- exam PDFs and extracted markdown
- curated study documents under `kb/`, `exams/`, and `notebooklm/`

## Raw Layer

The raw layer remains local-only:

- fetched `page.html`
- `playback.json`
- raw `video.mp4`
- posters, thumbnails, logos, favicons
- temporary logs

The raw layer lives under the ignored `course-reference/` tree and serves as staging and regeneration input.

## Commit Strategy

Commit history should be course-oriented and human-readable:

1. bootstrap repository structure
2. add curation rules and tooling
3. import curated source sets course by course
4. add exam-prep knowledge artifacts
