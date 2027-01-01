#!/bin/bash
set -e
CFG=/root/buildroot-2024.02.9/.config
sed -i 's|^BR2_ROOTFS_OVERLAY=.*|BR2_ROOTFS_OVERLAY="/root/krynara-buildroot/rootfs_overlay"|' "$CFG"
sed -i 's|^BR2_ROOTFS_POST_BUILD_SCRIPT=.*|BR2_ROOTFS_POST_BUILD_SCRIPT="/root/krynara-buildroot/post-build.sh"|' "$CFG"
sed -i 's|^# BR2_TARGET_ROOTFS_CPIO_GZIP is not set|BR2_TARGET_ROOTFS_CPIO_GZIP=y|' "$CFG"
grep -q '^BR2_TARGET_ROOTFS_EXT4=y' "$CFG" || sed -i 's|^# BR2_TARGET_ROOTFS_EXT4 is not set|BR2_TARGET_ROOTFS_EXT4=y|' "$CFG"
if grep -q '^BR2_TARGET_ROOTFS_EXT4_SIZE=' "$CFG"; then
  sed -i 's|^BR2_TARGET_ROOTFS_EXT4_SIZE=.*|BR2_TARGET_ROOTFS_EXT4_SIZE="64M"|' "$CFG"
else
  echo 'BR2_TARGET_ROOTFS_EXT4_SIZE="64M"' >> "$CFG"
fi
if grep -q '^BR2_TARGET_ROOTFS_EXT4_LABEL=' "$CFG"; then
  sed -i 's|^BR2_TARGET_ROOTFS_EXT4_LABEL=.*|BR2_TARGET_ROOTFS_EXT4_LABEL="krynara"|' "$CFG"
else
  echo 'BR2_TARGET_ROOTFS_EXT4_LABEL="krynara"' >> "$CFG"
fi
grep -E 'OVERLAY|POST_BUILD|CPIO_GZIP|ROOTFS_EXT4' "$CFG"
echo CONFIG_DONE
