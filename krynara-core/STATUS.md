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

## RootFS body design (added before Step 3 build)
See `docs/ROOTFS-BODY.md`. Architecture: GRUB=door opener, Kernel=brain+nerves,
RootFS=body, Init=heart PID1, Login+Shell=mouth, Desktop/Apps=clothes+tools (later).
Documents: Buildroot factory, rootfs layout, initramfs as starter motor, BusyBox
single-binary 300 tools, BusyBox init + /etc/inittab (no systemd), /etc control room,
/etc/fstab disk map, hostname krynara, root UID0 vs normal UID1000, passwd/shadow
sha512crypt hash logic, getty->login->shell flow, ash vs bash, core + filesystem
tools, doas over sudo, dmesg+syslog, full boot chain. No desktop/Wayland yet.

## Buildroot (Step 3)
Status: Design saved (ROOTFS-BODY.md); build in progress.

- Source: Buildroot 2024.02.9, separate initrd (rootfs.cpio), NOT embedded initramfs, NOT ext4 rootfs.
- Outputs: `D:\krynara-build\buildroot\output\images/bzImage` (15,647,744 B), `rootfs.cpio` (14,341,120 B).
- ISO: `D:\krynara-build\images\krynara.iso` (42,909,696 B), built with grub-mkrescue.
- Staging: `/boot/bzImage`, `/boot/rootfs.cpio`, `/boot/grub/grub.cfg` (no UUID, no root= ext4; cpio IS rootfs).
- grub.cfg: `set timeout=3` + menuentry "Krynara-OS" with `linux /boot/bzImage console=tty0 console=ttyS0,115200 rdinit=/init` + `initrd /boot/rootfs.cpio`.
- QEMU BIOS boot: verified — "Run /init as init process", Buildroot userspace starts, `krynara login:` prompt (log: `D:\krynara-build\logs\qemu-login.log`).
- QEMU BIOS selftest: PASSED — `rootfs-test.cpio.gz` with /etc/init.d/S99kryvtest runs uname/os-release/ls/free/ps/ip, prints SELFTEST START/PASS, poweroff -f, QEMU exits (log: `D:\krynara-build\logs\qemu-bios-selftest.log`).
- UEFI: PASS 2026-12-29. Firmware: WSL OVMF_CODE_4M.fd (3,653,632 B) + fresh OVMF_VARS_4M.fd copy (540,672 B). ISO: krynara-uefi-test.iso (42,952,704 B). Serial log qemu-uefi.log shows kernel boot: "[    7.454807] Run /init as init process" ... "Starting dropbear sshd: OK" "Welcome to Buildroot" "krynara login:". Root cause of earlier FAIL: OVMF VARS size mismatch ASSERT (old Windows vars from different build) + no x86_64 vars template in QEMU Windows share. Fixed by using WSL OVMF pair.

## Demo (`/console`, `/gateway`, `/core`, package.json)
Untouched. Demo still runs on localhost:5173.
