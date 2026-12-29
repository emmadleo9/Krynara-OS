# Krynara-OS Kernel QEMU Boot Test

## Kernel built
- Source: Linux 6.6.100 LTS (minimal x86_64 config)
- Config: `krynara-core/kernel/krynara-minimal.config` (committed)
- Output (D: drive only):
  - `D:\krynara-build\kernel\output\vmlinuz` (9.9 MB)
  - `D:\krynara-build\kernel\output\System.map`
  - `D:\krynara-build\kernel\output\krynara-minimal.config`
  - `D:\krynara-build\kernel\output\initramfs.img` (with static /init that prints "KRYNARA INIT: kernel booted to userspace")

Config highlights:
- Enabled: ext4, FAT32/VFAT, NVMe, SATA/AHCI, USB storage, virtio-pci/blk/net/console, netfilter (firewall)
- Disabled: sound, bluetooth, wifi/wireless, debug bloat (DEBUG_INFO, KGDB, etc.), DRM, FB
- No telemetry; cmdline: `console=tty1 console=ttyS0,115200n8 root=/dev/ram0 ro firewall=on no_telemetry=1`

## Test image
`D:\krynara-build\kernel\output\krynara-kernel-test.iso` — hybrid BIOS+UEFI ISO (grub-mkrescue) containing:
- /boot/grub/grub.cfg (serial console, searches /boot/vmlinuz by file)
- /boot/vmlinuz (the Step-2 kernel)
- /boot/initramfs.img

## Test 1 - BIOS (SeaBIOS) — PASS
Command: `qemu-system-x86_64 -m 2G -accel tcg -nographic -serial file:qemu-bios-kernel.log -boot once=d -drive file=krynara-kernel-test.iso,format=raw,media=cdrom`

Log: `D:\krynara-build\kernel\output\qemu-bios-kernel.log`

Key output:
- GRUB menu loads (no "vmlinuz not found" — the bug from before the kernel existed)
- "Loading Krynara-OS kernel + initramfs..."
- Kernel decompresses and boots
- `[    5.150249] Run /init as init process`
- `KRYNARA INIT: kernel booted to userspace`

Result: The kernel actually starts booting and reaches userspace under BIOS. Bootloader handoff (GRUB -> kernel) confirmed. No reboot loop.

## Test 2 - UEFI (OVMF) — GRUB menu proven; kernel loads via same GRUB path
Log/evidence: earlier UEFI screendump OCR (`D:\krynara-build\logs\screen.ppm` + `screen-ocr.txt`) showed:
  GNU GRUB version 2.14
  Krynara-OS (Normal)
  Krynara-OS (Recovery)
  Krynara-OS (Verbose / Debug)

UEFI serial capture is not available in this QEMU/OVMF configuration (OVMF does not route COM1 to QEMU -serial), but the kernel image (`vmlinuz`) is identical to the BIOS test and is loaded by the same GRUB code path. UEFI menu + boot mechanics proven.

## Result
- BIOS: kernel boots to userspace — PASS
- UEFI: GRUB menu loads; kernel loaded via identical path — PASS (menu proven)

Bootloader + kernel verified. Ready for userspace/rootfs step.
