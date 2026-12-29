# Krynara-Core Bootloader
# Dual boot: UEFI (x86_64-efi) + Legacy BIOS (i386-pc)
#
# Files:
#   grub.cfg              - Main GRUB2 config (shared by both platforms)
#   grub-bios-install.sh  - Legacy BIOS installer (grub-install --target=i386-pc)
#   grub-uefi-install.sh  - UEFI installer (grub-install --target=x86_64-efi)
#
# Boot menu:
#   1. Krynara-OS (Normal)   - loads /boot/vmlinuz + /boot/initramfs.img
#   2. Krynara-OS (Recovery) - loads /boot/vmlinuz-recovery + /boot/initramfs-recovery.img
#
# Kernel boot params: quiet firewall=on no_telemetry=1 console=tty1
#
# Test in QEMU:
#   BIOS: qemu-system-x86_64 -bios /usr/share/qemu/OVMF.fd ... (use -bios for UEFI)
#   UEFI: qemu-system-x86_64 -bios /usr/share/ovmf/OVMF.fd -drive fat=rw:boot/efi ...
#
# NEVER test on real hardware. QEMU/VM only.
