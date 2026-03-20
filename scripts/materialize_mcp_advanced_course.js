#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const ROOT = path.join(
  "/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM",
  "course-reference",
  "anthropic-model-context-protocol-advanced-topics"
);

const COURSE_SLUG = "model-context-protocol-advanced-topics";
const COURSE_SOURCE_URL = `https://anthropic.skilljar.com/${COURSE_SLUG}/296349`;
const NOTES_KEY = "mcp_advanced";

function pad(num) {
  return String(num).padStart(2, "0");
}

function slugify(input) {
  return input
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

function decodeHtml(text) {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&mdash;/g, "-")
    .replace(/&ndash;/g, "-")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/\u003C/g, "<")
    .replace(/\u003E/g, ">")
    .replace(/\u0022/g, '"')
    .replace(/\u0027/g, "'")
    .replace(/\u002D/g, "-")
    .replace(/\u000D/g, "")
    .replace(/\u000A/g, "\n");
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function normalizeTitle(input) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function htmlToMarkdown(html) {
  let out = html;
  out = out.replace(/<p>\s*<img[^>]*src="([^"]+)"[^>]*>\s*<\/p>/gi, "\n![]($1)\n");
  out = out.replace(/<img[^>]*src="([^"]+)"[^>]*>/gi, "![]($1)");
  out = out.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "\n## $1\n");
  out = out.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "\n### $1\n");
  out = out.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, "\n#### $1\n");
  out = out.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1");
  out = out.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, "\n$1\n");
  out = out.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`");
  out = out.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, "**$1**");
  out = out.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, "*$1*");
  out = out.replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)");
  out = out.replace(/<br\s*\/?>/gi, "\n");
  out = out.replace(/<\/?(ul|ol|div|span|sjwc-[^ >]+)[^>]*>/gi, "\n");
  out = out.replace(/<[^>]+>/g, "");
  out = decodeHtml(out).replace(/\n{3,}/g, "\n\n").trim();
  return out ? `${out}\n` : "No lesson summary content found.\n";
}

function findBlockById(html, id) {
  const startToken = `id="${id}"`;
  const tokenIndex = html.indexOf(startToken);
  if (tokenIndex === -1) return null;
  const start = html.lastIndexOf("<div", tokenIndex);
  if (start === -1) return null;
  let depth = 0;
  for (let i = start; i < html.length; i++) {
    if (html.startsWith("<div", i)) depth += 1;
    if (html.startsWith("</div>", i)) {
      depth -= 1;
      if (depth === 0) return html.slice(start, i + "</div>".length);
    }
  }
  return null;
}

function innerHtml(divHtml) {
  const firstGt = divHtml.indexOf(">");
  const lastClose = divHtml.lastIndexOf("</div>");
  return divHtml.slice(firstGt + 1, lastClose);
}

function cleanupSummaryHtml(html) {
  return html
    .replace(/<div>\s*<h4 class="sj-text-downloads"[\s\S]*?<\/div>\s*/gi, "")
    .replace(/<h4[^>]*>\s*<span>\s*Summary\s*<\/span>\s*<\/h4>/gi, "");
}

function extractFallbackContent(html, title) {
  const start = html.indexOf(`<h2>${title}</h2>`);
  const footer = html.indexOf('<footer id="lp-footer">');
  if (start === -1 || footer === -1 || footer <= start) return "";
  const chunk = html.slice(start, footer);
  const matches = chunk.match(/<(h2|h3|h4|p|li|pre|code)[^>]*>[\s\S]*?<\/\1>/gi);
  return matches ? matches.join("\n") : "";
}

function extractChatData(html) {
  const match = html.match(/window\.__chatData\s*=\s*(\{[\s\S]*?\n\});/);
  if (!match) return {};
  return JSON.parse(match[1]);
}

function courseOverviewMarkdown(html) {
  const match = html.match(/long_description_html:\s*'([^']*)'/);
  if (!match) return null;
  return htmlToMarkdown(decodeHtml(match[1]));
}

function parseLessons(html) {
  const start = html.indexOf('<div id="curriculum-list-2" class="lessons-wrapper">');
  if (start === -1) return [];
  const curriculum = html.slice(start);
  const tokenRe = new RegExp(
    `<h3 class="section-title">([\\s\\S]*?)<\\/h3>|<a href="(\\/${COURSE_SLUG}\\/(\\d+))" class="lesson ([^"]+) [\\s\\S]*?<div class="lesson-row [^"]*"[^>]*title="([^"]+)"`,
    "g"
  );

  const lessons = [];
  let currentSection = "";
  let sectionIndex = 0;
  let lessonIndex = 0;
  let lessonIndexInSection = 0;

  for (const match of curriculum.matchAll(tokenRe)) {
    if (match[1]) {
      currentSection = decodeHtml(match[1].trim());
      sectionIndex += 1;
      lessonIndexInSection = 0;
      continue;
    }
    lessonIndex += 1;
    lessonIndexInSection += 1;
    const href = match[2];
    const lessonId = match[3];
    const className = match[4];
    const title = decodeHtml(match[5].trim());
    const sectionDir = `${pad(sectionIndex)}-${slugify(currentSection)}`;
    const lessonDir = `${pad(lessonIndexInSection)}-${slugify(title)}`;
    let type = "lesson";
    if (className.includes("lesson-video")) type = "video";
    if (className.includes("lesson-modular")) type = "modular";
    if (className.includes("lesson-quiz")) type = "quiz";
    if (className.includes("lesson-pdf")) type = "pdf";
    lessons.push({
      index: lessonIndex,
      section: currentSection,
      section_index: sectionIndex,
      section_dir: sectionDir,
      lesson_index_in_section: lessonIndexInSection,
      lesson_dir: lessonDir,
      title,
      lesson_id: lessonId,
      href,
      source_url: `https://anthropic.skilljar.com${href}`,
      lesson_type: type,
    });
  }
  return lessons;
}

