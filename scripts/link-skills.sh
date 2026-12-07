#!/usr/bin/env bash
set -euo pipefail

# Adapted from mattpocock/skills (MIT, (c) 2026 Matt Pocock). See THIRD_PARTY_NOTICES.md.
#
# Dev-only: symlinks every promoted and in-progress skill in this repo into the
# local skill dirs each agent reads, so edits go live without reinstalling.
# Use this INSTEAD of the plugin or `npx skills` routes on the maintainer's
# machine; mixing them duplicates every skill.
#
#   ${CLAUDE_CONFIG_DIR:-~/.claude}/skills   Claude Code
#   ~/.agents/skills                         Codex, Copilot, Junie
#   ~/.gemini/config/skills                  Antigravity
#
# Usage: scripts/link-skills.sh [--unlink]

REPO="$(cd "$(dirname "$0")/.." && pwd)"
DESTS=(
  "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills"
  "$HOME/.agents/skills"
  "$HOME/.gemini/config/skills"
)
UNLINK=false
[ "${1:-}" = "--unlink" ] && UNLINK=true

names=()
srcs=()
while IFS= read -r -d '' skill_md; do
  src="$(dirname "$skill_md")"
  names+=("$(basename "$src")")
  srcs+=("$src")
done < <(find "$REPO/skills" -mindepth 3 -maxdepth 3 -name SKILL.md -print0)

if [ "${#names[@]}" -eq 0 ]; then
  echo "no skills found under $REPO/skills"
  exit 0
fi

for DEST in "${DESTS[@]}"; do
  # A DEST that resolves into this repo would make us write symlinks into our
  # own skills/ tree. Bail out instead of polluting the working copy.
  if [ -L "$DEST" ]; then
    resolved="$(readlink -f "$DEST")"
    case "$resolved" in
      "$REPO"|"$REPO"/*)
        echo "error: $DEST is a symlink into this repo ($resolved). Remove it and re-run." >&2
        exit 1
        ;;
    esac
  fi

  for i in "${!names[@]}"; do
    name="${names[$i]}"
    src="${srcs[$i]}"
    target="$DEST/$name"

    if $UNLINK; then
      # Only remove links that point back into this repo.
      if [ -L "$target" ] && [ "$(readlink "$target")" = "$src" ]; then
        rm "$target"
        echo "unlinked $name ($DEST)"
      fi
      continue
    fi

    mkdir -p "$DEST"
    if [ -e "$target" ] && [ ! -L "$target" ]; then
      echo "skip $name: $target exists and is not a symlink (installed by another route?)" >&2
      continue
    fi
    ln -sfn "$src" "$target"
    echo "linked $name -> $src ($DEST)"
  done
done
