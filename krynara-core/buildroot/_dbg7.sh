#!/bin/bash
{
echo "=== grep ext4 in buildroot Makefile + support ==="
grep -rn 'ext4' /root/buildroot-2024.02.9/Makefile /root/buildroot-2024.02.9/support/scripts/mkimage.sh 2>/dev/null | head
echo "=== config.in full grep ROOTFS_ (top-level config) ==="
grep -rn 'config BR2_TARGET_ROOTFS' /root/buildroot-2024.02.9/ --include=Config.in 2>/dev/null | head
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_dbg7.out 2>&1