function noteMap(xml) {
  const out = new Map();
  const re = /<note title="([^"]+)">([\s\S]*?)<\/note>/g;
  for (const match of xml.matchAll(re)) {
    out.set(normalizeTitle(match[1]), decodeHtml(match[2].trim()));
  }
  return out;
}

function writeRootFiles(courseTitle, overviewMd, notesXml, lessons) {
  fs.mkdirSync(ROOT, { recursive: true });
  fs.writeFileSync(path.join(ROOT, "course-source.url.txt"), `${COURSE_SOURCE_URL}\n`);
  fs.writeFileSync(path.join(ROOT, "course-notes.xml"), `${notesXml}\n`);
  fs.writeFileSync(path.join(ROOT, "course-notes.md"), `# ${courseTitle} Notes\n\n\`\`\`xml\n${notesXml}\n\`\`\`\n`);
  if (overviewMd) {
    fs.writeFileSync(path.join(ROOT, "course-overview.md"), `# ${courseTitle}\n\n${overviewMd}`);
  }
  fs.writeFileSync(
    path.join(ROOT, "README.md"),
    `# ${courseTitle}\n\nLocal reference export for the Skilljar course.\n\n- Source: https://anthropic.skilljar.com/${COURSE_SLUG}\n- Exported on: ${new Date().toISOString()}\n- Purpose: keep lesson text, downloads, images, notes, and transcripts together for offline reference\n- Video policy: raw video files intentionally skipped for this export\n`
  );

  const lines = [`# ${courseTitle}`, ""];
  let currentSection = "";
  for (const lesson of lessons) {
    if (lesson.section !== currentSection) {
      currentSection = lesson.section;
      lines.push(`## ${currentSection}`, "");
    }
    lines.push(`- ${pad(lesson.lesson_index_in_section)}. ${lesson.title}`);
  }
  fs.writeFileSync(path.join(ROOT, "course-index.md"), `${lines.join("\n")}\n`);
  fs.writeFileSync(path.join(ROOT, "course-manifest.json"), `${JSON.stringify({ course_title: courseTitle, lessons }, null, 2)}\n`);
}

