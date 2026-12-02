#!/usr/bin/env bash
# Auto-bump iOS CFBundleVersion from App Store Connect / TestFlight / local floor.
# Usage:
#   MODE=native ./scripts/bump-ios-build-number.sh
#   MODE=expo   ./scripts/bump-ios-build-number.sh
set -euo pipefail

MODE="${MODE:-native}" # native | expo
BUNDLE_ID="${BUNDLE_ID:-com.softdiary.app}"
ROOT="${CM_BUILD_DIR:-$(pwd)}"
cd "$ROOT"

# ASC currently has build 7 — never emit ≤7 even if lookups fail.
DEFAULT_FLOOR=7

as_int() {
  local v
  v=$(printf '%s' "${1:-}" | tr -d '[:space:]"')
  # Prefer the last integer token in the line (CLI noise / JSON).
  if [[ "$v" =~ ([0-9]+)$ ]]; then
    printf '%s' "${BASH_REMATCH[1]}"
  elif [[ "$v" =~ ^[0-9]+$ ]]; then
    printf '%s' "$v"
  else
    printf '0'
  fi
}

max_of() {
  local best=0 n
  for n in "$@"; do
    n=$(as_int "$n")
    if [ "$n" -gt "$best" ]; then
      best=$n
    fi
  done
  printf '%s' "$best"
}

lookup() {
  local out raw
  raw=$(app-store-connect "$@" 2>&1 || true)
  printf '%s\n' "$raw" | sed 's/^/  [asc] /' >&2
  out=$(printf '%s\n' "$raw" | awk 'NF{line=$0} END{print line}')
  echo "lookup $* -> ${out:-<empty>}" >&2
  as_int "$out"
}

query_latest() {
  local ref="$1"
  local as_n tf_n
  as_n=$(lookup get-latest-app-store-build-number "$ref" --platform IOS)
  tf_n=$(lookup get-latest-testflight-build-number "$ref" --platform IOS)
  if [ "$(as_int "$as_n")" -eq 0 ]; then
    as_n=$(lookup get-latest-app-store-build-number "$ref")
  fi
  if [ "$(as_int "$tf_n")" -eq 0 ]; then
    tf_n=$(lookup get-latest-testflight-build-number "$ref")
  fi
  max_of "$as_n" "$tf_n"
}

echo "=== Auto bump iOS build number (mode=$MODE root=$ROOT) ==="
APP_REF="${APP_STORE_APPLE_ID:-$BUNDLE_ID}"
ONLINE_A=$(query_latest "$APP_REF")
ONLINE_B=0
# Always also query by Bundle ID
if [ "$APP_REF" != "$BUNDLE_ID" ]; then
  ONLINE_B=$(query_latest "$BUNDLE_ID")
else
  # Second pass with Apple ID if provided via env under another name
  true
fi
ONLINE=$(max_of "$ONLINE_A" "$ONLINE_B")

LOCAL=0
if [ "$MODE" = "expo" ] && [ -f app.json ]; then
  LOCAL=$(node -e "try{const a=require('./app.json');console.log((a.expo&&a.expo.ios&&a.expo.ios.buildNumber)||0)}catch(e){console.log(0)}")
elif [ -f project.yml ]; then
  LOCAL=$(python3 - <<'PY'
import re
from pathlib import Path
text = Path('project.yml').read_text()
m = re.search(r'CURRENT_PROJECT_VERSION:\s*(\d+)', text)
print(m.group(1) if m else 0)
PY
)
fi
LOCAL=$(as_int "$LOCAL")
CM_N=$(as_int "${PROJECT_BUILD_NUMBER:-${BUILD_NUMBER:-0}}")
FLOOR=$(as_int "${MIN_BUNDLE_VERSION:-$DEFAULT_FLOOR}")

CURRENT=$(max_of "$ONLINE" "$LOCAL" "$CM_N" "$FLOOR")
NEW_BUILD_NUMBER=$((CURRENT + 1))

