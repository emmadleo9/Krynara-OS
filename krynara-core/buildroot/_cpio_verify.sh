#!/bin/bash
# Verify rootfs.cpio.gz contents with python (no cpio tool needed)
python3 - <<'PY' > /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_cpio_verify.out 2>&1
import gzip, sys
path="/root/buildroot-2024.02.9/output/images/rootfs.cpio.gz"
data=gzip.open(path,"rb").read()
# parse newc cpio
i=0
found={}
while i < len(data):
    if data[i:i+6] not in (b"070701", b"070702"):
        # maybe not at header boundary; skip
        i+=1
        continue
    try:
        ino,mode,uid,gid,nlink,mtime,filesize,devmaj,devmin,rdevmaj,rdevmin,namesize,check = [int(data[i+6+j*8:i+14+j*8],16) for j in range(13)]
    except Exception:
        i+=6; continue
    name_end=i+110
    name=data[name_end:name_end+namesize-1].decode('utf-8','replace')
    data_start=(name_end+namesize+3)&~3
    if name=="TRAILER!!!":
        break
    if name in ("etc/hostname","etc/passwd","etc/group","etc/shadow","etc/os-release","home/emmad","etc/inittab","etc/fstab") or name.startswith("home/emmad/"):
        found[name]=data[data_start:data_start+filesize]
    i=data_start+filesize
    i=(i+3)&~3
print("=== entries found ===")
for k in sorted(found):
    print("###",k)
    if k in ("etc/hostname","etc/passwd","etc/group","etc/os-release","etc/inittab","etc/fstab"):
        print(found[k].decode('utf-8','replace')[:400])
    else:
        print("(dir/file present)")
print("=== emmad in passwd:", b'emmad:' in found.get('etc/passwd',b''))
print("=== root locked:", b'root:*:' in found.get('etc/shadow',b'') or b'root:!' in found.get('etc/shadow',b''))
PY
echo "---DONE---" >> /mnt/d/klynara-move-work/Krynara-OS/krynara-core/buildroot/_cpio_verify.out
