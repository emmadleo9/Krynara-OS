#!/bin/bash
ps aux | grep -E 'make|cc1|gcc' | grep -v grep | head -5
echo "---"
ls -la /root/build.log 2>/dev/null
tail -n 3 /root/build.log 2>/dev/null
echo "---DONE---"