if [ "$NEW_BUILD_NUMBER" -le "$FLOOR" ]; then
  NEW_BUILD_NUMBER=$((FLOOR + 1))
fi

echo "AppStore/TestFlight max=$ONLINE local=$LOCAL codemagic=$CM_N floor=$FLOOR"
echo "Next CFBundleVersion=$NEW_BUILD_NUMBER"
export NEW_BUILD_NUMBER

apply_plist() {
  local plist="$1"
  # If value is $(CURRENT_PROJECT_VERSION), replace with concrete number so archive
  # cannot fall back to a stale build setting.
  /usr/libexec/PlistBuddy -c "Set :CFBundleVersion $NEW_BUILD_NUMBER" "$plist" 2>/dev/null \
    || /usr/libexec/PlistBuddy -c "Add :CFBundleVersion string $NEW_BUILD_NUMBER" "$plist"
  echo "Updated CFBundleVersion in $plist -> $(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$plist")"
}

apply_pbxproj() {
  local proj="$1"
  if [ ! -f "$proj" ]; then
    return 0
  fi
  perl -i -pe "s/CURRENT_PROJECT_VERSION = [0-9]+;/CURRENT_PROJECT_VERSION = $NEW_BUILD_NUMBER;/g" "$proj"
  # Also handle unquoted / alternate spacing
  perl -i -pe "s/CURRENT_PROJECT_VERSION\s*=\s*[0-9]+/CURRENT_PROJECT_VERSION = $NEW_BUILD_NUMBER/g" "$proj"
  echo "Updated CURRENT_PROJECT_VERSION in $proj"
}

if [ "$MODE" = "expo" ]; then
  test -d "$ROOT/ios"
  cd "$ROOT/ios"
  if command -v agvtool >/dev/null 2>&1; then
    agvtool new-version -all "$NEW_BUILD_NUMBER" || echo "agvtool failed (continuing with plist/pbxproj patch)"
  fi
  while IFS= read -r plist; do
    apply_plist "$plist"
  done < <(find . -name 'Info.plist' -not -path '*/Pods/*' -not -path '*/build/*')
  while IFS= read -r proj; do
    apply_pbxproj "$proj"
  done < <(find . -name 'project.pbxproj' -not -path '*/Pods/*')

  node <<NODE
const fs = require('fs');
const path = process.env.CM_BUILD_DIR
  ? process.env.CM_BUILD_DIR + '/app.json'
  : '$ROOT/app.json';
const build = process.env.NEW_BUILD_NUMBER;
const app = JSON.parse(fs.readFileSync(path, 'utf8'));
app.expo = app.expo || {};
app.expo.ios = app.expo.ios || {};
app.expo.android = app.expo.android || {};
app.expo.ios.buildNumber = String(build);
app.expo.android.versionCode = Number(build);
fs.writeFileSync(path, JSON.stringify(app, null, 2) + '\n');
console.log('Updated app.json ios.buildNumber / android.versionCode ->', build);
NODE
else
  cd "$ROOT"
  if command -v agvtool >/dev/null 2>&1; then
    agvtool new-version -all "$NEW_BUILD_NUMBER"
  fi
  apply_pbxproj "$ROOT/SoftDiary.xcodeproj/project.pbxproj"
  if [ -f project.yml ]; then
    perl -i -pe "s/CURRENT_PROJECT_VERSION:\\s*[0-9]+/CURRENT_PROJECT_VERSION: $NEW_BUILD_NUMBER/" project.yml
    echo "Updated project.yml CURRENT_PROJECT_VERSION -> $NEW_BUILD_NUMBER"
  fi
fi

# Persist for later Codemagic steps (build-ipa must reuse this)
if [ -n "${CM_ENV:-}" ]; then
  echo "NEW_BUILD_NUMBER=$NEW_BUILD_NUMBER" >> "$CM_ENV"
fi
# Also write a file fallback
printf '%s\n' "$NEW_BUILD_NUMBER" > "$ROOT/.softdiary_build_number"
echo "=== Done: CFBundleVersion=$NEW_BUILD_NUMBER ==="
