#!/bin/bash
sleep 120
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build.log
{
echo "=== lines ==="
wc -l "$LOG" 2>/dev/null
echo "=== tail ==="
tail -n 30 "$LOG" 2>/dev/null
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_poll2.out 2>&1
