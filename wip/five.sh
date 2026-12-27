# five.sh out names… : each in the studio with its views, below each other
out=$1; shift; F=()
for k in "$@"; do case $k in
 kel_rootwall) V='[[20,12,1],[190,10,1],[20,8,0.45,[-1.2,1.2,0.3]]]';;
 kel_ladder) V='[[30,3,0.08,[0,2.2,0]],[90,2,0.28,[0,7,0]],[30,2,1]]';;
 kel_curtain) V='[[8,3,0.2,[0,4.4,0]],[80,3,0.2,[0,4.4,0]],[20,2,1]]';;
 kel_canopy) V='[[20,-60,1],[20,-15,0.7],[200,-30,0.6]]';;
 kel_spire) V='[[20,3,1],[110,3,1],[20,4,0.25,[0,5,0]]]';;
 kel_palm|kel_fern|kel_turf) V='[[30,10,1],[150,10,1],[30,35,0.7]]';;
 *) V='[[30,8,1],[150,8,1],[30,20,0.6]]';; esac
 /tmp/w/look.sh $k /tmp/w/kt_$k.jpg ${SZ:-660x660} 3 "$V" /tmp/w/x_forest.mjs > /dev/null; grep "$k:" /tmp/w/look_$k.log || tail -5 /tmp/w/look_$k.log; F+=(/tmp/w/kt_$k.jpg); done
python3 /tmp/w/gridv.py $out 1980 1 "${F[@]}"
