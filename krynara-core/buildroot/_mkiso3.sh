#!/bin/bash
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
set -e
WORK=/tmp/kiso3
rm -rf "$WORK"
mkdir -p "$WORK/boot/grub"
cp /root/buildroot-2024.02.9/output/images/bzImage "$WORK/boot/bzImage"
cp /root/buildroot-2024.02.9/output/images/rootfs.cpio.gz "$WORK/boot/rootfs.cpio.gz"
cat > "$WORK/boot/grub/grub.cfg" <<'EOF'
set default=0
set timeout=3
menuentry "Krynara-OS M3" {
    linux /boot/bzImage console=tty0 console=ttyS0,115200 rdinit=/init
    initrd /boot/rootfs.cpio.gz
}
EOF
grub-mkrescue -o /mnt/d/krynara-build/images/krynara-m3-test.iso "$WORK" 2>&1 | tail -2
ls -la /mnt/d/krynara-build/images/krynara-m3-test.iso
echo "ISODONE"
