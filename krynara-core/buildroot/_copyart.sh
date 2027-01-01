#!/bin/bash
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
set -e
OUT=/root/buildroot-2024.02.9/output/images
DEST=/mnt/d/krynara-build/buildroot/output/images
mkdir -p "$DEST"
cp -f "$OUT/bzImage" "$DEST/"
cp -f "$OUT/rootfs.cpio.gz" "$DEST/"
cp -f "$OUT/rootfs.ext4" "$DEST/" 2>/dev/null || cp -f "$OUT/rootfs.ext2" "$DEST/rootfs.ext4"
cp -f "$OUT/rootfs.cpio" "$DEST/" 2>/dev/null || true
echo "=== copied artifacts ==="
ls -la "$DEST"
echo "=== sizes ==="
stat -c '%n %s' "$DEST/bzImage" "$DEST/rootfs.cpio.gz" "$DEST/rootfs.ext4" 2>/dev/null
echo "COPY_DONE"
