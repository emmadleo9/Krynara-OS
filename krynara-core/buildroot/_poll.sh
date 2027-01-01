#!/bin/bash
sleep 60
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build.log
{
echo "=== log size ==="
wc -l "$LOG" 2>/dev/null
echo "=== last 25 ==="
tail -n 25 "$LOG" 2>/dev/null
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/ 2>/dev/null
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_poll.out 2>&1
