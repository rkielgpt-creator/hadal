#!/bin/bash
# tools/queue.sh   who is running a heavy job, who waits, and how long
{ exec 3<>/dev/tcp/127.0.0.1/4791; } 2>/dev/null || { echo "nobody in the queue"; exit; }; echo '{"show":1}' >&3; cat <&3
