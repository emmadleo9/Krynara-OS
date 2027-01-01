#!/bin/bash
sleep 180
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build5.log
{
echo "=== exit ==="
grep -a 'BUILD_EXIT' "$LOG" 2>/dev/null
echo "=== tail ==="
tail -n 8 "$LOG" 2>/dev/null
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/ 2>/dev/null
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_poll9.out 2>&1
