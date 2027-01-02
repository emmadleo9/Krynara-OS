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
Status: **BUILT + QEMU BOOT-TESTED TO LOGIN (PASS).**

- Source: Buildroot 2024.02.9, separate initrd (rootfs.cpio.gz), NOT embedded
  initramfs. Config in `/root/buildroot-2024.02.9/.config` (not committed; the
  overlay + post-build hook live in the build staging area).
- Outputs (current, clean rebuild): `output/images/bzImage` (9,892,864 B, no
  embedded initramfs), `rootfs.cpio.gz` (~5.78 MB), `rootfs.ext4` (64M ext2).
- ISO: `D:\krynara-build\images\krynara-m3-test.iso` (grub-mkrescue; M3 menu).
- Overlay: `rootfs_overlay/` (hostname `krynara`, os-release, motd, fstab with
  proc/sys/dev/tmp, inittab, S99krynara). `post-build.sh`: creates /home/emmad
  UID/GID 1000, sets emmad sha512crypt password ("krynara"), locks root (`*`),
  /tmp 1777, /var/log 755, cleans temp/history. Idempotent.
- S99krynara: sets hostname from /etc/hostname, mounts proc/sys/dev/tmp (fixes
  `free -m`/`ps`), iptables default DROP (allow established/lo), DHCP on eth0.
- QEMU BIOS boot to login: **PASS** — serial log shows "Run /init as init
  process", S99 (firewall + DHCP), then `krynara login:`; logged in as emmad
  (uid 1000). Required commands verified: `id`, `hostname`, `cat /etc/os-release`,
  `uname -a` (6.6.100), `ls /`, `free -m`, `ps`, `whoami`. See
  `buildroot/BUILDROOT-TEST.md` and log `D:\krynara-build\logs\m3-interactive.log`.
- UEFI: not re-tested this pass (same kernel/rootfs path as the proven BIOS boot).
- Demo (`/console`, `/gateway`, `/core`, package.json): untouched, localhost:5173.

## Demo (`/console`, `/gateway`, `/core`, package.json)
Untouched. Demo still runs on localhost:5173.
