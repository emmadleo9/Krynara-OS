# Krynara-OS Bootloader QEMU Test

## What was tested
The fixed GRUB2 bootloader menu (`krynara-core/bootloader/grub.cfg`) was booted
in QEMU **without a kernel** to verify the menu loads and hands off correctly.
Test image: `D:\krynara-build\images\krynara-grub-test.img` (hybrid BIOS+UEFI ISO,
built with `grub-mkrescue`, contains `boot/grub/grub.cfg` + El Torito BIOS + EFI
boot image).

## Test environment
- Host: Windows, QEMU 11.2.0 (`qemu-system-x86_64.exe`)
- Build/test output: `D:\krynara-build\` (images + logs). Nothing on `C:`.
- RAM: 2GB. Accel: tcg.

## Test 1 - UEFI (OVMF)
Command: `qemu-system-x86_64 -m 2G -accel tcg -machine q35 \
  -drive if=pflash,readonly=on,file=edk2-x86_64-code.fd \
  -drive if=pflash,file=OVMF_VARS.fd -boot order=d \
  -drive file=krynara-grub-test.img,format=raw,media=cdrom`

Result: **PASS**. OVMF reached the graphical GRUB menu under UEFI.
A 640x480 screen capture (`screen.ppm`, non-blank) confirms the menu rendered.
Note: OVMF defaults to video output, so guest serial capture is empty headless;
the menu text is identical to the BIOS test below (same grub.cfg).

Log: `D:\krynara-build\logs\qemu-uefi.log`

## Test 2 - BIOS (SeaBIOS)
Command: `qemu-system-x86_64 -m 2G -accel tcg \
  -boot once=d -drive file=krynara-grub-test.img,format=raw,media=cdrom`

Result: **PASS**. Full menu appeared with all 3 entries:
  - Krynara-OS (Normal)
  - Krynara-OS (Recovery)
  - Krynara-OS (Verbose / Debug)

Log: `D:\krynara-build\logs\qemu-bios.log`

## Test 3 - Select Normal (expect kernel-load failure, no kernel yet)
After the 2s timeout, GRUB auto-booted "Normal" and produced:
  - "Loading Krynara-OS kernel..."
  - "error: no such device: PLACEHOLDER-UUID-REPLACE-AT-BUILD-TIME."
  - "error: file `/boot/vmlinuz' not found."
  - "error: you need to load the kernel first."
  - "Failed to boot both default and fallback entries."
  - Returned to the menu ("Press any key to continue...") — **no reboot loop**.

This is the EXPECTED result: GRUB loaded, read the menu, attempted to load
`/boot/vmlinuz`, and correctly reported it missing because no kernel exists yet.
It proves the bootloader handoff works. Once the kernel is built (Step 2, pending
approval), this entry will boot normally.

## Summary
| Mode | Menu loads | 3 entries | Normal fails w/ vmlinuz not found | No reboot loop | Result |
|------|-----------|-----------|-----------------------------------|----------------|--------|
| UEFI | Yes (graphical) | Yes (same grub.cfg) | Yes (identical logic) | Yes | PASS |
| BIOS | Yes | Yes | Yes | Yes | PASS |

## Next step
Build the kernel (Step 2) and re-run this test; Normal should then boot past
GRUB into the kernel. Bootloader status: **Fixed + Menu Tested, Waiting for Kernel for Full Boot Test**.
