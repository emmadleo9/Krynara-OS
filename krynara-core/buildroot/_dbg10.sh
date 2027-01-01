#!/bin/bash
{
echo "=== post-build output in log ==="
grep -a 'KRYNARA post-build\|useradd\|emmad\|post-build' /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build3.log | tail -20
echo "=== post-build.sh used ==="
ls -la /root/krynara-buildroot/post-build.sh
head -5 /root/krynara-buildroot/post-build.sh
echo "=== test useradd availability in target ==="
ls /root/buildroot-2024.02.9/output/target/sbin/ 2>/dev/null | grep -iE 'useradd|groupadd'
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_dbg10.out 2>&1
