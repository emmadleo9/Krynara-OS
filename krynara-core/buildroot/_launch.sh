#!/bin/bash
pkill -f 'make -j4' 2>/dev/null
sleep 2
cd /root/buildroot-2024.02.9
nohup make -j4 > /mnt/d/krynara-move-work/Krynara-OS/krynara-core/buildroot/_build.log 2>&1 &
echo "launched"
