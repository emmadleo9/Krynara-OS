#!/bin/bash
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
set -e
WORK=/tmp/krynara-iso
rm -rf "$WORK"
mkdir -p "$WORK/boot/grub"
cp /mnt/d/krynara-build/buildroot/output/images/bzImage "$WORK/boot/bzImage"
cp /mnt/d/krynara-build/buildroot/output/images/rootfs.cpio.gz "$WORK/boot/rootfs.cpio.gz"
# grub.cfg: Step1 GRUB + custom kernel + rootfs.cpio.gz as initrd (cpio IS rootfs)
cat > "$WORK/boot/grub/grub.cfg" <<'EOF'
set default=0
set timeout=3
menuentry "Krynara-OS (M3 rootfs)" {
    linux /boot/bzImage console=tty0 console=ttyS0,115200 rdinit=/init
    initrd /boot/rootfs.cpio.gz
}
EOF
# grub-mkrescue needs grub modules; use the installed grub-mkrescue
grub-mkrescue -o /mnt/d/krynara-build/images/krynara-m3-test.iso "$WORK" 2>&1 | tail -5
echo "ISO_DONE"
ls -la /mnt/d/krynara-build/images/krynara-m3-test.iso
