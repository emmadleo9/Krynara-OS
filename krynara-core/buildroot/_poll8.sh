#!/bin/bash
sleep 150
LOG=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build4.log
{
echo "=== exit ==="
grep -a 'BUILD_EXIT' "$LOG" 2>/dev/null
echo "=== tail ==="
tail -n 6 "$LOG" 2>/dev/null
echo "=== images ==="
ls -la /root/buildroot-2024.02.9/output/images/ 2>/dev/null
echo "=== cpio contents (overlay/users) ==="
mkdir -p /tmp/cpiocheck && rm -rf /tmp/cpiocheck/* && cd /tmp/cpiocheck && gzip -dc /root/buildroot-2024.02.9/output/images/rootfs.cpio.gz 2>/dev/null | cpio -idm --quiet ./etc/hostname ./etc/passwd ./etc/group ./home/emmad 2>/dev/null; echo "--- hostname:"; cat ./etc/hostname 2>/dev/null; echo "--- passwd emmad:"; grep emmad ./etc/passwd 2>/dev/null; echo "--- home:"; ls -la ./home/ 2>/dev/null
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_poll8.out 2>&1
