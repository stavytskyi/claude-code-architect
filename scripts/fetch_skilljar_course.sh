#!/bin/zsh
set -euo pipefail

ROOT="/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/course-reference/anthropic-claude-code-in-action"

if [[ -z "${SKILLJAR_COOKIE_HEADER:-}" ]]; then
  echo "SKILLJAR_COOKIE_HEADER is required" >&2
  exit 1
fi

lessons=(
  "01-what-is-claude-code|01-introduction|303233|https://anthropic.skilljar.com/claude-code-in-action/303233|rLVnV1aS"
  "01-what-is-claude-code|02-what-is-a-coding-assistant|303235|https://anthropic.skilljar.com/claude-code-in-action/303235|WQnSCLF3"
  "01-what-is-claude-code|03-claude-code-in-action|303242|https://anthropic.skilljar.com/claude-code-in-action/303242|3IQrknws"
  "02-getting-hands-on|04-claude-code-setup|301614|https://anthropic.skilljar.com/claude-code-in-action/301614|"
  "02-getting-hands-on|05-project-setup|301615|https://anthropic.skilljar.com/claude-code-in-action/301615|"
  "02-getting-hands-on|06-adding-context|303241|https://anthropic.skilljar.com/claude-code-in-action/303241|wWHe1PIF"
  "02-getting-hands-on|07-making-changes|303236|https://anthropic.skilljar.com/claude-code-in-action/303236|v2XzmjpP"
  "02-getting-hands-on|08-course-satisfaction-survey|303701|https://anthropic.skilljar.com/claude-code-in-action/303701|"
  "02-getting-hands-on|09-controlling-context|303237|https://anthropic.skilljar.com/claude-code-in-action/303237|pIw5RYqx"
  "02-getting-hands-on|10-custom-commands|303234|https://anthropic.skilljar.com/claude-code-in-action/303234|ChNLn8eT"
  "02-getting-hands-on|11-mcp-servers-with-claude-code|303239|https://anthropic.skilljar.com/claude-code-in-action/303239|EkzVe83z"
  "02-getting-hands-on|12-github-integration|303240|https://anthropic.skilljar.com/claude-code-in-action/303240|ZzNXo5m0"
  "03-hooks-and-the-sdk|13-introducing-hooks|312000|https://anthropic.skilljar.com/claude-code-in-action/312000|3uGhMBFx"
  "03-hooks-and-the-sdk|14-defining-hooks|312002|https://anthropic.skilljar.com/claude-code-in-action/312002|qzgBYFlx"
  "03-hooks-and-the-sdk|15-implementing-a-hook|312003|https://anthropic.skilljar.com/claude-code-in-action/312003|WpOJxKsp"
  "03-hooks-and-the-sdk|16-gotchas-around-hooks|312423|https://anthropic.skilljar.com/claude-code-in-action/312423|"
  "03-hooks-and-the-sdk|17-useful-hooks|312004|https://anthropic.skilljar.com/claude-code-in-action/312004|fXIRG62r"
  "03-hooks-and-the-sdk|18-another-useful-hook|312427|https://anthropic.skilljar.com/claude-code-in-action/312427|"
  "03-hooks-and-the-sdk|19-the-claude-code-sdk|312001|https://anthropic.skilljar.com/claude-code-in-action/312001|T2S0k8f2"
  "04-wrapping-up|20-quiz-on-claude-code|308391|https://anthropic.skilljar.com/claude-code-in-action/308391|"
  "04-wrapping-up|21-summary-and-next-steps|303238|https://anthropic.skilljar.com/claude-code-in-action/303238|IiL1DO8v"
)

for lesson in "${lessons[@]}"; do
  IFS="|" read -r section_dir lesson_dir lesson_id url media_id <<< "$lesson"
  dir="$ROOT/$section_dir/$lesson_dir"
  mkdir -p "$dir/assets" "$dir/downloads"

  echo "fetching page: $lesson_dir"
  curl -s -L --cookie "$SKILLJAR_COOKIE_HEADER" "$url" -o "$dir/page.html"

  image_index=1
  while IFS= read -r image_url; do
    [[ -z "$image_url" ]] && continue
    ext="${image_url%%\?*}"
    ext=".${ext##*.}"
    [[ "$ext" == "."* ]] || ext=".bin"
    dest="$dir/assets/image-$(printf '%02d' "$image_index")$ext"
    if [[ ! -f "$dest" ]]; then
      curl -s -L "$image_url" -o "$dest"
    fi
    image_index=$((image_index + 1))
  done < <(
    rg -o 'https://everpath-course-content[^"]+' "$dir/page.html" \
      | perl -pe 's/&amp;/&/g' \
      | sort -u
  )

  while IFS= read -r download_url; do
    [[ -z "$download_url" ]] && continue
    clean_url="$(printf '%s' "$download_url" | perl -pe 's/&amp;/&/g')"
    file_name="$(basename "${clean_url%%\?*}")"
    dest="$dir/downloads/$file_name"
    if [[ ! -f "$dest" ]]; then
      curl -s -L "$clean_url" -o "$dest"
    fi
  done < <(rg -o 'https://cc\.sj-cdn\.net[^"]+' "$dir/page.html" | sort -u)

  if [[ -n "$media_id" ]]; then
    echo "fetching media: $lesson_dir"
    curl -s -L "https://cdn.jwplayer.com/v2/sites/Lc4Rn1s0/media/$media_id/playback.json" -o "$dir/playback.json"

    poster_url="$(node -e 'const fs=require("fs");const x=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));const p=x.playlist?.[0]?.image||"";process.stdout.write(p.replace("?width=720","?width=1920"));' "$dir/playback.json")"
    if [[ -n "$poster_url" && ! -f "$dir/assets/poster.jpg" ]]; then
      curl -s -L "$poster_url" -o "$dir/assets/poster.jpg"
    fi

    while IFS=$'\t' read -r label track_url; do
      [[ -z "$track_url" ]] && continue
      lang="$(printf '%s' "$label" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')"
      dest="$dir/transcript.${lang}.srt"
      if [[ ! -f "$dest" ]]; then
        curl -s -L "$track_url" -o "$dest"
      fi
    done < <(
      node -e 'const fs=require("fs");const x=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));for (const t of x.playlist?.[0]?.tracks||[]) if (t.kind==="captions") console.log(`${t.label}\t${t.file}`);' "$dir/playback.json"
    )

    if [[ ! -f "$dir/video.mp4" ]]; then
      manifest_url="$(node -e 'const fs=require("fs");const x=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));const s=(x.playlist?.[0]?.sources||[]).find(s=>s.type==="application/vnd.apple.mpegurl");process.stdout.write(s?.file||"");' "$dir/playback.json")"
      if [[ -n "$manifest_url" ]]; then
        yt-dlp "$manifest_url" -o "$dir/video.%(ext)s"
      fi
    fi
  fi
done

node /Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/scripts/materialize_skilljar_metadata.js
