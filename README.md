# Claude Architect Exam Prep

Canonical study repository for Claude Certified Architect prep.

## Layout

- `sources/` - curated course material derived from local raw exports
- `exams/` - exam guides, domain maps, question banks, and prep artifacts
- `working-notes/` - derived working indexes and study navigation docs
- `scripts/` - reproducible fetch, materialize, and curation tooling
- `docs/` - repository policy and filtering rules
- `source/` - documentation about local raw/staging sources

## Canonical vs Raw

This repository tracks the canonical study layer, not archival raw exports.

Tracked by default:

- course overviews and course notes
- lesson summaries as markdown
- normalized lesson metadata
- transcripts
- meaningful instructional downloads
- exam guides and derived study artifacts

Not tracked by default:

- raw HTML
- playback metadata
- raw video files
- decorative site assets
- temporary logs and staging output

Raw exports remain available locally under the ignored `course-reference/` tree and can be regenerated from `scripts/`.

## Pipeline

1. Fetch or refresh raw course exports into local `course-reference/`.
2. Run curation scripts to materialize normalized content into `sources/`.
3. Add exam prep artifacts under `exams/` and `working-notes/`.

See [docs/repository-policy.md](/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/docs/repository-policy.md) and [docs/filtering-policy.md](/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/docs/filtering-policy.md) for the canonical contract.
