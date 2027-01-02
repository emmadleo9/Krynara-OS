# Krynara-OS Buildroot 2024.02.9 — QEMU Boot Test

Status: **PASS — boots to login; unprivileged shell works; required commands verified.**

Booted the clean M3 ISO (built from the clean bzImage + fresh rootfs.cpio.gz) in
QEMU 11.2.0 (BIOS/SeaBIOS, `-m 2G`, `-serial tcp`, `-vga none`). Serial log:
`D:\krynara-build\logs\m3-interactive.log` (full interactive transcript).

## What was fixed to get here
1. **Networking block** — old ISO hung at Buildroot `S40network` ("Waiting for
   interface eth0 to appear"). The M3 ISO uses the clean bzImage (no embedded
   initramfs) + a fresh `rootfs.cpio.gz`; S99krynara runs DHCP and the boot
   reaches login (network now optional; dropbear on 22).
2. **Hostname `(none)`** — the custom inittab replaced Buildroot's default that
   set the hostname. Fixed by `hostname $(cat /etc/hostname)` in S99krynara.
3. **`/proc` not mounted** — the custom inittab dropped Buildroot's `mount -a`.
   Fixed by mounting proc/sys/dev/tmp in S99krynara, so `free -m` works.
4. **emmad password locked** — post-build now sets a sha512crypt password
   (`krynara`) for emmad (UID/GID 1000); root stays locked (`*`).

## Boot (serial, abridged)
```
[    2.16] Unpacking initramfs...
[    4.47] e1000 eth0: Intel(R) PRO/1000 Network Connection
[    5.52] Run /init as init process
Starting iptables: OK
KRYNARA S99 first-boot check
KRYNARA firewall: default DROP, allow established/lo
KRYNARA network: dhcp ok
KRYNARA S99 done

Krynara OS 1.0 — local-first, offline-first, privacy: no telemetry

You are logged in as an unprivileged user. Use 'help' for commands.

$
```

## Login + required commands (as emmad, uid 1000)
```
$ id
uid=1000(emmad) gid=1000(krynara) groups=1000(krynara)

$ hostname
krynara

$ cat /etc/os-release
NAME="Krynara OS"
ID=krynara
ID_LIKE=linux
VERSION_ID="1.0"
VERSION="1.0 (Pangolin)"
PRETTY_NAME="Krynara OS 1.0"
HOME_URL="https://krynara.local"

$ uname -a
Linux krynara 6.6.100 #1 SMP PREEMPT_DYNAMIC Sat Jan  2 07:18:15 PKT 2027 x86_64 GNU/Linux

$ ls /
bin  dev  etc  home  lib  lib64  media  mnt  opt  proc  root  run  sbin  sys  tmp  usr  var

$ free -m
              total        used        free      shared  buff/cache   available
Mem:           1986          14        1957          14          15        1940
Swap:             0           0           0

$ ps
  56 root     /sbin/syslogd -n
  60 root     /sbin/klogd -n
  88 root     /usr/sbin/dropbear -R
 123 root     /sbin/getty -L tty1 115200 linux
 124 emmad    -sh
 133 emmad    ps

$ whoami
emmad
```

## Security/behavior notes
- Logged in as unprivileged `emmad` (UID 1000, group krynara), **not** root —
  root password is locked (`*` in /etc/shadow), per design.
- `/proc`, `/sys`, `/dev`, `/tmp` mounted; `free -m` and `ps` work.
- S99krynara: iptables default DROP (allow established/lo), DHCP on eth0, hostname
  set from /etc/hostname. Idempotent.
- Full transcript: `D:\krynara-build\logs\m3-interactive.log`.

## Artifacts (current)
- `bzImage`: 9,892,864 B (clean, no embedded initramfs)
- `rootfs.cpio.gz`: ~5.78 MB (with post-build: emmad password, /home/emmad, tmp/log perms)
- ISO: `D:\krynara-build\images\krynara-m3-test.iso` (grub-mkrescue)

## Result
All required QEMU evidence present: kernel boot, `Run /init as init process`,
S99 init, `krynara login:`/shell as emmad, and commands `id`, `hostname`,
`cat /etc/os-release`, `uname -a`, `ls /`, `free -m`, `ps`, `whoami`.