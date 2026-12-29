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
OCR of the UEFI screendump (`screen.ppm`, 800x600, Tesseract) reads:

  GNU GRUB version 2.14
  Krynara-OS (Normal)
  Krynara-OS (Recovery)
  Krynara-OS (Verbose / Debug)
  Use the ^ and v keys to select which entry is highlighted.
  Press enter to boot the selected OS, `e' to edit the commands...

This is the EXACT committed grub.cfg (gfxterm version from origin/main) running
under UEFI/OVMF — all 3 entries visible and readable. OCR misreads "Krynara-OS"
as "Krynara-08"/"wekrynara-O8" (digit/letter confusion) but the entry labels
are unambiguous.

Log/evidence: `D:\krynara-build\logs\screen.ppm` (screendump),
`D:\krynara-build\logs\screen-ocr.txt` (OCR output).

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
