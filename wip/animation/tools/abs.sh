# abs.sh name cols "specs" [ENV...] : stills of the Abbess from the working tree (or R=root)
N=$1; C=$2; S=$3; shift 3; rm -rf /tmp/film/x/$N; mkdir -p /tmp/film/x/$N
env SPECS="$S" "$@" timeout 170 node /home/user/hadal/tools/film.mjs /tmp/film/abb.mjs --studio 1 --root ${R:-/home/user/hadal} --out /tmp/film/x/$N 2>&1 | grep -i "err"
python3 /tmp/w/row.py /tmp/film/x/$N.jpg $C /tmp/film/x/$N/*.jpg
