#!/bin/bash
sleep 100
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build4.log
{
echo "=== lines ==="
wc -l "$LOG" 2>/dev/null
echo "=== tail ==="
tail -n 12 "$LOG" 2>/dev/null
echo "=== exit ==="
grep -a 'BUILD_EXIT' "$LOG" 2>/dev/null
echo "=== emmad passwd ==="
grep -a 'emmad' /root/buildroot-2024.02.9/output/target/etc/passwd 2>&1
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_poll7.out 2>&1
