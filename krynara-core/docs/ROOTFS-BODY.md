# Krynara OS — RootFS Body Design

Date: 2027-01-01

A build-system and architecture doc for Krynara's root filesystem ("body").
Written first, before any Buildroot config changes, so the plan is explicit.

## The body metaphor

- **GRUB** = door opener — loads the kernel and hands control, finds the root.
- **Kernel** = brain + nerves — 6.6.100 x86_64 LTS, drives hardware, schedules.
- **RootFS** = body — the userspace that actually runs.
- **Init** (PID 1) = heart — starts every service, keeps the system alive.
- **Login + Shell** = mouth — takes input, gives output to the world.
- **Desktop/Apps** = clothes + tools — only added later (not in this milestone).

No desktop, no Wayland yet. The body works headless/console only.

## Buildroot factory

- Buildroot **2024.02.9** (LTS line), pinned.
- Base config: `qemu_x86_64_defconfig`, customized by `krynara_defconfig`.
- Custom kernel **6.6.100** built with `krynara-core/kernel/krynara-minimal.config`.
- BusyBox init (no systemd). `BR2_TARGET_GENERIC_INIT_SYSTEM=busybox`.
- Build output goes to `D:\krynara-build\buildroot\output` only. Heavy 9P writes
  are avoided by building inside WSL rootfs and copying final artifacts to D:.

## RootFS layout (standard FHS)

```
/            root, read-only after boot
/bin         core binaries (BusyBox + coreutils subset)
/etc         control room — config, users, inittab, fstab, hostname
/home/emmad  normal user home (created by post-build)
/lib         shared libraries
/proc        kernel process info (virtual)
/sys         kernel device info (virtual)
/dev         devices (udev-style static / tmpfs)
/tmp         scratch, 1777
/var/log     logs
/boot        kernel + initramfs (for live/ISO usage)
```

## initramfs = starter motor

Before the real root is mounted, the **initramfs** (a small cpio) provides the
tools needed to mount the root and pivot into it. It is the starter motor, not
the vehicle. Current milestone uses a single-root cpio setup (no separate initramfs
needed for QEMU); the design still documents the two-stage boot so later ext4
root (with `root=UUID=`) can use a real initramfs.

## BusyBox — 300 tools in 1 binary

- One `busybox` binary, many hardlinks/symlinks: `sh` (ash), `ls`, `cp`, `mv`,
  `rm`, `mkdir`, `cat`, `chmod`, `chown`, `grep`, `sed`, `awk`, `ps`, `top`,
  `kill`, `df`, `du`, `free`, `uname`, `dmesg`, `mount`, `umount`, `ping`, `ip`,
  `getty`, `login`, `syslogd`, `poweroff`, `reboot`.
- BusyBox full applet set enabled (`BR2_PACKAGE_BUSYBOX_SHOW_OTHERS=y`).

## Init — BusyBox init + /etc/inittab (no systemd v1)

- PID 1 is `/sbin/init` (BusyBox init). No systemd.
- `/etc/inittab` defines respawns: `::sysinit:/etc/init.d/rcS`, `tty1::respawn:/sbin/getty -L tty1 115200 linux`, `ttyS0::respawn:/sbin/getty -L ttyS0 115200 vt100`, `::ctrlaltdel:/sbin/reboot`, `::shutdown:/bin/umount -a -r`.
- `/etc/init.d/rcS` runs S## scripts from `/etc/init.d/` in numeric order.

## The /etc control room

`/etc` holds all configuration: `hostname`, `os-release`, `motd`, `fstab`,
`inittab`, `passwd`, `shadow`, `group`, `network/`, `init.d/`.

### /etc/fstab — disk map

```
# <device>       <mountpoint>  <type>  <options>              <dump> <pass>
/dev/vda1        /             ext4    rw,noatime             0      1
/dev/vda1        /tmp          tmpfs   rw,nosuid,nodev,noauto 0      0
```

For QEMU single-root (cpio) boot, fstab is the map for when ext4 root is used later.

## Hostname + users

- Hostname: `krynara` (`/etc/hostname`, `BR2_TARGET_GENERIC_HOSTNAME`).
- Users:
  - `root` — UID 0, the only privileged account. Password **locked** (no login).
  - `emmad` — normal user, UID 1000, home `/home/emmad`, created by post-build.
  - UID 0 vs UID 1000 is the privilege boundary; normal users do not get root.

### /etc/passwd + /etc/shadow hash logic

- `/etc/passwd` — account records (name:passwd:uid:gid:gecos:home:shell).
- `/etc/shadow` — password hashes, mode 0600, root-only.
- Hash: `mkpasswd -m sha-512` (or `openssl passwd -6`) produces a `sha512crypt`
  `$6$...` hash; stored in `/etc/shadow` second field. Never plaintext.
- Root password is locked (`!` prefix in shadow) so console root login is disabled.
  Normal login via `emmad` with a known password set at first build/first boot.

## Login → shell flow

`getty` on a tty waits for input → shows `krynara login:` → `login` prompts
username/password (checks `/etc/passwd`+`/etc/shadow`) → sets up environment →
runs the user's shell (`/bin/sh` = ash from BusyBox) → shell prompt.

## Shell — ash vs bash

- Default shell is **ash** (BusyBox `sh`) — small, POSIX, in the single BusyBox
  binary. No bash installed to keep the body minimal.
- Scripts shebang: `#!/bin/sh` (ash). Portable POSIX only.

## Core utilities

BusyBox applets + `e2fsprogs` + `util-linux` + `iproute2` as the userland core.

## Filesystem tools

- `mount`, `umount` (BusyBox)
- `mkfs.ext4`, `fsck.ext4`, `e2fsck` (e2fsprogs)
- `blkid`, `lsblk` (util-linux)
- `fdisk`, `parted` (util-linux / parted)

## Privilege — doas preferred over sudo

- Minimal body: `doas` preferred (tiny, simple). If unavailable, fall back to
  `sudo`. Documented per build.

## Logs

- `dmesg` — kernel ring buffer (kernel logs).
- `syslogd` — userspace logs to `/var/log/messages` (BusyBox syslogd).

## Full boot chain

```
GRUB (door opener)
  -> kernel 6.6.100 (brain+nerves)
  -> initramfs (starter motor, optional)
  -> mount rootfs (ext4/cpio)
  -> /sbin/init = BusyBox init (heart, PID 1)
  -> /etc/init.d/rcS services (S##)
  -> getty -> login -> shell (ash) [mouth]
  -> shell/desktop later (clothes+tools)
```

## What is deliberately NOT here (yet)

- Desktop / Wayland / X11 — out of scope, not started.
- systemd — not used; BusyBox init + inittab only.
- sshd may be enabled for remote access but is not required for the console login.
