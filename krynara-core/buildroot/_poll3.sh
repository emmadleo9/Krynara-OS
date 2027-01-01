#!/bin/bash
sleep 90
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build2.log
{
echo "=== lines ==="
wc -l "$LOG" 2>/dev/null
echo "=== tail ==="
tail -n 25 "$LOG" 2>/dev/null
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/ 2>/dev/null
echo "=== emmad ==="
ls -la /root/buildroot-2024.02.9/output/target/home/emmad 2>&1
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_poll3.out 2>&1
