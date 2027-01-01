#!/bin/bash
grep -an 'CPIO_GZIP\|ROOTFS_EXT4' /root/buildroot-2024.02.9/.config
echo "---DONE---"
