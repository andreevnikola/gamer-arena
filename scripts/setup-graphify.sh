#!/bin/sh
# Sets up graphify (code knowledge graph) on a fresh clone. Idempotent.
# graphify-out/ is generated and gitignored; git hooks live in .git/ and are
# never cloned, so each environment runs this once.
set -eu

cd "$(dirname "$0")/.."

if ! command -v graphify >/dev/null 2>&1; then
  if command -v uv >/dev/null 2>&1; then
    echo "[graphify] installing via uv..."
    uv tool install graphifyy
  else
    echo "[graphify] not installed. Install uv (https://docs.astral.sh/uv/) then run:" >&2
    echo "           uv tool install graphifyy" >&2
    exit 1
  fi
fi

echo "[graphify] installing git hooks (post-commit, post-checkout)..."
graphify hook install

if [ "${1:-}" = "--rebuild" ] || [ ! -f graphify-out/graph.json ]; then
  echo "[graphify] building graph (local AST only, no API key)..."
  graphify extract . --code-only
  graphify cluster-only . --no-label
fi

echo "[graphify] ready. Try: graphify query \"how does tournament start work?\""
