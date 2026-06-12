import re
import subprocess

ports = [8787, 8788]
out = subprocess.check_output(["netstat", "-ano"], text=True, errors="ignore")
pids = set()
for line in out.splitlines():
    if "LISTENING" not in line:
        continue
    if not any(f":{port}" in line for port in ports):
        continue
    parts = line.split()
    if parts:
        pids.add(parts[-1])
for pid in pids:
    subprocess.run(["taskkill", "/F", "/PID", pid], check=False)
    print(f"Killed PID {pid}")
