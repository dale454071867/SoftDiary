#!/usr/bin/env bash
# Auto-bump iOS CFBundleVersion:
# max(App Store, TestFlight, local, MIN_BUNDLE_VERSION, timestamp) then +1 if needed.
# Always emits a build number strictly greater than ASC previous when lookup works;
# timestamp floor guarantees > 7 even when ASC lookup fails.
set -euo pipefail

MODE="${MODE:-native}" # native | expo
BUNDLE_ID="${BUNDLE_ID:-com.softdiary.app}"
ROOT="${CM_BUILD_DIR:-$(pwd)}"
cd "$ROOT"

DEFAULT_FLOOR=7

as_int() {
  local v
  v=$(printf '%s' "${1:-}" | tr -d '[:space:]"')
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
  local ref="$1" as_n tf_n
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
ONLINE=$(query_latest "$APP_REF")
if [ "$APP_REF" != "$BUNDLE_ID" ]; then
  ONLINE=$(max_of "$ONLINE" "$(query_latest "$BUNDLE_ID")")
fi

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
# YYYYMMDDHHMM — always unique and always >> 7
TS=$(date +%Y%m%d%H%M)
TS=$(as_int "$TS")

CURRENT=$(max_of "$ONLINE" "$LOCAL" "$CM_N" "$FLOOR")
NEW_BUILD_NUMBER=$((CURRENT + 1))
# Prefer timestamp when it is already higher (guarantees uniqueness across failed lookups)
NEW_BUILD_NUMBER=$(max_of "$NEW_BUILD_NUMBER" "$TS")

echo "AppStore/TestFlight max=$ONLINE local=$LOCAL codemagic=$CM_N floor=$FLOOR ts=$TS"
echo "Next CFBundleVersion=$NEW_BUILD_NUMBER"
export NEW_BUILD_NUMBER

apply_plist() {
  local plist="$1"
  /usr/libexec/PlistBuddy -c "Set :CFBundleVersion $NEW_BUILD_NUMBER" "$plist" 2>/dev/null \
    || /usr/libexec/PlistBuddy -c "Add :CFBundleVersion string $NEW_BUILD_NUMBER" "$plist"
  echo "Updated CFBundleVersion in $plist -> $(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$plist")"
}

apply_pbxproj() {
  local proj="$1"
  [ -f "$proj" ] || return 0
  perl -i -pe "s/CURRENT_PROJECT_VERSION\s*=\s*[0-9]+/CURRENT_PROJECT_VERSION = $NEW_BUILD_NUMBER/g" "$proj"
  echo "Updated CURRENT_PROJECT_VERSION in $proj"
}

if [ "$MODE" = "expo" ]; then
  # Patch app.json first so subsequent expo prebuild embeds the new number
  if [ -f app.json ]; then
    node <<NODE
const fs = require('fs');
const path = 'app.json';
const build = process.env.NEW_BUILD_NUMBER;
const app = JSON.parse(fs.readFileSync(path, 'utf8'));
app.expo = app.expo || {};
app.expo.ios = app.expo.ios || {};
app.expo.android = app.expo.android || {};
app.expo.ios.buildNumber = String(build);
app.expo.android.versionCode = Number(build) > 2100000000 ? 2100000000 : Number(build);
fs.writeFileSync(path, JSON.stringify(app, null, 2) + '\n');
console.log('Updated app.json ios.buildNumber ->', build);
NODE
  fi
  if [ -d ios ]; then
    cd ios
    if command -v agvtool >/dev/null 2>&1; then
      agvtool new-version -all "$NEW_BUILD_NUMBER" || true
    fi
    while IFS= read -r plist; do apply_plist "$plist"; done < <(find . -name 'Info.plist' -not -path '*/Pods/*' -not -path '*/build/*')
    while IFS= read -r proj; do apply_pbxproj "$proj"; done < <(find . -name 'project.pbxproj' -not -path '*/Pods/*')
    cd "$ROOT"
  fi
else
  if command -v agvtool >/dev/null 2>&1; then
    agvtool new-version -all "$NEW_BUILD_NUMBER" || true
  fi
  apply_pbxproj "$ROOT/SoftDiary.xcodeproj/project.pbxproj"
  if [ -f project.yml ]; then
    perl -i -pe "s/CURRENT_PROJECT_VERSION:\\s*[0-9]+/CURRENT_PROJECT_VERSION: $NEW_BUILD_NUMBER/" project.yml
  fi
fi

if [ -n "${CM_ENV:-}" ]; then
  echo "NEW_BUILD_NUMBER=$NEW_BUILD_NUMBER" >> "$CM_ENV"
fi
printf '%s\n' "$NEW_BUILD_NUMBER" > "$ROOT/.softdiary_build_number"
echo "=== Done: CFBundleVersion=$NEW_BUILD_NUMBER ==="
