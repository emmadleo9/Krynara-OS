#!/bin/bash
sed -n '4950,4960p' /root/buildroot-2024.02.9/.config > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_cfg9.out
echo "---DONE---" >> /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_cfg9.out
