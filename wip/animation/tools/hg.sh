# hg.sh out shotname ENV...: the hero through the game's own camera (/tmp/film/hg.mjs), ST=1 for the studio
OUT_=$1; SHOT_=$2; shift 2; for v in "$@"; do export "$v"; done
rm -rf /tmp/film/x/$OUT_; mkdir -p /tmp/film/x/$OUT_; cd /home/user/hadal
timeout 290 node tools/film.mjs ${FILE:-/tmp/film/hg.mjs} --only $SHOT_ --studio ${ST:-0} --root ${R:-/home/user/hadal} --out /tmp/film/x/$OUT_ 2>&1 | grep -i err
ls /tmp/film/x/$OUT_
