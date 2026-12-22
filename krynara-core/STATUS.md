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

## Kernel
Not built yet (Step 2 pending approval).

## Demo (`/console`, `/gateway`, `/core`, package.json)
Untouched. Demo still runs on localhost:5173.
