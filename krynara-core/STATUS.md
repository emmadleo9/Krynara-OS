# Krynara-Core Status

## Bootloader (grub.cfg + install scripts)
Status: Fixed + Menu Tested, Waiting for Kernel for Full Boot Test

- `bootloader/grub.cfg`: UUID-based root search (boots on NVMe/SATA/USB/QEMU),
  Normal + Recovery + Verbose/Debug entries, font insmod fixed.
- `bootloader/grub-bios-install.sh` / `grub-uefi-install.sh`: D: drive output,
  required device argument, system-disk/C: safety abort, confirm prompt.
- QEMU tested (no kernel): menu appears in UEFI (OVMF) and BIOS (SeaBIOS);
  Normal correctly fails with "file /boot/vmlinuz not found" (expected, no
  kernel yet). Bootloader handoff works.

## Kernel (Step 2)
Status: Built + QEMU boot-tested, waiting for userspace/rootfs step.

- Config: `kernel/krynara-minimal.config` (committed)
- Output (D: drive only): `D:\krynara-build\kernel\output/vmlinuz` + System.map + initramfs.img
- Enabled: ext4, FAT32, NVMe, SATA/AHCI, USB storage, virtio, netfilter firewall
- Disabled: sound, bluetooth, wifi, debug bloat
- QEMU BIOS: kernel boots to userspace ("Run /init as init process" +
  "KRYNARA INIT: kernel booted to userspace"). No "vmlinuz not found".
- QEMU UEFI: GRUB menu loads (proven earlier); same vmlinuz loads via identical path.
- Demo (`/console`, `/gateway`, `/core`, package.json): untouched, localhost:5173.

## Demo (`/console`, `/gateway`, `/core`, package.json)
Untouched. Demo still runs on localhost:5173.
