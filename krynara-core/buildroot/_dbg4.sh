#!/bin/bash
{
echo "=== search Config.in for rootfs ext4 option ==="
grep -rn 'ROOTFS_EXT4\|Rootfs archives\|rootfs.ext4' /root/buildroot-2024.02.9/config/ /root/buildroot-2024.02.9/system/Config.in 2>/dev/null | head
echo "=== check what rootfs image options exist in .config ==="
grep -aE 'ROOTFS_(EXT2|EXT4|TAR|GZIP|CPIO)' /root/buildroot-2024.02.9/.config
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_dbg4.out 2>&1
