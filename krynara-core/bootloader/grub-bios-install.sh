#!/bin/bash
# GRUB2 Legacy BIOS (PC) installer for Krynara-Core
# Usage: sudo ./grub-bios-install.sh /dev/sdX
#
# HARD RULES:
#   - Build output on D: drive ONLY (krynara-build/images). Never C:.
#   - Target device is a required argument. Never hardcode /dev/sda.
#   - Abort if target is the system disk / C: drive.
#   - Confirm with "Are you sure? y/n" before writing.
set -euo pipefail

# Build output lives on D: drive ONLY. In WSL/Cygwin D: mounts at /mnt/d.
BUILD_ROOT="${KRYNARA_BUILD_ROOT:-/mnt/d/krynara-build}"
IMAGES_DIR="${BUILD_ROOT}/images"
BOOT_DIR="${IMAGES_DIR}/boot"

if [ $# -lt 1 ]; then
    echo "Error: target device is required." >&2
    echo "Usage: $0 /dev/sdX" >&2
    exit 1
fi

TARGET_DEV="$1"

# Safety check: refuse to install to the system disk or C: drive.
ROOT_DEV="$(findmnt -n -o SOURCE / 2>/dev/null || true)"
case "$TARGET_DEV" in
    ""|/dev/sda|/dev/nvme0n1|/dev/mmcblk0|/mnt/c|/c|C:|c:)
        echo "Refusing to install to system disk: ${TARGET_DEV}" >&2
        exit 1
        ;;
esac
if [ -n "$ROOT_DEV" ] && [ "$TARGET_DEV" = "$ROOT_DEV" ]; then
    echo "Refusing: ${TARGET_DEV} is the system disk (mounted at /)." >&2
    exit 1
fi

echo "[grub-bios] Installing GRUB2 for Legacy BIOS (i386-pc)"
echo "[grub-bios] Target device : ${TARGET_DEV}"
echo "[grub-bios] Boot directory: ${BOOT_DIR}   (D: drive only, never C:)"
echo "[grub-bios] GRUB target   : i386-pc"
echo
read -r -p "Are you sure? y/n " confirm
if [[ ! "$confirm" =~ ^[Yy]$ ]]; then
    echo "[grub-bios] Aborted by user."
    exit 1
fi

mkdir -p "${BOOT_DIR}"

# Install GRUB2 PC (BIOS) modules to the target device.
grub-install --target=i386-pc --boot-directory="${BOOT_DIR}" "${TARGET_DEV}"

# Generate grub.cfg from the fixed krynara-core template.
grub-mkconfig -o "${BOOT_DIR}/grub/grub.cfg"

echo "[grub-bios] Legacy BIOS GRUB2 installed successfully."
echo "[grub-bios] Boot entries: Krynara-OS (Normal), Krynara-OS (Recovery), Krynara-OS (Verbose / Debug)"
echo "[grub-bios] Boot dir: ${BOOT_DIR}"
