#!/bin/bash
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
set -e
SRC=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot
DST=/root/krynara-buildroot
cp "$SRC/post-build.sh" "$DST/post-build.sh"
chmod +x "$DST/post-build.sh"
cd /root/buildroot-2024.02.9
make -j4 2>&1 | tee "$SRC/_build4.log"
echo "BUILD_EXIT=${PIPESTATUS[0]}" >> "$SRC/_build4.log"
