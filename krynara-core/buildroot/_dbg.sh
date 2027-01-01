#!/bin/bash
{
echo "=== ext4 toggle ==="
grep -aE 'BR2_TARGET_ROOTFS_EXT4=' /root/buildroot-2024.02.9/.config
echo "=== target sbin tools ==="
ls /root/buildroot-2024.02.9/output/target/sbin/ 2>/dev/null | grep -iE 'useradd|groupadd' 
ls /root/buildroot-2024.02.9/output/target/usr/sbin/ 2>/dev/null | grep -iE 'useradd|groupadd'
echo "=== busybox applets ==="
ls -la /root/buildroot-2024.02.9/output/target/bin/busybox 2>/dev/null
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_dbg.out 2>&1
