#!/bin/sh
# Krynara post-build hook. Idempotent — safe to run repeatedly (rebuilds are normal).
# Resolves the target root robustly (cwd may or may not be the target root).
set -e

if [ -f ./etc/passwd ]; then
    BASE=.
else
    BASE=/root/buildroot-2024.02.9/output/target
fi

echo "KRYNARA post-build: finalizing rootfs (BASE=$BASE)"

PASSWD=$BASE/etc/passwd
GROUP=$BASE/etc/group
SHADOW=$BASE/etc/shadow
HOME=$BASE/home/emmad

[ -f "$PASSWD" ] || touch "$PASSWD"
[ -f "$GROUP" ] || touch "$GROUP"
[ -f "$SHADOW" ] || touch "$SHADOW"

# Group krynara (GID 1000) if missing
grep -q '^krynara:' "$GROUP" || echo 'krynara:x:1000:' >> "$GROUP"

# Normal user emmad (UID/GID 1000) if missing
if ! grep -q '^emmad:' "$PASSWD"; then
    echo 'emmad:x:1000:1000::/home/emmad:/bin/sh' >> "$PASSWD"
    grep -q '^emmad:' "$SHADOW" || echo 'emmad:!:0:0:99999:7:::' >> "$SHADOW"
fi

# Set emmad password (sha512crypt for "krynara") so normal login works
if grep -q '^emmad:' "$SHADOW"; then
    sed -i 's|^emmad:[^:]*:|emmad:$6$Q4g34nHKHTQ3JgD0$lVIdXmsZBG5xJgPC/FlhoDBEKPT/HG9LM9exeJVsR.uZ3HrcXkp.pITF9lw1wWchlr/KgMOk0FTVanNKkKsir.:|' "$SHADOW"
fi

# Root password locked (no password login as root)
if grep -q '^root:' "$SHADOW"; then
    sed -i 's/^root:[^:]*:/root:*:/' "$SHADOW"
else
    echo 'root:*:0:0:99999:7:::' >> "$SHADOW"
fi

# Home directory + ownership
mkdir -p "$HOME"
chown 1000:1000 "$HOME" 2>/dev/null || true

# Permissions: tmp 1777, log writable
mkdir -p "$BASE/tmp" "$BASE/var/log"
chmod 1777 "$BASE/tmp" 2>/dev/null || true
chmod 755 "$BASE/var/log" 2>/dev/null || true

# Remove unneeded build cruft / caches to keep body small
rm -rf "$BASE/tmp/"* "$BASE/var/tmp/"* 2>/dev/null || true
rm -f "$BASE/root/.bash_history" "$BASE/home/*/.bash_history" 2>/dev/null || true

echo "KRYNARA post-build: done (emmad uid=1000, root locked)"