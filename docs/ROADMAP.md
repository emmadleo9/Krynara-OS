# Krynara-OS Device Roadmap

## Phase 1 — x86_64 laptops/PCs, BIOS + UEFI (CURRENT)
- Architecture: x86_64
- Bootloader: GRUB ISO (BIOS + UEFI), pflash OVMF for UEFI
- Driver problem: none blocking; framebuffer console + simpledrm verified
- Status: PASS (Milestone 2)

## Phase 2 — x86_64 variations
- Intel Macs, x86 Chromebooks, netbooks, thin clients, mini PCs, old office desktops
- Architecture: x86_64
- Bootloader: GRUB ISO
- Driver problem: device-specific firmware/drivers
- Status: NOT STARTED

## Phase 3 — 32-bit x86
- Architecture: i386
- Bootloader: GRUB ISO (i386-pc)
- Driver problem: 32-bit driver availability
- Status: NOT STARTED

## Phase 4 — ARM64 Android phones/tablets (unlocked bootloader)
- Architecture: ARM64
- Bootloader: flash image, not GRUB ISO
- Driver problem: per-device drivers, display, power, modem
- Status: NOT STARTED

## Phase 5 — ARMv7 32-bit Android phones/tablets (scrap/low-RAM priority)
- Architecture: ARMv7
- Bootloader: flash image
- Driver problem: per-device drivers, low RAM constraints
- Status: NOT STARTED (required future target)

## Phase 6 — ARM single-board computers
- Raspberry Pi and similar, ARM Chromebooks
- Architecture: ARM64/ARMv7
- Bootloader: flash image / U-Boot
- Driver problem: SBC-specific drivers
- Status: NOT STARTED

## Research only / locked
- iPhones and iPads: Apple locked bootloader. Do not promise support.
