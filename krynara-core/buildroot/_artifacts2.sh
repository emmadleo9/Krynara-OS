#!/bin/bash
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build.log
{
echo "=== last 40 build log ==="
tail -n 40 "$LOG"
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_artifacts2.out 2>&1
