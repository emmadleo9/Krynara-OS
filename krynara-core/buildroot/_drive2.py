#!/usr/bin/env python3
"""Drive Krynara over TCP serial: log in as emmad, run required commands,
log each step immediately to a file. Shorter waits, robust to slow boot."""
import socket, sys, time, os

HOST, PORT = "127.0.0.1", 4444
LOG = r"D:\krynara-build\logs\m3-interactive.log"
open(LOG, "w").close()

def log(s):
    with open(LOG, "a", encoding="utf-8", errors="replace") as f:
        f.write(s + "\n")

s = None
for _ in range(60):
    try:
        s = socket.create_connection((HOST, PORT), timeout=3)
        break
    except OSError:
        time.sleep(0.5)
if s is None:
    log("ERROR: no serial socket"); sys.exit(1)
s.settimeout(0.4)

def read_for(sec):
    end = time.time() + sec; buf = ""
    while time.time() < end:
        try:
            d = s.recv(4096)
            if not d: break
            buf += d.decode("utf-8", "replace")
        except socket.timeout:
            pass
    return buf

def send(line):
    s.sendall((line + "\n").encode())

def run(cmd, wait=6, tail=1000):
    send(cmd)
    time.sleep(wait)
    out = read_for(3)
    log("=== CMD: %s ===" % cmd)
    log(out[-tail:])

# wait for login
time.sleep(40)
read_for(3)
send("emmad"); time.sleep(7); read_for(3)
send("krynara"); time.sleep(6); read_for(4)
log("=== LOGGED IN ===")

run("id", 5)
run("hostname", 4)
run("cat /etc/os-release", 5)
run("uname -a", 5)
run("ls /", 6, 1400)
run("free -m", 6)
run("ps", 8, 1600)
run("whoami", 4)
log("=== DONE ===")
s.close()