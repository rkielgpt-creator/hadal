#!/bin/bash
# wav -> mp3 (music stereo, effects mono)
cd "$(dirname "$(readlink -f "$0")")/../build/snd" && rm -f *.mp3
enc(){ n=${1%.wav}; case $n in explore|hermit|boss|boss2|end|amb) q="-b:a 80k -joint_stereo 1";; *) q="-q:a 6";; esac; ffmpeg -v error -y -i $1 -map_metadata -1 -id3v2_version 0 -write_xing 1 -codec:a libmp3lame $q $n.mp3; }
export -f enc; ls *.wav | xargs -P2 -I{} bash -c 'enc {}'
du -cb explore.mp3 hermit.mp3 boss.mp3 boss2.mp3 end.mp3 amb.mp3 | tail -7; ls *.mp3 | grep -vE "^(explore|hermit|boss|boss2|end|amb).mp3" | xargs du -cb | tail -1
