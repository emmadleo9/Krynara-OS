#!/bin/bash
# GRUB2 UEFI (x86_64-efi) installer for Krynara-Core
# Usage: sudo ./grub-uefi-install.sh /dev/sdX
set -euo pipefail

TARGET_DEV="${1:-/dev/sda}"
EFI_DIR="${2:-/boot/efi}"
BOOT_DIR="${3:-/boot}"

echo "[grub-uefi] Installing GRUB2 for UEFI on ${TARGET_DEV}..."

# Mount EFI system partition if not already mounted
ESP_PART="${TARGET_DEV}1"
if ! mountpoint -q "${EFI_DIR}"; then
    echo "[grub-uefi] Mounting EFI system partition ${ESP_PART} to ${EFI_DIR}..."
    mkdir -p "${EFI_DIR}"
    mount "${ESP_PART}" "${EFI_DIR}"
fi

# Install GRUB2 UEFI x86_64 modules
grub-install --target=x86_64-efi --efi-directory="${EFI_DIR}" \
    --boot-directory="${BOOT_DIR}" --removable "${TARGET_DEV}"

# Generate grub.cfg
grub-mkconfig -o "${BOOT_DIR}/grub/grub.cfg"

echo "[grub-uefi] UEFI GRUB2 installed successfully."
echo "[grub-uefi] Boot entries: Krynara-OS (Normal), Krynara-OS (Recovery)"
