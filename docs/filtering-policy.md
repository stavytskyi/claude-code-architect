# Filtering Policy

## Included In Canonical `sources/`

- `course-overview.md`
- `course-notes.md`
- `course-index.md`
- `README.md`
- `page.md`
- `notes.md`
- normalized `lesson.json`
- every `transcript.*.srt` or `transcript.*.vtt`
- meaningful lesson `downloads/`

## Excluded From Canonical `sources/`

- `page.html`
- `playback.json`
- `video.mp4`
- `assets/`
- poster images and thumbnails
- decorative site downloads such as:
  - `favicon.*`
  - `header-logo.*`
  - duplicated site chrome assets

## Meaningful `downloads/` Allowlist

Files are kept when they are instructional or executable source material, for example:

- `.pdf`
- `.zip`
- `.ipynb`
- `.csv`
- `.tsv`
- `.json`
- `.jsonl`
- `.yaml`
- `.yml`
- `.txt`
- `.md`
- `.docx`
- `.pptx`
- `.ppt`
- `.xlsx`
- `.xls`
- `.py`
- `.js`
- `.ts`
- `.jsx`
- `.tsx`
- `.sql`
- `.xml`
- `.html`
- `.css`
- `.sh`
- `.rb`
- `.go`
- `.java`
- `.c`
- `.cpp`
- `.h`
- `.hpp`
- `.swift`
- `.kt`
- `.rs`

Image files are excluded by default unless they are bundled in a meaningful archive.
