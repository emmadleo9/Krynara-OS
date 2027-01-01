#!/bin/bash
{
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/
echo "=== rootfs file types ==="
file /root/buildroot-2024.02.9/output/images/rootfs.cpio.gz /root/buildroot-2024.02.9/output/images/rootfs.ext4 2>&1
echo "=== overlay applied? ==="
ls /root/buildroot-2024.02.9/output/target/etc/hostname 2>/dev/null && cat /root/buildroot-2024.02.9/output/target/etc/hostname
cat /root/buildroot-2024.02.9/output/target/etc/os-release 2>/dev/null
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_artifacts.out 2>&1
