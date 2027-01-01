#!/bin/bash
{
echo "=== locate rootfs image Config.in ==="
find /root/buildroot-2024.02.9 -maxdepth 3 -name 'Config.in*' 2>/dev/null | xargs grep -ln 'ROOTFS_EXT4' 2>/dev/null
echo "=== grep ext4 in system dir ==="
grep -rln 'TARGET_ROOTFS_EXT4' /root/buildroot-2024.02.9/system/ 2>/dev/null
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_dbg5.out 2>&1
