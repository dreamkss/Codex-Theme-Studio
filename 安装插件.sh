#!/usr/bin/env sh
set -eu
root=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
if ! command -v codex >/dev/null 2>&1; then
  echo '找不到 Codex CLI。仍可直接打开 plugins/codex-palette/skills/codex-theme/assets/studio.html。' >&2
  exit 1
fi
codex plugin marketplace add "$root"
codex plugin add codex-palette@palette-local
printf '%s\n' '拾色已安装。新会话里可以输入「用 $codex-theme 帮我做一套深色主题」。'
