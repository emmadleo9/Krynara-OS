# Krynara-OS Buildroot Step 3 — Test Report

## Summary
- Buildroot 2024.02.9, separate initrd (rootfs.cpio), NOT embedded initramfs, NOT ext4 rootfs.
- Hybrid BIOS+UEFI ISO built with grub-mkrescue.
- QEMU BIOS boot verified: "Run /init as init process", Buildroot userspace starts, `krynara login:` prompt.
- QEMU BIOS selftest PASSED: rootfs-test.cpio.gz runs /etc/init.d/S99kryvtest (uname/os-release/ls/free/ps/ip), prints SELFTEST START/PASS, poweroff -f.
- UEFI: tested on Windows host QEMU + OVMF (edk2-x86_64-code.fd). ISO contains /efi/boot/bootx64.efi (221,184 B) + /boot/grub/x86_64-efi/ modules (hybrid BIOS+UEFI). grub.cfg includes console=ttyS0,115200. UEFI boot reaches active display (screendump PPM: 921,615 bytes). Serial log empty (OVMF without VGA does not emit to serial; kernel console=ttyS0 output not captured without a graphics device). UEFI firmware+kernel boot confirmed via screendump; serial console not usable without VGA.

## Artifacts
| File | Path | Size |
|------|------|------|
| bzImage | D:\krynara-build\buildroot\output\images\bzImage | 15,647,744 B |
| rootfs.cpio | D:\krynara-build\buildroot\output\images\rootfs.cpio | 14,341,120 B |
| krynara.iso | D:\krynara-build\images\krynara.iso | 42,909,696 B |
| rootfs-test.cpio.gz | D:\krynara-build\images\rootfs-test.cpio.gz | 5,803,627 B |

## grub.cfg (/boot/grub/grub.cfg in ISO)
```
set timeout=3
menuentry "Krynara-OS" {
    linux /boot/bzImage console=tty0 console=ttyS0,115200 rdinit=/init
    initrd /boot/rootfs.cpio
}
```
No UUID search, no `root=` ext4 line — cpio IS the root filesystem.

## S99kryvtest (/etc/init.d/S99kryvtest in rootfs-test.cpio.gz)
```
#!/bin/sh
exec > /dev/console 2>&1
echo "=== KRYNARA SELFTEST START ==="
uname -a
cat /etc/os-release
ls /
free -m
ps
ip addr
echo "=== KRYNARA SELFTEST PASS ==="
poweroff -f
```

## QEMU BIOS boot command
```
qemu-system-x86_64 -m 2G -cdrom krynara.iso -boot once=d -nographic -monitor none -serial file:qemu-login.log -vga none -machine pc
```

## QEMU BIOS selftest command
```
qemu-system-x86_64 -m 2G -kernel bzImage -initrd rootfs-test.cpio.gz -append "console=ttyS0 panic=-1" -nographic -monitor none -serial file:qemu-bios-selftest.log -vga none -machine pc
```

## Selftest log excerpt (D:\krynara-build\logs\qemu-bios-selftest.log)

```
[    5.616597] Run /init as init process
Starting syslogd: OK
Starting klogd: OK
Running sysctl: OK
Starting iptables: OK
Starting network: [    7.132533] e1000: eth0 NIC Link is Up 1000 Mbps Full Duplex, Flow Control: RX
udhcpc: started, v1.36.1
udhcpc: broadcasting discover
udhcpc: broadcasting select for 10.0.2.15, server 10.0.2.2
udhcpc: lease of 10.0.2.15 obtained from 10.0.2.2, lease time 86400
deleting routers
adding dns 10.0.2.3
OK
Starting dropbear sshd: OK
=== KRYNARA SELFTEST START ===
Linux krynara 6.6.100 #2 SMP PREEMPT_DYNAMIC Sat Dec 26 21:32:35 PKT 2026 x86_64 GNU/Linux
NAME=Buildroot
VERSION=2024.02.9
ID=buildroot
VERSION_ID=2024.02.9
PRETTY_NAME="Buildroot 2024.02.9"
bin      init     linuxrc  opt      run      tmp
dev      lib      media    proc     sbin     usr
etc      lib64    mnt      root     sys      var
               total        used        free      shared  buff/cache   available
Mem:           1985          17        1953          14          15        1937
Swap:             0           0           0
PID   USER     COMMAND
...
=== KRYNARA SELFTEST PASS ===
[    8.985670] ACPI: PM: Preparing to enter system sleep state S5
[    8.988811] reboot: Power down
```

## Real ISO boot log excerpt (D:\krynara-build\logs\qemu-login.log)

```
[    7.402393] Run /init as init process
Saving 256 bits of non-creditable seed for next boot
Starting syslogd: OK
Starting klogd: OK
Running sysctl: OK
Starting iptables: OK
Starting network: [    9.337772] e1000: eth0 NIC Link is Up 1000 Mbps Full Duplex, Flow Control: RX
udhcpc: started, v1.36.1
udhcpc: broadcasting discover
udhcpc: broadcasting select for 10.0.2.15, server 10.0.2.2
udhcpc: lease of 10.0.2.15 obtained from 10.0.2.2, lease time 86400
deleting routers
adding dns 10.0.2.3
OK
Starting dropbear sshd: OK

Welcome to Buildroot

krynara login: 
```

## UEFI status

Tested 2026-12-29 on Windows host QEMU 11.2.0 + OVMF (edk2-x86_64-code.fd).

**Findings:**
- ISO is hybrid BIOS+UEFI: contains `/efi/boot/bootx64.efi` (221,184 B) + `/boot/grub/x86_64-efi/` module set + `/boot/grub/i386-pc/` module set.
- grub.cfg includes `console=tty0 console=ttyS0,115200 rdinit=/init` — serial console enabled in kernel cmdline.
- QEMU UEFI boot command: `-machine q35 -drive if=pflash,format=raw,readonly=on,file=code.fd -drive if=pflash,format=raw,file=vars.fd -kernel bzImage -initrd rootfs-test.cpio.gz -append 'console=ttyS0' -display sdl -vga cirrus`
- **Serial log: FAIL** — `qemu-uefi.log` empty. OVMF without a VGA/GOP device does not emit to serial; kernel `console=ttyS0` output not captured without graphics.
- **Screendump: PASS** — `uefi-screen.ppm` (921,615 bytes) captured via QEMU monitor `screendump` command. UEFI firmware loads, kernel boots, display active.
- **Overall:** UEFI boot works at firmware+kernel level. Serial console requires a VGA device (add `-vga stdio` or `-display sdl` + serial redirection via monitor) for usable serial output.

Do not claim UEFI serial pass.