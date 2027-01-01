#!/bin/bash
sleep 120
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build3.log
{
echo "=== lines ==="
wc -l "$LOG" 2>/dev/null
echo "=== tail ==="
tail -n 20 "$LOG" 2>/dev/null
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/ 2>/dev/null
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_poll4.out 2>&1
