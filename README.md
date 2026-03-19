# Claude Architect Exam Prep

Canonical study repository for Claude Certified Architect prep.

## Layout

- `courses/` - curated course material derived from local raw exports
- `exams/` - exam guides, domain maps, question banks, and prep artifacts
- `kb/` - normalized knowledge docs and cross-course indexes
- `notebooklm/` - compact bundles intended for NotebookLM upload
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
