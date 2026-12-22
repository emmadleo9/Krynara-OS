#!/bin/bash
# GRUB2 UEFI (x86_64-efi) installer for Krynara-Core
# Usage: sudo ./grub-uefi-install.sh /dev/sdX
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
EFI_DIR="${IMAGES_DIR}/efi"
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
    echo "Refusing: ${TARGET_DEV} is the system disk (mounted at /)."
    exit 1
fi

echo "[grub-uefi] Installing GRUB2 for UEFI (x86_64-efi)"
echo "[grub-uefi] Target device : ${TARGET_DEV}"
echo "[grub-uefi] EFI directory : ${EFI_DIR}      (D: drive only, never C:)"
echo "[grub-uefi] Boot directory: ${BOOT_DIR}     (D: drive only, never C:)"
echo "[grub-uefi] GRUB target   : x86_64-efi"
echo
read -r -p "Are you sure? y/n " confirm
if [[ ! "$confirm" =~ ^[Yy]$ ]]; then
    echo "[grub-uefi] Aborted by user."
    exit 1
fi

# UEFI requires an EFI System Partition mounted at the EFI directory.
mkdir -p "${EFI_DIR}"
if ! mountpoint -q "${EFI_DIR}"; then
    ESP_PART="${TARGET_DEV}1"
    echo "[grub-uefi] Mounting EFI system partition ${ESP_PART} to ${EFI_DIR}..."
    mount "${ESP_PART}" "${EFI_DIR}"
fi

mkdir -p "${BOOT_DIR}"

# Install GRUB2 UEFI x86_64 modules.
grub-install --target=x86_64-efi --efi-directory="${EFI_DIR}" \
    --boot-directory="${BOOT_DIR}" --removable "${TARGET_DEV}"

# Generate grub.cfg from the fixed krynara-core template.
grub-mkconfig -o "${BOOT_DIR}/grub/grub.cfg"

echo "[grub-uefi] UEFI GRUB2 installed successfully."
echo "[grub-uefi] Boot entries: Krynara-OS (Normal), Krynara-OS (Recovery), Krynara-OS (Verbose / Debug)"
echo "[grub-uefi] Boot dir: ${BOOT_DIR}"
