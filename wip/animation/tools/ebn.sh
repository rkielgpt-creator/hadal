# ebn.sh name ENV... : strips of the new Saint Ebb from the working tree
NAME_=$1; shift; rm -rf /tmp/film/x/$NAME_; mkdir -p /tmp/film/x/$NAME_
for v in "$@"; do export "$v"; done
timeout 290 node /home/user/hadal/tools/film.mjs /tmp/film/ebn.mjs --studio ${ST:-1} --root ${R:-/home/user/hadal} --out /tmp/film/x/$NAME_ 2>&1 | grep -i "err"
python3 - $NAME_ <<'P'
import sys,glob
from PIL import Image
n=sys.argv[1]; I=[Image.open(q) for q in sorted(glob.glob(f'/tmp/film/x/{n}/*.jpg'))]; O=Image.new('RGB',(max(i.width for i in I),sum(i.height for i in I))); y=0
for i in I: O.paste(i,(0,y)); y+=i.height
O.save(f'/tmp/film/x/{n}.jpg',quality=88); print(O.size)
P
