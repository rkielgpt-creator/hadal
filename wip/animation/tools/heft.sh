# heft.sh out ENV...: one film of him with the anchor on its way
O_=$1; shift; for v in "$@"; do export "$v"; done
cd /home/user/hadal; timeout 280 node tools/film.mjs /tmp/film/heft.mjs --only he --studio ${ST:-1} --root ${R:-/home/user/hadal} --out /tmp/film/x/$O_ 2>&1 | grep -i err; ls /tmp/film/x/$O_