function materializeLessons(courseTitle, lessons, notesByTitle) {
  for (const lesson of lessons) {
    const dir = path.join(ROOT, lesson.section_dir, lesson.lesson_dir);
    fs.mkdirSync(dir, { recursive: true });
    const htmlPath = path.join(dir, "page.html");
    if (!fs.existsSync(htmlPath)) continue;

    const html = fs.readFileSync(htmlPath, "utf8");
    const summaryBlock = findBlockById(html, "details-pane-summary-content");
    let summaryInner = summaryBlock ? cleanupSummaryHtml(innerHtml(summaryBlock)) : "";
    if (!summaryInner.trim()) {
      summaryInner = extractFallbackContent(html, lesson.title);
    }
    fs.writeFileSync(path.join(dir, "page.md"), `# ${lesson.title}\n\n${htmlToMarkdown(summaryInner)}`);

    const note = notesByTitle.get(normalizeTitle(lesson.title));
    if (note) {
      fs.writeFileSync(path.join(dir, "notes.md"), `# Notes\n\n${note}\n`);
    }

    const downloadsDir = path.join(dir, "downloads");
    const assetsDir = path.join(dir, "assets");
    const playbackPath = path.join(dir, "playback.json");

    let video = null;
    let mediaId = null;
    if (fs.existsSync(playbackPath)) {
      const playback = JSON.parse(fs.readFileSync(playbackPath, "utf8"));
      const item = playback.playlist?.[0] || null;
      if (item) {
        mediaId = item.mediaid || null;
        video = {
          duration: item.duration || null,
          poster: item.image || null,
          tracks: (item.tracks || []).map((track) => ({
            label: track.label || null,
            kind: track.kind || null,
            file: track.file || null,
          })),
          sources: (item.sources || []).map((source) => ({
            file: source.file || null,
            type: source.type || null,
            label: source.label || null,
            width: source.width || null,
            height: source.height || null,
            filesize: source.filesize || null,
          })),
        };
      }
    }

    const transcripts = fs.readdirSync(dir).filter((name) => /^transcript\..+\.(srt|vtt)$/.test(name)).sort();
    const lessonJson = {
      course: courseTitle,
      section: lesson.section,
      section_index: lesson.section_index,
      lesson_number: lesson.index,
      lesson_index_in_section: lesson.lesson_index_in_section,
      title: lesson.title,
      lesson_type: lesson.lesson_type,
      lesson_id: lesson.lesson_id,
      source_url: lesson.source_url,
      saved_at: new Date().toISOString(),
      media_id: mediaId,
      page_html: path.basename(htmlPath),
      downloads: fs.existsSync(downloadsDir) ? fs.readdirSync(downloadsDir).sort() : [],
      assets: fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir).sort() : [],
      transcripts,
      video_file: null,
      video,
      page_excerpt: stripTags(summaryInner).slice(0, 500),
    };
    fs.writeFileSync(path.join(dir, "lesson.json"), `${JSON.stringify(lessonJson, null, 2)}\n`);
  }
}

function main() {
  const sourcePath = path.join(ROOT, "course-source.html");
  if (!fs.existsSync(sourcePath)) throw new Error(`Missing course source HTML: ${sourcePath}`);

  const html = fs.readFileSync(sourcePath, "utf8");
  const courseTitleMatch = html.match(/courseTitle:\s*'([^']+)'/);
  const courseTitle = courseTitleMatch ? decodeHtml(courseTitleMatch[1]) : "Model Context Protocol: Advanced Topics";
  const overviewMd = courseOverviewMarkdown(html);
  const chatData = extractChatData(html);
  const notesXml = chatData[NOTES_KEY] || "<notes></notes>";
  const lessons = parseLessons(html);
  const notesByTitle = noteMap(notesXml);

  writeRootFiles(courseTitle, overviewMd, notesXml, lessons);
  materializeLessons(courseTitle, lessons, notesByTitle);
}

main();
