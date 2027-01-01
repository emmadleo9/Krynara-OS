#!/bin/bash
F=/root/buildroot-2024.02.9/system/Config.in
{
echo "=== file exists? ==="
ls -la "$F" 2>&1
echo "=== grep ext4 (case) ==="
grep -in 'ext4' "$F" 2>&1 | head
echo "=== grep rootfs archive ==="
grep -in 'rootfs.*ext\|ext.*rootfs\|ROOTFS' "$F" 2>&1 | head -40
echo "===DONE==="
} > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_dbg6.out 2>&1
