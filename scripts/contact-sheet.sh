#!/usr/bin/env bash
# contact-sheet.sh OUT.jpg ID=THUMB_URL_OR_FILE... : download small copies and tile them, each labelled with its ID.
set -euo pipefail
out=$1; shift; dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
args=()
for pair in "$@"; do
  id=${pair%%=*}; src=${pair#*=}
  if [[ $src == http* ]]; then
    curl -fsS --max-time 30 -o "$dir/$id.img" "$src?auto=compress&cs=tinysrgb&w=320" || { echo "failed: $id" >&2; continue; }
  else cp "$src" "$dir/$id.img"; fi
  args+=(-label "$id" "$dir/$id.img")
done
[ ${#args[@]} -gt 0 ] || { echo "no images" >&2; exit 1; }
montage "${args[@]}" -auto-orient -resize 320x320 -tile 4x -geometry +6+6 -quality 80 "$out"
echo "$out"
