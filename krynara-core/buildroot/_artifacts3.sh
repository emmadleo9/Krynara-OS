#!/bin/bash
{
echo "=== ext4 in log ==="
grep -aiE 'rootfs.ext4|ext4' /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build.log | tail -20
echo "=== target overlay files ==="
ls -la /root/buildroot-2024.02.9/output/target/etc/hostname /root/buildroot-2024.02.9/output/target/etc/os-release /root/buildroot-2024.02.9/output/target/etc/inittab /root/buildroot-2024.02.9/output/target/etc/fstab /root/buildroot-2024.02.9/output/target/etc/init.d/S99krynara 2>&1
echo "=== post-build markers ==="
ls -la /root/buildroot-2024.02.9/output/target/home/emmad 2>&1
grep -a 'KRYNARA post-build' /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build.log | tail -3
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_artifacts3.out 2>&1
