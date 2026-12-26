#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VOICE_DIR="$ROOT/voices"
TMP_DIR="$VOICE_DIR/.piper-download"
mkdir -p "$VOICE_DIR" "$TMP_DIR"
case "$(uname -m)" in
  x86_64|amd64) ARCH=amd64 ;;
  aarch64|arm64) ARCH=arm64 ;;
  *) echo "Unsupported CPU: $(uname -m). Download a matching Piper binary manually." >&2; exit 1 ;;
esac
PIPER_URL="https://github.com/rhasspy/piper/releases/download/v1.2.0/piper_${ARCH}.tar.gz"
MODEL_URL="https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/amy/medium/en_US-amy-medium.onnx"
CONFIG_URL="${MODEL_URL}.json"
echo "Downloading Piper Linux $ARCH runtime..."
curl --fail --location --retry 3 "$PIPER_URL" -o "$TMP_DIR/piper.tar.gz"
mkdir -p "$VOICE_DIR/piper"
tar -xzf "$TMP_DIR/piper.tar.gz" -C "$VOICE_DIR/piper" --strip-components=1
if [[ -x "$VOICE_DIR/piper/piper" ]]; then PIPER_PATH="$VOICE_DIR/piper/piper"; else PIPER_PATH="$(find "$VOICE_DIR/piper" -type f -name piper -perm -u+x -print -quit)"; fi
[[ -n "$PIPER_PATH" ]] || { echo 'Piper binary was not found in archive.' >&2; exit 1; }
curl --fail --location --retry 3 "$MODEL_URL" -o "$VOICE_DIR/en_US-amy-medium.onnx"
curl --fail --location --retry 3 "$CONFIG_URL" -o "$VOICE_DIR/en_US-amy-medium.onnx.json"
chmod +x "$PIPER_PATH"
printf '\nSetup complete. Add these values to .env:\nPIPER_BIN=%s\nPIPER_MODEL_PATH=%s\n\n' "$PIPER_PATH" "$VOICE_DIR/en_US-amy-medium.onnx"
echo 'Piper and the Amy medium voice are downloaded locally. See the README before redistributing model files.'
