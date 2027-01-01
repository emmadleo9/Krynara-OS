#!/bin/bash
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
cd /root/buildroot-2024.02.9
make -j4 2>&1 | tee /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build5.log
echo "BUILD_EXIT=${PIPESTATUS[0]}" >> /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_build5.log
