#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const ROOT = path.join(
  "/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM",
  "course-reference",
  "anthropic-claude-code-in-action"
);

const lessons = [
  { index: 1, section: "What is Claude Code?", sectionDir: "01-what-is-claude-code", lessonDir: "01-introduction", lessonId: "303233", title: "Introduction", mediaId: "rLVnV1aS" },
  { index: 2, section: "What is Claude Code?", sectionDir: "01-what-is-claude-code", lessonDir: "02-what-is-a-coding-assistant", lessonId: "303235", title: "What is a coding assistant?", mediaId: "WQnSCLF3" },
  { index: 3, section: "What is Claude Code?", sectionDir: "01-what-is-claude-code", lessonDir: "03-claude-code-in-action", lessonId: "303242", title: "Claude Code in action", mediaId: "3IQrknws" },
  { index: 4, section: "Getting hands on", sectionDir: "02-getting-hands-on", lessonDir: "04-claude-code-setup", lessonId: "301614", title: "Claude Code setup", mediaId: null },
  { index: 5, section: "Getting hands on", sectionDir: "02-getting-hands-on", lessonDir: "05-project-setup", lessonId: "301615", title: "Project setup", mediaId: null },
  { index: 6, section: "Getting hands on", sectionDir: "02-getting-hands-on", lessonDir: "06-adding-context", lessonId: "303241", title: "Adding context", mediaId: "wWHe1PIF" },
  { index: 7, section: "Getting hands on", sectionDir: "02-getting-hands-on", lessonDir: "07-making-changes", lessonId: "303236", title: "Making changes", mediaId: "v2XzmjpP" },
  { index: 8, section: "Getting hands on", sectionDir: "02-getting-hands-on", lessonDir: "08-course-satisfaction-survey", lessonId: "303701", title: "Course satisfaction survey", mediaId: null },
  { index: 9, section: "Getting hands on", sectionDir: "02-getting-hands-on", lessonDir: "09-controlling-context", lessonId: "303237", title: "Controlling context", mediaId: "pIw5RYqx" },
  { index: 10, section: "Getting hands on", sectionDir: "02-getting-hands-on", lessonDir: "10-custom-commands", lessonId: "303234", title: "Custom commands", mediaId: "ChNLn8eT" },
  { index: 11, section: "Getting hands on", sectionDir: "02-getting-hands-on", lessonDir: "11-mcp-servers-with-claude-code", lessonId: "303239", title: "MCP servers with Claude Code", mediaId: "EkzVe83z" },
  { index: 12, section: "Getting hands on", sectionDir: "02-getting-hands-on", lessonDir: "12-github-integration", lessonId: "303240", title: "Github integration", mediaId: "ZzNXo5m0" },
  { index: 13, section: "Hooks and the SDK", sectionDir: "03-hooks-and-the-sdk", lessonDir: "13-introducing-hooks", lessonId: "312000", title: "Introducing hooks", mediaId: "3uGhMBFx" },
  { index: 14, section: "Hooks and the SDK", sectionDir: "03-hooks-and-the-sdk", lessonDir: "14-defining-hooks", lessonId: "312002", title: "Defining hooks", mediaId: "qzgBYFlx" },
  { index: 15, section: "Hooks and the SDK", sectionDir: "03-hooks-and-the-sdk", lessonDir: "15-implementing-a-hook", lessonId: "312003", title: "Implementing a hook", mediaId: "WpOJxKsp" },
  { index: 16, section: "Hooks and the SDK", sectionDir: "03-hooks-and-the-sdk", lessonDir: "16-gotchas-around-hooks", lessonId: "312423", title: "Gotchas around hooks", mediaId: null },
  { index: 17, section: "Hooks and the SDK", sectionDir: "03-hooks-and-the-sdk", lessonDir: "17-useful-hooks", lessonId: "312004", title: "Useful hooks!", mediaId: "fXIRG62r" },
  { index: 18, section: "Hooks and the SDK", sectionDir: "03-hooks-and-the-sdk", lessonDir: "18-another-useful-hook", lessonId: "312427", title: "Another useful hook", mediaId: null },
  { index: 19, section: "Hooks and the SDK", sectionDir: "03-hooks-and-the-sdk", lessonDir: "19-the-claude-code-sdk", lessonId: "312001", title: "The Claude Code SDK", mediaId: "T2S0k8f2" },
  { index: 20, section: "Wrapping up", sectionDir: "04-wrapping-up", lessonDir: "20-quiz-on-claude-code", lessonId: "308391", title: "Quiz on Claude Code", mediaId: null },
  { index: 21, section: "Wrapping up", sectionDir: "04-wrapping-up", lessonDir: "21-summary-and-next-steps", lessonId: "303238", title: "Summary and next steps", mediaId: "IiL1DO8v" },
];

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
    .replace(/&rdquo;/g, '"');
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function normalizeTitle(input) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "");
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
  const matches = chunk.match(/<(h2|h3|h4|p|li)[^>]*>[\s\S]*?<\/\1>/gi);
  return matches ? matches.join("\n") : "";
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
  out = out.replace(/<\/?(ul|ol|div|span)[^>]*>/gi, "\n");
  out = out.replace(/<[^>]+>/g, "");
  out = decodeHtml(out).replace(/\n{3,}/g, "\n\n").trim();
  return out ? `${out}\n` : "No lesson summary content found.\n";
}

