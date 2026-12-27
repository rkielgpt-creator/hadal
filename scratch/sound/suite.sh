cd /home/user/hadal; mkdir -p /tmp/w/t
run(){ n=$1; shift; s=$(date +%s); "$@" > /tmp/w/t/$n.log 2>&1; c=$?; echo "$n $c $(( $(date +%s)-s ))s $(grep -m1 -iE 'error|ERR|fail' /tmp/w/t/$n.log | cut -c1-200)"; }
export -f run
for t in ${@:-wounds passing sisters traits foundry crossings journey journey_shoal whirl dares toll}; do echo $t; done | xargs -P4 -I{} bash -c 'run {} timeout 300 node tools/dry.mjs tests/{}.js --seed 112'
