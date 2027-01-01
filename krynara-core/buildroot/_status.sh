#!/bin/bash
# report build progress
{
echo "=== make procs ==="
ps aux | grep -E 'make -j4' | grep -v grep | wc -l
echo "=== last build.log lines ==="
tail -n 15 /root/build.log 2>/dev/null
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/ 2>/dev/null
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_status.out 2>&1
