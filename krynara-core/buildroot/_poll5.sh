#!/bin/bash
sleep 150
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build3.log
{
echo "=== tail 15 ==="
tail -n 15 "$LOG" 2>/dev/null
echo "=== exit line ==="
grep -a 'BUILD_EXIT' "$LOG" 2>/dev/null
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/ 2>/dev/null
echo "=== emmad ==="
ls -la /root/buildroot-2024.02.9/output/target/home/emmad 2>&1
echo "=== passwd emmad ==="
grep -a emmad /root/buildroot-2024.02.9/output/target/etc/passwd 2>&1
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_poll5.out 2>&1
