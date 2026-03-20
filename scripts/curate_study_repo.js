#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const ROOT = "/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM";
const RAW_ROOT = path.join(ROOT, "course-reference");
const SOURCES_ROOT = path.join(ROOT, "sources");

const COURSES = [
  {
    rawDir: "anthropic-introduction-to-model-context-protocol",
    targetDir: "introduction-to-model-context-protocol",
  },
  {
    rawDir: "anthropic-model-context-protocol-advanced-topics",
    targetDir: "model-context-protocol-advanced-topics",
  },
  {
    rawDir: "anthropic-building-with-the-claude-api",
    targetDir: "building-with-the-claude-api",
  },
  {
    rawDir: "anthropic-claude-code-in-action",
    targetDir: "claude-code-in-action",
  },
  {
    rawDir: "anthropic-ai-fluency-framework-foundations",
    targetDir: "ai-fluency-framework-foundations",
  },
];

const ROOT_FILES = [
  "README.md",
  "course-index.md",
  "course-overview.md",
  "course-notes.md",
  "course-notes.xml",
];

const KEEP_DOWNLOAD_EXTS = new Set([
  ".pdf",
  ".zip",
  ".ipynb",
  ".csv",
  ".tsv",
  ".json",
  ".jsonl",
  ".yaml",
  ".yml",
  ".txt",
  ".md",
  ".docx",
  ".pptx",
  ".ppt",
  ".xlsx",
  ".xls",
  ".py",
  ".js",
  ".ts",
  ".jsx",
  ".tsx",
  ".sql",
  ".xml",
  ".html",
  ".css",
  ".sh",
  ".rb",
  ".go",
  ".java",
  ".c",
  ".cpp",
  ".h",
  ".hpp",
  ".swift",
  ".kt",
  ".rs",
]);

const DROP_DOWNLOAD_PATTERNS = [
  /^favicon(\.|$)/i,
  /^header-logo(\.|$)/i,
  /^logo(\.|$)/i,
];

function canonicalTranscriptName(name) {
  if (/^transcript\..+\.(srt|vtt)$/i.test(name)) return name;
  if (/^video\.en-orig\.(srt|vtt)$/i.test(name)) {
    return name.replace(/^video\.en-orig/i, "transcript.english.orig");
  }
  if (/^video\.en\.(srt|vtt)$/i.test(name)) {
    return name.replace(/^video\.en/i, "transcript.english");
  }
  return null;
}

function transcriptNamesFromRaw(raw) {
  return (raw.transcripts || [])
    .map(canonicalTranscriptName)
    .filter(Boolean);
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFile(src, dest) {
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function safeRemoveDir(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
}

function shouldKeepDownload(name) {
  const base = path.basename(name);
  if (DROP_DOWNLOAD_PATTERNS.some((pattern) => pattern.test(base))) return false;
  return KEEP_DOWNLOAD_EXTS.has(path.extname(base).toLowerCase());
}

function normalizeLessonJson(srcPath, destPath) {
  const raw = JSON.parse(fs.readFileSync(srcPath, "utf8"));
  const normalized = {
    course: raw.course,
    section: raw.section,
    section_index: raw.section_index,
    lesson_number: raw.lesson_number,
    lesson_index_in_section: raw.lesson_index_in_section,
    title: raw.title,
    lesson_type: raw.lesson_type,
    lesson_id: raw.lesson_id,
    source_url: raw.source_url,
    saved_at: raw.saved_at,
    media_id: raw.media_id ?? null,
    downloads: (raw.downloads || []).filter(shouldKeepDownload),
    transcripts: transcriptNamesFromRaw(raw),
    page_excerpt: raw.page_excerpt || "",
    video: raw.video || null,
  };
  ensureDir(path.dirname(destPath));
  fs.writeFileSync(destPath, JSON.stringify(normalized, null, 2) + "\n");
}

function isLessonDir(dir) {
  return fs.existsSync(path.join(dir, "lesson.json"));
}

function copyLessonDir(rawLessonDir, destLessonDir) {
  ensureDir(destLessonDir);

  for (const name of ["page.md", "notes.md"]) {
    const src = path.join(rawLessonDir, name);
    if (fs.existsSync(src)) copyFile(src, path.join(destLessonDir, name));
  }

  normalizeLessonJson(path.join(rawLessonDir, "lesson.json"), path.join(destLessonDir, "lesson.json"));

  for (const entry of fs.readdirSync(rawLessonDir)) {
    const canonicalName = canonicalTranscriptName(entry);
    if (canonicalName) {
      copyFile(path.join(rawLessonDir, entry), path.join(destLessonDir, canonicalName));
    }
  }

  const rawDownloadsDir = path.join(rawLessonDir, "downloads");
  if (fs.existsSync(rawDownloadsDir)) {
    const kept = fs.readdirSync(rawDownloadsDir).filter(shouldKeepDownload);
    if (kept.length) {
      const destDownloadsDir = path.join(destLessonDir, "downloads");
      ensureDir(destDownloadsDir);
      for (const entry of kept) {
        copyFile(path.join(rawDownloadsDir, entry), path.join(destDownloadsDir, entry));
      }
    }
  }
}

function walkCourse(rawCourseDir, destCourseDir) {
  const stack = [[rawCourseDir, destCourseDir]];

  while (stack.length) {
    const [srcDir, outDir] = stack.pop();
    const entries = fs.readdirSync(srcDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const childSrc = path.join(srcDir, entry.name);
      const childDest = path.join(outDir, entry.name);
      if (isLessonDir(childSrc)) {
        copyLessonDir(childSrc, childDest);
      } else {
        stack.push([childSrc, childDest]);
      }
    }
  }
}

function curateCourse(course) {
  const rawCourseDir = path.join(RAW_ROOT, course.rawDir);
  const destCourseDir = path.join(SOURCES_ROOT, course.targetDir);
  if (!fs.existsSync(rawCourseDir)) {
    throw new Error(`Missing raw course directory: ${rawCourseDir}`);
  }

  safeRemoveDir(destCourseDir);
  ensureDir(destCourseDir);

  for (const name of ROOT_FILES) {
    const src = path.join(rawCourseDir, name);
    if (fs.existsSync(src)) copyFile(src, path.join(destCourseDir, name));
  }

  walkCourse(rawCourseDir, destCourseDir);
}

function main() {
  const args = process.argv.slice(2);
  const only = args[0] && args[0] !== "--all" ? args[0] : null;
  const selected = only
    ? COURSES.filter((course) => course.targetDir === only || course.rawDir === only)
    : COURSES;

  if (!selected.length) {
    throw new Error(`Unknown course key: ${only}`);
  }

  ensureDir(SOURCES_ROOT);
  for (const course of selected) curateCourse(course);
}

main();
