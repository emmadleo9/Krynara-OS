#!/bin/sh
# Krynara post-build hook. Runs as root inside the assembled rootfs.
# Idempotent — safe to run repeatedly (rebuilds are normal).
set -e

echo "KRYNARA post-build: finalizing rootfs"

# Normal user emmad, UID/GID 1000 (only if not already present)
if ! grep -q '^emmad:' /etc/passwd 2>/dev/null; then
    /usr/sbin/useradd -u 1000 -g 1000 -m -d /home/emmad -s /bin/sh emmad 2>/dev/null \
        || /sbin/useradd -u 1000 -g 1000 -m -d /home/emmad -s /bin/sh emmad 2>/dev/null \
        || true
fi

# Ensure group exists (busybox useradd may create it)
if ! grep -q '^krynara:' /etc/group 2>/dev/null; then
    /usr/sbin/groupadd -g 1000 krynara 2>/dev/null || true
fi

# Root password locked (no password login as root); emmad password set separately
if [ -f /etc/shadow ]; then
    sed -i 's/^root:[^:]*:/root:\*/:/' /etc/shadow 2>/dev/null || true
fi

# Home ownership
if [ -d /home/emmad ]; then
    chown -R 1000:1000 /home/emmad 2>/dev/null || true
fi

# Permissions: tmp 1777, log writable
mkdir -p /var/log /tmp
chmod 1777 /tmp 2>/dev/null || true
chmod 755 /var/log 2>/dev/null || true

# Remove unneeded build cruft / caches to keep body small
rm -rf /tmp/* /var/tmp/* 2>/dev/null || true
rm -f /root/.bash_history /home/*/.bash_history 2>/dev/null || true

echo "KRYNARA post-build: done"
