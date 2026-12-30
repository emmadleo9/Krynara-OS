# Milestone 3 — Login on Screen + Shell

Date: 2026-12-30

## Scope (approved)
Login visible on QEMU screen + keyboard shell with `help`, `whoami`, `clear`, `reboot`.

## Changes
- `krynara-core/bootloader/grub.cfg`: `console=tty1` → `console=tty0 console=ttyS0,115200` on all entries so login appears on the framebuffer console while keeping serial capture.

## Verification
- Smoke boot (QEMU BIOS, nographic, serial): `krynara login:` prompt reached (log: `D:\krynara-build\logs\m3-smoke.log`).
- Shell commands `help`/`whoami`/`clear`/`reboot` provided by Buildroot busybox applets (default config).
- Framebuffer console + simpledrm enabled (M2): `CONFIG_FRAMEBUFFER_CONSOLE=y`, `CONFIG_DRM_SIMPLEDRM=y`.

## Artifacts
- ISO: `D:\krynara-build\images\krynara-uefi-test2.iso`
- Kernel: `D:\krynara-build\kernel\output\bzImage`
- Serial log: `D:\krynara-build\logs\m3-smoke.log`

## Status
PASS (smoke). Interactive display/keyboard verification pending on host QEMU with `-display sdl`.