function noteMap() {
  const xmlPath = path.join(ROOT, "course-notes.xml");
  if (!fs.existsSync(xmlPath)) return new Map();
  const xml = fs.readFileSync(xmlPath, "utf8");
  const out = new Map();
  const re = /<note title="([^"]+)">([\s\S]*?)<\/note>/g;
  for (const match of xml.matchAll(re)) {
    out.set(normalizeTitle(match[1]), decodeHtml(match[2].trim()));
  }
  return out;
}

function materialize() {
  const notes = noteMap();

  for (const lesson of lessons) {
    const dir = path.join(ROOT, lesson.sectionDir, lesson.lessonDir);
    const htmlPath = path.join(dir, "page.html");
    if (!fs.existsSync(htmlPath)) continue;

    const html = fs.readFileSync(htmlPath, "utf8");
    const summaryBlock = findBlockById(html, "details-pane-summary-content");
    let summaryInner = summaryBlock ? cleanupSummaryHtml(innerHtml(summaryBlock)) : "";
    if (!summaryInner.trim()) {
      summaryInner = extractFallbackContent(html, lesson.title);
    }
    const pageMd = `# ${lesson.title}\n\n${htmlToMarkdown(summaryInner)}`;
    fs.writeFileSync(path.join(dir, "page.md"), pageMd);

    const note = notes.get(normalizeTitle(lesson.title));
    if (note) {
      fs.writeFileSync(path.join(dir, "notes.md"), `# Notes\n\n${note}\n`);
    }

    const downloadsDir = path.join(dir, "downloads");
    const assetsDir = path.join(dir, "assets");
    const playbackPath = path.join(dir, "playback.json");
    let video = null;
    if (fs.existsSync(playbackPath)) {
      const playback = JSON.parse(fs.readFileSync(playbackPath, "utf8"));
      const item = playback.playlist?.[0] || null;
      if (item) {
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

    const lessonJson = {
      course: "Claude Code in Action",
      section: lesson.section,
      lesson_number: lesson.index,
      title: lesson.title,
      lesson_id: lesson.lessonId,
      source_url: `https://anthropic.skilljar.com/claude-code-in-action/${lesson.lessonId}`,
      saved_at: new Date().toISOString(),
      media_id: lesson.mediaId,
      page_html: path.basename(htmlPath),
      downloads: fs.existsSync(downloadsDir) ? fs.readdirSync(downloadsDir).sort() : [],
      assets: fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir).sort() : [],
      transcripts: fs.readdirSync(dir).filter((name) => /^transcript\..+\.srt$/.test(name)).sort(),
      video_file: fs.existsSync(path.join(dir, "video.mp4")) ? "video.mp4" : null,
      video,
      page_excerpt: stripTags(summaryInner).slice(0, 500),
    };
    fs.writeFileSync(path.join(dir, "lesson.json"), JSON.stringify(lessonJson, null, 2) + "\n");
  }
}

materialize();
