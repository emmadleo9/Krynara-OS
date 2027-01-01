#!/bin/bash
grep -aE 'BR2_TARGET_ROOTFS_EXT4=|is not set' /root/buildroot-2024.02.9/.config | grep -i 'ROOTFS_EXT4' > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_cfg8.out
echo "---DONE---" >> /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_cfg8.out
