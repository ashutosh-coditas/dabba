#!/bin/bash
# Formats the edited file with the repo's local Prettier, if installed. Never blocks.
input=$(cat)
file=$(echo "$input" | jq -r '.file_path // empty' 2>/dev/null)

[ -z "$file" ] && exit 0
[ -f "$file" ] || exit 0

prettier="node_modules/.bin/prettier"
[ -x "$prettier" ] || exit 0

case "$file" in
  *.ts|*.tsx|*.js|*.jsx|*.json|*.css|*.md|*.mdx|*.yaml|*.yml)
    "$prettier" --write --log-level silent "$file" >/dev/null 2>&1
    ;;
esac

exit 0
