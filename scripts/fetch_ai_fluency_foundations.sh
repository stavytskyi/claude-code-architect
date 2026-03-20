#!/bin/zsh
set -euo pipefail

ROOT="/Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/course-reference/anthropic-ai-fluency-framework-foundations"

if [[ -z "${SKILLJAR_COOKIE_HEADER:-}" ]]; then
  echo "SKILLJAR_COOKIE_HEADER is required" >&2
  exit 1
fi

lessons=(
  "01-introduction-to-ai-fluency|01-introduction-to-ai-fluency|291863|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291863|https://www.youtube.com/watch?v=JpGtOfSgR-c"
  "02-the-ai-fluency-framework|02-why-do-we-need-ai-fluency|291870|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291870|https://www.youtube.com/watch?v=4szRHy_CT7s"
  "02-the-ai-fluency-framework|03-the-4d-framework|291876|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291876|https://www.youtube.com/watch?v=W4Ua6XFfX9w"
  "03-deep-dive-1-what-is-generative-ai-part-1|04-generative-ai-fundamentals|291879|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291879|https://www.youtube.com/watch?v=RyvXxApfHkk"
  "03-deep-dive-1-what-is-generative-ai-part-1|05-capabilities-and-limitations|291880|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291880|https://www.youtube.com/watch?v=W5cga7xipRI"
  "04-delegation|06-a-closer-look-at-delegation|291883|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291883|https://www.youtube.com/watch?v=EljzyfdYkrc"
  "04-delegation|07-project-planning-and-delegation|291886|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291886|"
  "05-description|08-a-closer-look-at-description|291891|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291891|https://www.youtube.com/watch?v=DmgujoZ1mmk"
  "06-deep-dive-2-effective-prompting-techniques|09-effective-prompting-techniques|291895|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291895|https://www.youtube.com/watch?v=2YCaBqP8muw"
  "07-discernment|10-a-closer-look-at-discernment|291898|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291898|https://www.youtube.com/watch?v=Y0KidGr9Z2Y"
  "08-the-description-discernment-loop|11-the-description-discernment-loop|291901|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291901|"
  "09-diligence|12-a-closer-look-at-diligence|291904|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291904|https://www.youtube.com/watch?v=QbLf2zb3oPc"
  "10-conclusion-and-certificate|13-conclusion|291908|https://anthropic.skilljar.com/ai-fluency-framework-foundations/291908|https://www.youtube.com/watch?v=ytEN_iAk09c"
  "10-conclusion-and-certificate|14-certificate-of-completion|309598|https://anthropic.skilljar.com/ai-fluency-framework-foundations/309598|"
  "10-conclusion-and-certificate|15-additional-activities|314863|https://anthropic.skilljar.com/ai-fluency-framework-foundations/314863|"
)

mkdir -p "$ROOT"

for lesson in "${lessons[@]}"; do
  IFS="|" read -r section_dir lesson_dir lesson_id url video_url <<< "$lesson"
  dir="$ROOT/$section_dir/$lesson_dir"
  mkdir -p "$dir/assets" "$dir/downloads"

  echo "fetching page: $lesson_dir"
  curl -s -L --cookie "$SKILLJAR_COOKIE_HEADER" "$url" -o "$dir/page.html"

  image_index=1
  while IFS= read -r image_url; do
    [[ -z "$image_url" ]] && continue
    clean_url="$(printf '%s' "$image_url" | perl -pe 's/&amp;/&/g')"
    ext="${clean_url%%\?*}"
    ext=".${ext##*.}"
    [[ "$ext" == "."* ]] || ext=".bin"
    dest="$dir/assets/image-$(printf '%02d' "$image_index")$ext"
    if [[ ! -f "$dest" ]]; then
      curl -s -L "$clean_url" -o "$dest"
    fi
    image_index=$((image_index + 1))
  done < <(
    rg -o 'https://(everpath-course-content|cc\.sj-cdn\.net/instructor/.+?\.(png|jpg|jpeg|webp|gif|pdf))[^"]*' "$dir/page.html" \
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
  done < <(rg -o 'https://cc\.sj-cdn\.net/instructor/[^"]+' "$dir/page.html" | sort -u)

  if [[ -n "$video_url" && ! -f "$dir/video.mp4" ]]; then
    echo "fetching video: $lesson_dir"
    yt-dlp \
      --write-auto-subs \
      --sub-langs "en.*" \
      --convert-subs srt \
      -o "$dir/video.%(ext)s" \
      "$video_url"
  fi
done

node /Users/Maksym_Stavytskyi/Downloads/2026-CCA-EPAM/scripts/materialize_ai_fluency_foundations.js
