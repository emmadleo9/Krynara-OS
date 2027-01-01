#!/bin/bash
grep -an 'ROOTFS_EXT4\|ROOTFS_EXT2=\|ROOTFS_TAR=\|ROOTFS_CPIO=\|ROOTFS_GZIP' /root/buildroot-2024.02.9/.config
echo "---DONE---"
