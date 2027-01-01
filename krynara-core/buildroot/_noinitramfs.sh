#!/bin/bash
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
CFG=/root/buildroot-2024.02.9/.config
# Disable kernel-embedded initramfs: we ship rootfs.cpio.gz as the initrd.
if grep -q '^BR2_TARGET_ROOTFS_INITRAMFS=y' "$CFG"; then
  sed -i 's|^BR2_TARGET_ROOTFS_INITRAMFS=y|# BR2_TARGET_ROOTFS_INITRAMFS is not set|' "$CFG"
  echo "disabled kernel initramfs embed"
else
  echo "initramfs embed already disabled"
fi
grep -a 'BR2_TARGET_ROOTFS_INITRAMFS' "$CFG"
echo "CFG_DONE"
