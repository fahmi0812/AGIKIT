#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
SOURCE_PLUGINS_DIR="$REPO_ROOT/plugins"

ALL_PACKS=(
  "agikit-loopdesign"
  "agikit-fullstack"
  "agikit-motion-video"
  "agikit-3d-blender"
  "agikit-kuliah"
  "agikit-codebase"
  "agikit-stitch"
)

resolve_pack() {
  case "$1" in
    loopdesign|agikit-loopdesign) echo "agikit-loopdesign" ;;
    fullstack|agikit-fullstack) echo "agikit-fullstack" ;;
    motion-video|agikit-motion-video) echo "agikit-motion-video" ;;
    3d-blender|agikit-3d-blender) echo "agikit-3d-blender" ;;
    kuliah|agikit-kuliah) echo "agikit-kuliah" ;;
    codebase|agikit-codebase) echo "agikit-codebase" ;;
    stitch|agikit-stitch) echo "agikit-stitch" ;;
    *) return 1 ;;
  esac
}

usage() {
  cat <<'EOF'
usage: bash scripts/install.sh [--scope global|workspace] [--target-dir <path>] [--packs all|<csv>] [--dry-run] [--uninstall]
EOF
}

TARGET_DIR=""
SCOPE="global"
PACKS_ARG="all"
PACKS_EXPLICIT=0
DRY_RUN=0
UNINSTALL=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target-dir)
      [[ $# -ge 2 && ! "$2" =~ ^-- ]] || { echo "install.sh error: Missing value for --target-dir" >&2; exit 1; }
      TARGET_DIR="$2"
      shift 2
      ;;
    --scope)
      [[ $# -ge 2 && ! "$2" =~ ^-- ]] || { echo "install.sh error: Missing value for --scope" >&2; exit 1; }
      SCOPE="$2"
      shift 2
      ;;
    --packs)
      [[ $# -ge 2 && ! "$2" =~ ^-- ]] || { echo "install.sh error: Missing value for --packs" >&2; exit 1; }
      PACKS_ARG="$2"
      PACKS_EXPLICIT=1
      shift 2
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --uninstall)
      UNINSTALL=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "install.sh error: Unknown flag: $1" >&2
      exit 1
      ;;
  esac
done

if [[ "$SCOPE" != "global" && "$SCOPE" != "workspace" ]]; then
  echo "install.sh error: Invalid --scope \"$SCOPE\". Expected \"global\" or \"workspace\"." >&2
  exit 1
fi

SELECTED_PACKS=()
if [[ "$PACKS_ARG" == "all" ]]; then
  SELECTED_PACKS=("${ALL_PACKS[@]}")
else
  IFS=',' read -r -a RAW_TOKENS <<< "$PACKS_ARG"
  for raw in "${RAW_TOKENS[@]}"; do
    tok="${raw#"${raw%%[![:space:]]*}"}"
    tok="${tok%"${tok##*[![:space:]]}"}"
    [[ -z "$tok" ]] && continue
    if [[ "$tok" == *".."* || "$tok" == *"/"* || "$tok" == *"\\"* ]]; then
      echo "install.sh error: Unsafe pack name (path traversal rejected): \"$tok\"" >&2
      exit 1
    fi
    if ! mapped="$(resolve_pack "$tok")"; then
      echo "install.sh error: Unknown pack \"$tok\". Valid packs: ${ALL_PACKS[*]}" >&2
      exit 1
    fi
    already=0
    for existing in "${SELECTED_PACKS[@]+"${SELECTED_PACKS[@]}"}"; do
      if [[ "$existing" == "$mapped" ]]; then
        already=1
        break
      fi
    done
    [[ $already -eq 0 ]] && SELECTED_PACKS+=("$mapped")
  done
  if [[ ${#SELECTED_PACKS[@]} -eq 0 ]]; then
    echo "install.sh error: Empty --packs selection." >&2
    exit 1
  fi
fi

if [[ -n "$TARGET_DIR" ]]; then
  if [[ "$TARGET_DIR" == /* ]]; then
    TARGET_ROOT="$TARGET_DIR"
  else
    TARGET_ROOT="$PWD/$TARGET_DIR"
  fi
elif [[ "$SCOPE" == "workspace" ]]; then
  TARGET_ROOT="$PWD/.agents/plugins"
else
  TARGET_ROOT="$HOME/.gemini/config/plugins"
fi

# Normalize trailing slash
TARGET_ROOT="${TARGET_ROOT%/}"
[[ -z "$TARGET_ROOT" ]] && TARGET_ROOT="/"

for pack in "${SELECTED_PACKS[@]}"; do
  if [[ "$pack" != agikit-* || "$pack" == *"/"* || "$pack" == *".."* ]]; then
    echo "install.sh error: Refusing non-agikit pack directory \"$pack\"" >&2
    exit 1
  fi
done

scan_marketplace() {
  local global_dir="$HOME/.gemini/config/plugins"
  local ids=("egm" "superpowers" "modern-web-guidance-plugin" "chrome-devtools-plugin" "scientific-literature")
  local cats=(
    "antigravity-plugins-official/plugin/egm"
    "antigravity-plugins-partners/plugin/superpowers"
    "antigravity-plugins-official/plugin/modern-web-guidance-plugin"
    "antigravity-plugins-official/plugin/chrome-devtools-plugin"
    "antigravity-plugins-official/plugin/scientific-literature"
  )
  local i
  for i in "${!ids[@]}"; do
    if [[ -e "$global_dir/${ids[$i]}" ]]; then
      echo "  - ${ids[$i]}: INSTALLED"
    else
      echo "  - ${ids[$i]}: NOT FOUND — install from Marketplace (${cats[$i]})"
    fi
  done
}

if [[ $UNINSTALL -eq 1 ]]; then
  TO_REMOVE=()
  if [[ $PACKS_EXPLICIT -eq 1 && "$PACKS_ARG" != "all" ]]; then
    for pack in "${SELECTED_PACKS[@]}"; do
      [[ -e "$TARGET_ROOT/$pack" ]] && TO_REMOVE+=("$pack")
    done
  elif [[ -d "$TARGET_ROOT" ]]; then
    for entry in "$TARGET_ROOT"/agikit-*; do
      [[ -d "$entry" ]] && TO_REMOVE+=("$(basename -- "$entry")")
    done
  fi

  if [[ $DRY_RUN -eq 1 ]]; then
    if [[ ${#TO_REMOVE[@]} -gt 0 ]]; then
      echo "[dry-run] Would uninstall from $TARGET_ROOT: ${TO_REMOVE[*]}"
    else
      echo "[dry-run] Would uninstall from $TARGET_ROOT: (none)"
    fi
    exit 0
  fi

  for pack in "${TO_REMOVE[@]+"${TO_REMOVE[@]}"}"; do
    [[ "$pack" == agikit-* ]] || continue
    rm -rf -- "$TARGET_ROOT/$pack"
  done

  if [[ ${#TO_REMOVE[@]} -gt 0 ]]; then
    echo "Uninstalled ${#TO_REMOVE[@]} pack(s) from $TARGET_ROOT: ${TO_REMOVE[*]}"
  else
    echo "Uninstalled 0 pack(s) from $TARGET_ROOT: (none)"
  fi
  exit 0
fi

# Validate source packs exist
for pack in "${SELECTED_PACKS[@]}"; do
  if [[ ! -d "$SOURCE_PLUGINS_DIR/$pack" ]]; then
    echo "install.sh failed: Source plugin directory missing: $SOURCE_PLUGINS_DIR/$pack" >&2
    exit 1
  fi
done

if [[ $DRY_RUN -eq 1 ]]; then
  echo "[dry-run] Target directory: $TARGET_ROOT"
  echo "[dry-run] Packs to install (${#SELECTED_PACKS[@]}): ${SELECTED_PACKS[*]}"
  echo "[dry-run] Marketplace plugins check (read-only):"
  scan_marketplace
  exit 0
fi

mkdir -p -- "$TARGET_ROOT"
SCRATCH_PARENT="$(dirname -- "$TARGET_ROOT")"
mkdir -p -- "$SCRATCH_PARENT"

STAGING_DIR="$SCRATCH_PARENT/.agikit-staging-$$"
BACKUP_DIR="$SCRATCH_PARENT/.agikit-backup-$$"
rm -rf -- "$STAGING_DIR" "$BACKUP_DIR"
mkdir -p -- "$STAGING_DIR" "$BACKUP_DIR"

BACKED_UP=()
INSTALLED=()

cleanup_and_rollback() {
  local exit_code=$?
  if [[ $exit_code -ne 0 ]]; then
    for pack in "${INSTALLED[@]+"${INSTALLED[@]}"}"; do
      rm -rf -- "$TARGET_ROOT/$pack" || true
    done
    for pack in "${BACKED_UP[@]+"${BACKED_UP[@]}"}"; do
      if [[ -d "$BACKUP_DIR/$pack" ]]; then
        mv -- "$BACKUP_DIR/$pack" "$TARGET_ROOT/$pack" || true
      fi
    done
  fi
  rm -rf -- "$STAGING_DIR" "$BACKUP_DIR" || true
}
trap cleanup_and_rollback EXIT

for pack in "${SELECTED_PACKS[@]}"; do
  cp -a -- "$SOURCE_PLUGINS_DIR/$pack" "$STAGING_DIR/$pack"
done

for pack in "${SELECTED_PACKS[@]}"; do
  if [[ -e "$TARGET_ROOT/$pack" ]]; then
    mv -- "$TARGET_ROOT/$pack" "$BACKUP_DIR/$pack"
    BACKED_UP+=("$pack")
  fi
  mv -- "$STAGING_DIR/$pack" "$TARGET_ROOT/$pack"
  INSTALLED+=("$pack")
done

echo "Installed ${#INSTALLED[@]} AGIKIT plugin(s) to $TARGET_ROOT: ${INSTALLED[*]}"
echo "Official Antigravity Marketplace check (config.json untouched):"
scan_marketplace
