#!/bin/bash
# GRUB2 Legacy BIOS (PC) installer for Krynara-Core
# Usage: sudo ./grub-bios-install.sh /dev/sdX
set -euo pipefail

TARGET_DEV="${1:-/dev/sda}"
BOOT_DIR="${2:-/boot}"

echo "[grub-bios] Installing GRUB2 for Legacy BIOS on ${TARGET_DEV}..."

# Install GRUB2 PC (BIOS) modules
grub-install --target=i386-pc --boot-directory="${BOOT_DIR}" "${TARGET_DEV}"

# Generate grub.cfg
grub-mkconfig -o "${BOOT_DIR}/grub/grub.cfg"

echo "[grub-bios] Legacy BIOS GRUB2 installed successfully."
echo "[grub-bios] Boot entries: Krynara-OS (Normal), Krynara-OS (Recovery)"
