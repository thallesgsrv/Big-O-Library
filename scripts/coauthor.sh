#!/usr/bin/env bash
# Gera a linha Co-authored-by de quem abriu uma Issue, usando o e-mail noreply do GitHub.
# Uso: ./scripts/coauthor.sh 12
# Ex.: git commit -m "fix: ..." -m "Closes #12" -m "$(./scripts/coauthor.sh 12)"
set -euo pipefail

REPO="thallesgsrv/Big-O-Library"
ISSUE="${1:?Uso: $0 NUMERO_DA_ISSUE}"

json=$(curl -fsSL "https://api.github.com/repos/$REPO/issues/$ISSUE")
login=$(printf '%s' "$json" | jq -r '.user.login')
id=$(printf '%s' "$json" | jq -r '.user.id')
type=$(printf '%s' "$json" | jq -r '.user.type')

if [ "$type" = "Bot" ]; then
  echo "A Issue #$ISSUE foi aberta por um bot; nada a creditar." >&2
  exit 1
fi

echo "Co-authored-by: $login <$id+$login@users.noreply.github.com>"
