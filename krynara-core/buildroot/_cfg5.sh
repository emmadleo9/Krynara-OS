#!/bin/bash
grep -aE 'ROOTFS_EXT4|ROOTFS_EXT2=|ROOTFS_TAR=' /root/buildroot-2024.02.9/.config > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_cfg5.out
echo "---DONE---" >> /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_cfg5.out
