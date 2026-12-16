#!/usr/bin/env bash
# Helper append-only para bitacora.md
# Uso:
#   scripts/append_bitacora.sh <<'EOF'
#   ...entrada en markdown...
#   EOF
# Nunca lee, modifica ni sobrescribe el contenido existente de bitacora.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="$ROOT/bitacora.md"
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

cat > "$TMP"
if [ ! -s "$TMP" ]; then
  echo "Error: la entrada está vacía." >&2
  exit 1
fi

if [ ! -f "$TARGET" ]; then
  printf '# Bitácora de experimentos\n' > "$TARGET"
fi

{
  printf '\n---\n\n'
  cat "$TMP"
  printf '\n'
} >> "$TARGET"

echo "Entrada agregada al final de bitacora.md"
