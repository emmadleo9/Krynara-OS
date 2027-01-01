#!/bin/bash
{
echo "=== all ROOTFS_EXT4 lines in .config ==="
grep -a 'ROOTFS_EXT4' /root/buildroot-2024.02.9/.config
echo "=== grep buildroot config.in for the toggle symbol ==="
grep -rn 'TARGET_ROOTFS_EXT4' /root/buildroot-2024.02.9/support/scripts/ /root/buildroot-2024.02.9/Makefile 2>/dev/null | head
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_dbg2.out 2>&1
