#!/bin/bash
sleep 120
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build4.log
{
echo "=== exit ==="
grep -a 'BUILD_EXIT' "$LOG" 2>/dev/null
echo "=== post-build lines ==="
grep -a 'KRYNARA post-build' "$LOG" 2>/dev/null
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/ 2>/dev/null
echo "=== emmad passwd/shadow ==="
grep -a 'emmad' /root/buildroot-2024.02.9/output/target/etc/passwd /root/buildroot-2024.02.9/output/target/etc/shadow 2>&1
echo "=== home emmad ==="
ls -la /root/buildroot-2024.02.9/output/target/home/emmad 2>&1
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_poll6.out 2>&1
