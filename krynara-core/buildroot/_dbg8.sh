#!/bin/bash
{
echo "=== fs/Config.in ext4/rootfs image symbols ==="
grep -rn 'TARGET_ROOTFS_EXT\|TARGET_ROOTFS_TAR\|ROOTFS_EXT4' /root/buildroot-2024.02.9/fs/Config.in 2>/dev/null | head -40
echo "=== ls fs ==="
ls /root/buildroot-2024.02.9/fs/
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_dbg8.out 2>&1
