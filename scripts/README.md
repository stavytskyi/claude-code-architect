# Scripts

Repository scripts are split into three roles:

- fetch scripts that export raw Skilljar course content into local staging
- materialize scripts that convert a single export into a readable local reference tree
- curation scripts that copy only canonical study artifacts into `sources/`

The canonical import path is:

1. fetch raw content into ignored `course-reference/`
2. curate it into tracked `sources/`
3. derive working study docs into `working-notes/` and `exams/`
