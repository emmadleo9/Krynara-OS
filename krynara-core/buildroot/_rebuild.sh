#!/bin/bash
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
set -e
SRC=/mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot
DST=/root/krynara-buildroot
# sync overlay + post-build
mkdir -p "$DST/rootfs_overlay"
cp -r "$SRC/rootfs_overlay/." "$DST/rootfs_overlay/"
cp "$SRC/post-build.sh" "$DST/post-build.sh"
chmod +x "$DST/post-build.sh"
echo "synced overlay + post-build"
cd /root/buildroot-2024.02.9
make -j4 2>&1 | tee "$SRC/_build2.log"
echo "BUILD_EXIT=${PIPESTATUS[0]}" >> "$SRC/_build2.log"
