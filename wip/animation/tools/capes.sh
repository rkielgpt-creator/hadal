# capes.sh out "ENV..." "ENV..." ...: one strip for each set, run two at a time, stacked. SHOTS=file.mjs SHOT=name
O_=$1; shift; cd /home/user/hadal; K_=$#; i=0
rm -rf /tmp/film/x/${O_}_*; for v in "$@"; do i=$((i+1)); echo "$i|$v"; done > /tmp/w/capes_$O_.txt
xargs -P 2 -d '\n' -a /tmp/w/capes_$O_.txt -I{} bash -c 'l="{}"; n=${l%%|*}; e=${l#*|}; eval "env FILE='${SHOTS:-/tmp/film/cape.mjs}' $e bash /tmp/w/hg.sh '$O_'_$n '${SHOT:-cape}'" 2>&1 | grep -i err'
python3 - $O_ $K_ ${SHOT:-cape} <<'P'
import sys
from PIL import Image
n,k,s=sys.argv[1],int(sys.argv[2]),sys.argv[3]; I=[Image.open(f'/tmp/film/x/{n}_{j}/{s}.jpg') for j in range(1,k+1)]
O=Image.new('RGB',(max(i.width for i in I),sum(i.height for i in I))); y=0
for a in I: O.paste(a,(0,y)); y+=a.height
O.save(f'/tmp/film/x/{n}.jpg',quality=88); print(O.size)
P
