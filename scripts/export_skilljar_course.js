#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(
  "/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM",
  "course-reference",
  "anthropic-claude-code-in-action"
);

const COURSE_URL = "https://anthropic.skilljar.com/claude-code-in-action";
const COOKIE_HEADER = process.env.SKILLJAR_COOKIE_HEADER;

if (!COOKIE_HEADER) {
  console.error("SKILLJAR_COOKIE_HEADER is required");
  process.exit(1);
}

const SECTION_ORDER = [
  "What is Claude Code?",
  "Getting hands on",
  "Hooks and the SDK",
  "Wrapping up",
];

const lessons = [
  { index: 1, section: "What is Claude Code?", lessonId: "303233", title: "Introduction", mediaId: "rLVnV1aS" },
  { index: 2, section: "What is Claude Code?", lessonId: "303235", title: "What is a coding assistant?", mediaId: "WQnSCLF3" },
  { index: 3, section: "What is Claude Code?", lessonId: "303242", title: "Claude Code in action", mediaId: "3IQrknws" },
  { index: 4, section: "Getting hands on", lessonId: "301614", title: "Claude Code setup", mediaId: null },
  { index: 5, section: "Getting hands on", lessonId: "301615", title: "Project setup", mediaId: null },
  { index: 6, section: "Getting hands on", lessonId: "303241", title: "Adding context", mediaId: "wWHe1PIF" },
  { index: 7, section: "Getting hands on", lessonId: "303236", title: "Making changes", mediaId: "v2XzmjpP" },
  { index: 8, section: "Getting hands on", lessonId: "303701", title: "Course satisfaction survey", mediaId: null },
  { index: 9, section: "Getting hands on", lessonId: "303237", title: "Controlling context", mediaId: "pIw5RYqx" },
  { index: 10, section: "Getting hands on", lessonId: "303234", title: "Custom commands", mediaId: "ChNLn8eT" },
  { index: 11, section: "Getting hands on", lessonId: "303239", title: "MCP servers with Claude Code", mediaId: "EkzVe83z" },
  { index: 12, section: "Getting hands on", lessonId: "303240", title: "Github integration", mediaId: "ZzNXo5m0" },
  { index: 13, section: "Hooks and the SDK", lessonId: "312000", title: "Introducing hooks", mediaId: "3uGhMBFx" },
  { index: 14, section: "Hooks and the SDK", lessonId: "312002", title: "Defining hooks", mediaId: "qzgBYFlx" },
  { index: 15, section: "Hooks and the SDK", lessonId: "312003", title: "Implementing a hook", mediaId: "WpOJxKsp" },
  { index: 16, section: "Hooks and the SDK", lessonId: "312423", title: "Gotchas around hooks", mediaId: null },
  { index: 17, section: "Hooks and the SDK", lessonId: "312004", title: "Useful hooks!", mediaId: "fXIRG62r" },
  { index: 18, section: "Hooks and the SDK", lessonId: "312427", title: "Another useful hook", mediaId: null },
  { index: 19, section: "Hooks and the SDK", lessonId: "312001", title: "The Claude Code SDK", mediaId: "T2S0k8f2" },
  { index: 20, section: "Wrapping up", lessonId: "308391", title: "Quiz on Claude Code", mediaId: null },
  { index: 21, section: "Wrapping up", lessonId: "303238", title: "Summary and next steps", mediaId: "IiL1DO8v" },
];

function slugify(input) {
  return input
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

function normalizeTitle(input) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function curlToString(url, extraArgs = []) {
  return execFileSync(
    "curl",
    ["-s", "-L", "--cookie", COOKIE_HEADER, ...extraArgs, url],
    { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 }
  );
}

function curlDownload(url, dest, withCookie = false) {
  ensureDir(path.dirname(dest));
  const args = ["-s", "-L"];
  if (withCookie) {
    args.push("--cookie", COOKIE_HEADER);
  }
  args.push(url, "-o", dest);
  execFileSync("curl", args, { stdio: "inherit" });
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
    .replace(/&rdquo;/g, '"');
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function findBlockById(html, id) {
  const startToken = `id="${id}"`;
  const tokenIndex = html.indexOf(startToken);
  if (tokenIndex === -1) return null;
  const start = html.lastIndexOf("<div", tokenIndex);
  if (start === -1) return null;

  let depth = 0;
  for (let i = start; i < html.length; i++) {
    if (html.startsWith("<div", i)) {
      depth += 1;
      continue;
    }
    if (html.startsWith("</div>", i)) {
      depth -= 1;
      if (depth === 0) {
        return html.slice(start, i + "</div>".length);
      }
    }
  }
  return null;
}

function innerHtml(divHtml) {
  const firstGt = divHtml.indexOf(">");
  const lastClose = divHtml.lastIndexOf("</div>");
  return divHtml.slice(firstGt + 1, lastClose);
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
  out = decodeHtml(out);
  out = out.replace(/\n{3,}/g, "\n\n");
  return out.trim() + "\n";
}

function extractLinks(html) {
  const links = [];
  const re = /<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(re)) {
    const href = decodeHtml(match[1]);
    const text = stripTags(match[2]);
    if (href && text) links.push({ href, text });
  }
  return links;
}

function extractImages(html) {
  const images = [];
  const re = /<img[^>]*src="([^"]+)"[^>]*>/gi;
  for (const match of html.matchAll(re)) {
    images.push(decodeHtml(match[1]));
  }
  return [...new Set(images)];
}

