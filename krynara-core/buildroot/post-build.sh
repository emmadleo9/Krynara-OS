#!/bin/sh
# Krynara post-build hook. Runs as root inside the assembled rootfs.
# Idempotent — safe to run repeatedly (rebuilds are normal).
set -e

echo "KRYNARA post-build: finalizing rootfs"

# Helper: run a command if present, else fall back to busybox applet
have() { command -v "$1" >/dev/null 2>&1; }
bb()   { if have busybox; then busybox "$1" "$@"; else return 127; fi; }

# Normal user emmad, UID/GID 1000 (only if not already present)
if ! grep -q '^emmad:' /etc/passwd 2>/dev/null; then
    if have useradd; then
        useradd -u 1000 -g 1000 -m -d /home/emmad -s /bin/sh emmad 2>/dev/null \
          || bb useradd -u 1000 -g 1000 -m -d /home/emmad -s /bin/sh emmad 2>/dev/null \
          || true
    elif have bb; then
        bb useradd -u 1000 -g 1000 -m -d /home/emmad -s /bin/sh emmad 2>/dev/null || true
    else
        # last resort: direct passwd/group entries (no home creation)
        grep -q '^krynara:' /etc/group || echo 'krynara:x:1000:' >> /etc/group
        grep -q '^emmad:' /etc/passwd || echo 'emmad:x:1000:1000::/home/emmad:/bin/sh' >> /etc/passwd
        mkdir -p /home/emmad
    fi
fi

# Ensure group exists (busybox useradd may not create it)
if ! grep -q '^krynara:' /etc/group 2>/dev/null; then
    if have groupadd; then groupadd -g 1000 krynara 2>/dev/null || true
    elif have bb; then bb groupadd -g 1000 krynara 2>/dev/null || true
    else echo 'krynara:x:1000:' >> /etc/group 2>/dev/null || true; fi
fi

# Root password locked (no password login as root)
if [ -f /etc/shadow ]; then
    sed -i 's/^root:[^:]*:/root:\*:/' /etc/shadow 2>/dev/null || true
fi

# Home ownership
if [ -d /home/emmad ]; then
    if have chown; then chown -R 1000:1000 /home/emmad 2>/dev/null || true
    elif have bb; then bb chown -R 1000:1000 /home/emmad 2>/dev/null || true; fi
fi

# Permissions: tmp 1777, log writable
mkdir -p /var/log /tmp
chmod 1777 /tmp 2>/dev/null || true
chmod 755 /var/log 2>/dev/null || true

# Remove unneeded build cruft / caches to keep body small
rm -rf /tmp/* /var/tmp/* 2>/dev/null || true
rm -f /root/.bash_history /home/*/.bash_history 2>/dev/null || true

echo "KRYNARA post-build: done"
