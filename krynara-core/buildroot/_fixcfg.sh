#!/bin/bash
set -e
CFG=/root/buildroot-2024.02.9/.config
# remove wrong symbols from prior attempt
sed -i '/^BR2_TARGET_ROOTFS_EXT4=/d' "$CFG"
sed -i '/^BR2_TARGET_ROOTFS_EXT4_SIZE=/d' "$CFG"
sed -i '/^BR2_TARGET_ROOTFS_EXT4_LABEL=/d' "$CFG"
# enable ext2/3/4 rootfs and pick ext4 variant
grep -q '^BR2_TARGET_ROOTFS_EXT2=y' "$CFG" || sed -i 's|^# BR2_TARGET_ROOTFS_EXT2 is not set|BR2_TARGET_ROOTFS_EXT2=y|' "$CFG"
sed -i 's|^# BR2_TARGET_ROOTFS_EXT2_4 is not set|BR2_TARGET_ROOTFS_EXT2_4=y|' "$CFG"
grep -q '^BR2_TARGET_ROOTFS_EXT2_4=y' "$CFG" || echo 'BR2_TARGET_ROOTFS_EXT2_4=y' >> "$CFG"
# size/label
sed -i 's|^BR2_TARGET_ROOTFS_EXT2_SIZE=.*|BR2_TARGET_ROOTFS_EXT2_SIZE="64M"|' "$CFG"
sed -i 's|^BR2_TARGET_ROOTFS_EXT2_LABEL=.*|BR2_TARGET_ROOTFS_EXT2_LABEL="krynara"|' "$CFG"
grep -q '^BR2_TARGET_ROOTFS_EXT2_SIZE=' "$CFG" || echo 'BR2_TARGET_ROOTFS_EXT2_SIZE="64M"' >> "$CFG"
grep -q '^BR2_TARGET_ROOTFS_EXT2_LABEL=' "$CFG" || echo 'BR2_TARGET_ROOTFS_EXT2_LABEL="krynara"' >> "$CFG"
echo "=== result ==="
grep -aE 'ROOTFS_EXT2' "$CFG"
echo "CFG_DONE"