function extractNoteMap() {
  const notesPath = path.join(ROOT, "course-notes.xml");
  if (!fs.existsSync(notesPath)) return new Map();
  const xml = fs.readFileSync(notesPath, "utf8");
  const map = new Map();
  const re = /<note title="([^"]+)">([\s\S]*?)<\/note>/g;
  for (const match of xml.matchAll(re)) {
    map.set(normalizeTitle(match[1]), decodeHtml(match[2].trim()) + "\n");
  }
  return map;
}

function downloadVideoAssets(lessonDir, mediaId) {
  const playbackUrl = `https://cdn.jwplayer.com/v2/sites/Lc4Rn1s0/media/${mediaId}/playback.json`;
  const playbackJson = curlToString(playbackUrl);
  fs.writeFileSync(path.join(lessonDir, "playback.json"), playbackJson);
  const playback = JSON.parse(playbackJson);
  const item = playback.playlist[0];

  if (item.image) {
    curlDownload(item.image.replace("?width=720", "?width=1920"), path.join(lessonDir, "assets", "poster.jpg"));
  }

  for (const track of item.tracks || []) {
    if (track.kind === "captions") {
      const lang = (track.label || "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      curlDownload(track.file, path.join(lessonDir, `transcript.${lang}.srt`));
    }
  }

  const videoPath = path.join(lessonDir, "video.mp4");
  if (!fs.existsSync(videoPath)) {
    execFileSync(
      "yt-dlp",
      [item.sources[0].file, "-o", videoPath],
      { stdio: "inherit", maxBuffer: 100 * 1024 * 1024 }
    );
  }

  return {
    duration: item.duration,
    poster: item.image,
    tracks: (item.tracks || []).map((track) => ({
      label: track.label || null,
      kind: track.kind,
      file: track.file,
    })),
    sources: (item.sources || []).map((source) => ({
      file: source.file,
      type: source.type || null,
      label: source.label || null,
      width: source.width || null,
      height: source.height || null,
      filesize: source.filesize || null,
    })),
  };
}

function writeTextFile(dest, content) {
  fs.writeFileSync(dest, content.endsWith("\n") ? content : `${content}\n`);
}

function main() {
  ensureDir(ROOT);
  const noteMap = extractNoteMap();

  for (const lesson of lessons) {
    const sectionIndex = String(SECTION_ORDER.indexOf(lesson.section) + 1).padStart(2, "0");
    const sectionDir = path.join(ROOT, `${sectionIndex}-${slugify(lesson.section)}`);
    const lessonDir = path.join(
      sectionDir,
      `${String(lesson.index).padStart(2, "0")}-${slugify(lesson.title)}`
    );
    ensureDir(path.join(lessonDir, "assets"));
    ensureDir(path.join(lessonDir, "downloads"));

    const url = `${COURSE_URL}/${lesson.lessonId}`;
    const html = curlToString(url);
    writeTextFile(path.join(lessonDir, "page.html"), html);

    const summaryBlock = findBlockById(html, "details-pane-summary-content");
    const summaryInner = summaryBlock ? innerHtml(summaryBlock) : "";
    const pageMd = `# ${lesson.title}\n\n` + (summaryInner ? htmlToMarkdown(summaryInner) : "No lesson summary content found.\n");
    writeTextFile(path.join(lessonDir, "page.md"), pageMd);

    const images = extractImages(summaryInner);
    images.forEach((src, idx) => {
      const ext = path.extname(new URL(src).pathname) || ".bin";
      const fileName = `image-${String(idx + 1).padStart(2, "0")}${ext}`;
      curlDownload(src, path.join(lessonDir, "assets", fileName));
    });

    const links = extractLinks(summaryInner);
    const downloaded = [];
    for (const link of links) {
      if (/cc\\.sj-cdn\\.net|response-content-disposition=attachment/i.test(link.href) || /\.(zip|pdf|json|txt|md)$/i.test(link.href)) {
        const name = slugify(link.text) || `download-${downloaded.length + 1}`;
        const urlObj = new URL(link.href);
        const ext = path.extname(urlObj.pathname) || "";
        const dest = path.join(lessonDir, "downloads", `${name}${ext}`);
        curlDownload(link.href, dest, false);
        downloaded.push({ text: link.text, href: link.href, local_file: path.basename(dest) });
      }
    }

    let videoMeta = null;
    if (lesson.mediaId) {
      videoMeta = downloadVideoAssets(lessonDir, lesson.mediaId);
    }

    const note = noteMap.get(normalizeTitle(lesson.title));
    if (note) {
      writeTextFile(path.join(lessonDir, "notes.md"), `# Notes\n\n${note}`);
    }

    const lessonJson = {
      course: "Claude Code in Action",
      section: lesson.section,
      lesson_number: lesson.index,
      title: lesson.title,
      lesson_id: lesson.lessonId,
      source_url: url,
      saved_at: new Date().toISOString(),
      media_id: lesson.mediaId,
      downloads: downloaded,
      extracted_images: images.map((src, idx) => ({
        source_url: src,
        local_file: `image-${String(idx + 1).padStart(2, "0")}${path.extname(new URL(src).pathname) || ".bin"}`,
      })),
      video: videoMeta,
    };
    writeTextFile(path.join(lessonDir, "lesson.json"), JSON.stringify(lessonJson, null, 2));
    console.log(`exported ${lesson.index}: ${lesson.title}`);
  }
}

main();
