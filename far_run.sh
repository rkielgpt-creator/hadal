#!/bin/bash
# runs on the remote machine: puts the folder together as it is at home, runs the command, sends back what is new. See tools/far.py
W=$PWD; . ./far_meta.sh; T0=$(date +%s)
if [ "$(uname)" = Linux ]; then
sudo mkdir -p /home/claude/v9 /opt/npm-tools; sudo chown -R "$(id -u)" /home/claude /opt/npm-tools; mkdir -p shots /tmp/slots
ln -sfn "$W" "/home/claude/v9/$SEAT"; ln -sfn "$W/far_vendor/node_modules" /opt/npm-tools/node_modules; ln -sfn "$W/far_vendor/node_modules" "$W/node_modules"; [ -d far_tmp ] && cp -r far_tmp/. /tmp/; export CHROME=/usr/bin/google-chrome
[ -f src/manifest.json ] || python3 tools/manifest.py > /dev/null 2>&1
if [ -n "$PY" ]; then (pip install -q --break-system-packages --only-binary :all: numpy opencv-python-headless > /tmp/far_pip.log 2>&1) & fi
if [ -n "$APT" ]; then sudo apt-get -qq update > /tmp/far_apt.log 2>&1; sudo DEBIAN_FRONTEND=noninteractive apt-get -qq install -y --no-install-recommends $APT >> /tmp/far_apt.log 2>&1; fi
wait; export DIRECTOR=1 FAR=1 IN_SLOT=1 COLD=1; cd "/home/claude/v9/$SEAT"; touch /tmp/far_mark; sleep .02; T1=$(date +%s)
timeout "${LIMIT:-10}m" bash far_cmd.sh > /tmp/far_log 2>&1; C=$?; T2=$(date +%s); cd "$W"
else # Mac or Windows: just the folder
mkdir -p shots /tmp; [ -d far_tmp ] && cp -r far_tmp/. /tmp/; export FAR=1; [ "$(uname)" = Darwin ] && [ -n "$APT" ] && brew install -q $APT > /tmp/far_apt.log 2>&1
touch /tmp/far_mark; sleep 1; T1=$(date +%s); bash far_cmd.sh > /tmp/far_log 2>&1; C=$?; T2=$(date +%s); fi
O=/tmp/far_out; mkdir -p $O/files; find -L shots build dist $GET -type f -newer /tmp/far_mark -not -path '*/obj/*' -size -60M 2>/dev/null | while read -r f; do file -b --mime-type "$f" | grep -qE 'x-(pie-)?executable|x-sharedlib|x-object' && continue; mkdir -p "$O/files/$(dirname "$f")"; cp "$f" "$O/files/$f"; done
for f in $TMPS; do [ -e "$f" ] && [ "$f" -nt /tmp/far_mark ] && mkdir -p "$O/files/tmp" && cp "$f" "$O/files/tmp/"; done
head -c 2000000 /tmp/far_log > $O/log; echo "$C" > $O/code; echo "$ID" > $O/id; echo "ready after $((T1-T0)) s, ran $((T2-T1)) s" > $O/time
cd $O && git init -q . && git config user.name far && git config user.email far@users.noreply.github.com && git config core.compression 1 && git config core.bigFileThreshold 512k && git add -A -f . && git commit -qm "$ID" && for i in 1 2 3; do git push -qf "https://x-access-token:$TOKEN@github.com/$GITHUB_REPOSITORY" HEAD:refs/heads/farout/${SLOT#far/} && break; sleep 2; done
