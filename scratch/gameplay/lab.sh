#!/bin/bash
# lab.sh script args… : run a script in the browser that stays up
curl -s -m 290 localhost:9333/run -d "$*"
