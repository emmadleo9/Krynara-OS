#!/bin/bash
{
echo "=== .config ext4 (current) ==="
grep -a 'ROOTFS_EXT4' /root/buildroot-2024.02.9/.config
echo "=== buildroot system Config.in ext4 symbol ==="
grep -rn 'TARGET_ROOTFS_EXT4' /root/buildroot-2024.02.9/system/ 2>/dev/null | grep -i 'config.in\|bool\|select' | head
echo "=== output images ==="
ls -la /root/buildroot-2024.02.9/output/images/
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_dbg3.out 2>&1
