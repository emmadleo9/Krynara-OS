# Krynara-OS Buildroot (Step 3) — Krynara body

Buildroot **2024.02.9** (LTS), `qemu_x86_64_defconfig` base, custom kernel
**6.6.100** (`kernel/krynara-minimal.config`), BusyBox init (no systemd).
Produces `rootfs.cpio.gz` and `rootfs.ext4` targeting 2 GB RAM / 16 GB storage.

## Layout

```
buildroot/
  krynara_defconfig            # pinned Buildroot config (generated from live .config)
  post-build.sh                # BR2_ROOTFS_POST_BUILD_SCRIPT (idempotent)
  rootfs_overlay/
    etc/hostname               # krynara
    etc/os-release             # NAME="Krynara OS"
    etc/motd
    etc/fstab                  # disk map
    etc/inittab                # BusyBox init tabs (no systemd)
    etc/network/network.conf   # udhcpc on eth0
    etc/init.d/S99krynara      # first-boot check + firewall + DHCP
    home/                      # placeholder for /home
  _build.sh                    # build runner (WSL)
```

`rootfs_overlay` is wired via `BR2_ROOTFS_OVERLAY`; `post-build.sh` via
`BR2_ROOTFS_POST_BUILD_SCRIPT`.

## Rebuild (WSL)

```bash
# 1. Ensure Buildroot 2024.02.9 is at /root/buildroot-2024.02.9 (LTS pinned).
# 2. Sync overlay + post-build into the buildroot working tree (idempotent):
mkdir -p /root/krynara-buildroot/rootfs_overlay
cp -r krynara-core/buildroot/rootfs_overlay/. /root/krynara-buildroot/rootfs_overlay/
cp krynara-core/buildroot/post-build.sh /root/krynara-buildroot/post-build.sh

# 3. Point Buildroot at them (once, if not already):
#    BR2_ROOTFS_OVERLAY="/root/krynara-buildroot/rootfs_overlay"
#    BR2_ROOTFS_POST_BUILD_SCRIPT="/root/krynara-buildroot/post-build.sh"
#    BR2_TARGET_ROOTFS_CPIO_GZIP=y
#    BR2_TARGET_ROOTFS_EXT4=y   (BR2_TARGET_ROOTFS_EXT4_SIZE="64M")

# 4. Build (incremental if already built; -j4 = nproc):
cd /root/buildroot-2024.02.9
make -j4

# 5. Artifacts:
#    output/images/rootfs.cpio.gz
#    output/images/rootfs.ext4
#    output/images/bzImage  (custom 6.6.100 kernel)
```

Copy final artifacts to D: (build on D: only; build in WSL root, copy back):

```bash
cp /root/buildroot-2024.02.9/output/images/rootfs.cpio.gz /mnt/d/krynara-build/buildroot/output/images/
cp /root/buildroot-2024.02.9/output/images/rootfs.ext4   /mnt/d/krynara-build/buildroot/output/images/
cp /root/buildroot-2024.02.9/output/images/bzImage       /mnt/d/krynara-build/buildroot/output/images/
```

> If D: 9P many-file writes hang, keep building in WSL root and copy only the
> final three artifacts to D:. Use background process + polling, no long sleeps.

## Post-build behavior (idempotent)

- Creates `emmad` (UID/GID 1000) and `/home/emmad`, ownership 1000:1000.
- Locks root password in `/etc/shadow` (`root:*`).
- Ensures `/var/log` and `/tmp` (`/tmp` mode 1777).
- Cleans `/tmp/*`, `/var/tmp/*`, shell histories.

## Design reference

Architecture and rationale: `krynara-core/docs/ROOTFS-BODY.md`.
