#!/bin/zsh
set -euo pipefail

ROOT="/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/course-reference/anthropic-model-context-protocol-advanced-topics"
COURSE_PAGE="https://anthropic.skilljar.com/model-context-protocol-advanced-topics/296349"

if [[ -z "${SKILLJAR_COOKIE_HEADER:-}" ]]; then
  echo "SKILLJAR_COOKIE_HEADER is required" >&2
  exit 1
fi

mkdir -p "$ROOT"

echo "fetching course source"
curl -s -L --cookie "$SKILLJAR_COOKIE_HEADER" "$COURSE_PAGE" > "$ROOT/course-source.html"

node /Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/scripts/materialize_mcp_advanced_course.js

while IFS=$'\t' read -r section_dir lesson_dir lesson_id url; do
  dir="$ROOT/$section_dir/$lesson_dir"
  mkdir -p "$dir/assets" "$dir/downloads"

  echo "fetching page: $lesson_dir"
  page_html="$(curl -s -L --cookie "$SKILLJAR_COOKIE_HEADER" "$url")"
  printf '%s' "$page_html" > "$dir/page.html"

  image_index=1
  while IFS= read -r image_url; do
    [[ -z "$image_url" ]] && continue
    clean_url="$(printf '%s' "$image_url" | perl -pe 's/&amp;/&/g')"
    ext="${clean_url%%\?*}"
    ext=".${ext##*.}"
    [[ "$ext" == "."* ]] || ext=".bin"
    dest="$dir/assets/image-$(printf '%02d' "$image_index")$ext"
    if [[ ! -f "$dest" ]]; then
      curl -s -L "$clean_url" > "$dest"
    fi
    image_index=$((image_index + 1))
  done < <(
    printf '%s' "$page_html" \
      | rg -o 'https://everpath-course-content[^"]+' \
      | perl -pe 's/&amp;/&/g' \
      | sort -u
  )

  while IFS= read -r download_url; do
    [[ -z "$download_url" ]] && continue
    clean_url="$(printf '%s' "$download_url" | perl -pe 's/&amp;/&/g')"
    file_name="$(basename "${clean_url%%\?*}")"
    dest="$dir/downloads/$file_name"
    if [[ ! -f "$dest" ]]; then
      curl -s -L "$clean_url" > "$dest"
    fi
  done < <(printf '%s' "$page_html" | rg -o 'https://cc\.sj-cdn\.net[^"]+' | sort -u)

  media_id="$(printf '%s' "$page_html" | perl -0ne 'print $1 if /video-id="([A-Za-z0-9]+)"/')"
  if [[ -n "$media_id" ]]; then
    echo "fetching media metadata: $lesson_dir"
    if [[ ! -f "$dir/playback.json" ]]; then
      curl -s -L "https://cdn.jwplayer.com/v2/media/$media_id" > "$dir/playback.json"
    fi

    poster_url="$(node -e 'const fs=require("fs");const x=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));const p=x.playlist?.[0]?.image||"";process.stdout.write(p.replace("?width=720","?width=1920"));' "$dir/playback.json")"
    if [[ -n "$poster_url" && ! -f "$dir/assets/poster.jpg" ]]; then
      curl -s -L "$poster_url" > "$dir/assets/poster.jpg"
    fi

    while IFS=$'\t' read -r label track_url; do
      [[ -z "$track_url" ]] && continue
      lang="$(printf '%s' "$label" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')"
      [[ "$lang" == "thumbnails" ]] && continue
      dest="$dir/transcript.${lang}.srt"
      if [[ ! -f "$dest" ]]; then
        curl -s -L "$track_url" > "$dest"
      fi
    done < <(
      node -e 'const fs=require("fs");const x=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));for (const t of x.playlist?.[0]?.tracks||[]) if (t.kind==="captions") console.log(`${t.label}\t${t.file}`);' "$dir/playback.json"
    )
  fi
done < <(
  node -e 'const fs=require("fs");const manifest=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));for (const lesson of manifest.lessons) console.log(`${lesson.section_dir}\t${lesson.lesson_dir}\t${lesson.lesson_id}\t${lesson.source_url}`);' "$ROOT/course-manifest.json"
)

node /Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/scripts/materialize_mcp_advanced_course.js
