#!/usr/bin/env bash
# Run an ExtendScript file in After Effects (macOS or Windows Git Bash) and print its log.
# Usage: run_jsx.sh <script.jsx>
# If this fails, run the script manually: File → Scripts → Run Script File.
set -euo pipefail
JSX="$1"
ABS="$(cd "$(dirname "$JSX")" && pwd)/$(basename "$JSX")"
LOG="$(dirname "$ABS")/last_run.log"
rm -f "$LOG"

case "$(uname -s)" in
  Darwin)
    APP=$(ls -d /Applications/Adobe\ After\ Effects\ 20*/Adobe\ After\ Effects\ 20*.app 2>/dev/null | sort | tail -1)
    [ -n "$APP" ] || { echo "After Effects not found in /Applications"; exit 1; }
    NAME=$(basename "$APP" .app)
    echo "Running in $NAME ..."
    osascript -e "tell application \"$NAME\" to activate" \
              -e "tell application \"$NAME\" to DoScriptFile \"$ABS\""
    ;;
  MINGW*|MSYS*|CYGWIN*)
    EXE=$(ls -d "/c/Program Files/Adobe/Adobe After Effects 20"*/Support\ Files/AfterFX.exe 2>/dev/null | sort | tail -1)
    [ -n "$EXE" ] || { echo "AfterFX.exe not found"; exit 1; }
    WINPATH=$(cygpath -w "$ABS" 2>/dev/null || echo "$ABS")
    "$EXE" -r "$WINPATH" &
    ;;
  *)
    echo "Unsupported OS. Run the script manually in After Effects."; exit 1;;
esac

# Wait for the script's log (template writes scripts/last_run.log)
for i in $(seq 1 120); do
  [ -f "$LOG" ] && break
  sleep 1
done
if [ -f "$LOG" ]; then
  cat "$LOG"
  grep -q "^ERROR" "$LOG" && exit 2 || exit 0
else
  echo "No log after 120 s. Check After Effects for a dialog or error (take a screenshot)."
  exit 3
fi
