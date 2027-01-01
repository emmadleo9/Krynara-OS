#!/bin/bash
# Regenerate krynara_defconfig from the live buildroot .config for reproducibility.
# Usage (WSL): cp /root/buildroot-2024.02.9/.config <repo>/krynara-core/buildroot/krynara_defconfig
set -e
SRC=${1:-/root/buildroot-2024.02.9/.config}
DST=${2:-$(dirname "$0")/krynara_defconfig}
cp "$SRC" "$DST"
echo "wrote $DST ($(wc -l < "$DST") lines)"
