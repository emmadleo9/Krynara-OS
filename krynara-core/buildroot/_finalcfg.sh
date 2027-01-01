#!/bin/bash
# Finalize buildroot config: overlay, post-build, cpio.gz, ext4
set -e
CFG=/root/buildroot-2024.02.9/.config
BR=/root/buildroot-2024.02.9

# Enable ext4 rootfs if the enable line exists commented
if grep -q '^# BR2_TARGET_ROOTFS_EXT4 is not set' "$CFG"; then
  sed -i 's|^# BR2_TARGET_ROOTFS_EXT4 is not set|BR2_TARGET_ROOTFS_EXT4=y|' "$CFG"
  echo "enabled ext4 (uncommented)"
elif grep -q '^BR2_TARGET_ROOTFS_EXT4=y' "$CFG"; then
  echo "ext4 already enabled"
else
  echo "WARN: no ext4 toggle found; appending"
  echo 'BR2_TARGET_ROOTFS_EXT4=y' >> "$CFG"
fi

# Ensure cpio gzip
if grep -q '^# BR2_TARGET_ROOTFS_CPIO_GZIP is not set' "$CFG"; then
  sed -i 's|^# BR2_TARGET_ROOTFS_CPIO_GZIP is not set|BR2_TARGET_ROOTFS_CPIO_GZIP=y|' "$CFG"
  echo "enabled cpio gz"
fi

# Ensure ext4 size/label
sed -i 's|^BR2_TARGET_ROOTFS_EXT4_SIZE=.*|BR2_TARGET_ROOTFS_EXT4_SIZE="64M"|' "$CFG"
sed -i 's|^BR2_TARGET_ROOTFS_EXT4_LABEL=.*|BR2_TARGET_ROOTFS_EXT4_LABEL="krynara"|' "$CFG"

echo "=== resulting rootfs options ==="
grep -aE 'ROOTFS_EXT4=|ROOTFS_CPIO_GZIP=' "$CFG"
echo "CFG_DONE"
