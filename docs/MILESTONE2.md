# Milestone 2 — Framebuffer Console

Date: 2026-12-29

Kernel config options (final .config):
- CONFIG_FRAMEBUFFER_CONSOLE=y
- CONFIG_DRM_SIMPLEDRM=y
- CONFIG_SYSFB_SIMPLEFB=y
- CONFIG_FB=y
- CONFIG_DRM=y

bzImage size: 10,228,736 B
ISO size: 36,000,000 B (krynara-uefi-test2.iso)

GRUB config:
set timeout=2
set default=0
menuentry Krynara-OS {
    insmod all_video
    insmod gfxterm
    terminal_output gfxterm
    linux /boot/bzImage console=tty0 console=ttyS0,115200 rdinit=/init
    initrd /boot/rootfs.cpio
}

BIOS serial: krynara login:
UEFI serial: krynara login:
Screendump: 7 unique colors (text visible on screen)
