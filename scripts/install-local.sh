#!/usr/bin/env sh
set -eu

extension_id="blackcat.vscode-oai2lmapi-model-discovery-0.1.0"
legacy_extension_id="blackcat.oai2lmapi-quick-0.1.0"
repo_root="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
target="${HOME}/.vscode/extensions/${extension_id}"
legacy_target="${HOME}/.vscode/extensions/${legacy_extension_id}"

mkdir -p "$target"

if [ -d "$legacy_target" ]; then
  rm -rf "$legacy_target"
fi

cp "$repo_root/extension.js" "$target/"
cp "$repo_root/package.json" "$target/"
cp "$repo_root/README.md" "$target/"

printf 'Installed OAI2LMApi Model Discovery to:\n%s\n\n' "$target"
printf 'Reload VS Code: Ctrl+Shift+P -> Developer: Reload Window\n'
