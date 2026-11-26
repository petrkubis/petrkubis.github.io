#!/usr/bin/env bash
# Render a comp from the command line with aerender (After Effects must be installed).
# Usage: render.sh <project.aep> <comp name> <output dir> [output module template] [--preview]
#   output module template: name of an Output Module template in AE, e.g. "ProRes 422" or "High Quality".
#   --preview: half resolution, for quick checks.
set -euo pipefail
AEP="$1"; COMP="$2"; OUT="$3"; OM="${4:-}"; PREVIEW="${5:-}"
[ "$OM" = "--preview" ] && { PREVIEW="--preview"; OM=""; }
mkdir -p "$OUT"

case "$(uname -s)" in
  Darwin)  AER=$(ls -d /Applications/Adobe\ After\ Effects\ 20*/aerender 2>/dev/null | sort | tail -1) ;;
  MINGW*|MSYS*|CYGWIN*) AER=$(ls -d "/c/Program Files/Adobe/Adobe After Effects 20"*/Support\ Files/aerender.exe 2>/dev/null | sort | tail -1) ;;
  *) AER="" ;;
esac
[ -n "$AER" ] || { echo "aerender not found – render via the Render Queue in AE instead."; exit 1; }

SAFE=$(echo "$COMP" | tr ' /' '__')
ARGS=(-project "$AEP" -comp "$COMP" -output "$OUT/$SAFE.mov")
[ -n "$OM" ] && ARGS+=(-OMtemplate "$OM")
[ "$PREVIEW" = "--preview" ] && ARGS+=(-RStemplate "Draft Settings")

"$AER" "${ARGS[@]}"
echo "Rendered: $OUT/$SAFE.mov"
echo "Inspect frames: bash $(dirname "$0")/extract_frames.sh \"$OUT/$SAFE.mov\" \"$OUT/check_$SAFE\" 5"
