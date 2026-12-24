#!/bin/bash
# tools/g.sh out.png WxH "js" [flags]  -> runs game in manual mode at medium quality, js may use step(n,dt), draw(), snap()
cd "$(dirname "$(readlink -f "$0")")/.."; o=$1; s=$2; j=$3; shift 3
cat > /tmp/g_run_$$.js <<EOT
window.MANUAL=1;window.FORCE_Q=window.FORCE_Q||1;await App.boot();App.qmode=1;R.lodK=1;R.Q.px=PXL;App.resize(true);document.querySelector('#fade').style.transition='none';
const step=(n,dt=1/60)=>{for(let i=0;i<n;i++)G.update(dt);};const draw=()=>{R.render(G.focus||G.player.pos);gl.finish();};const snap=()=>{draw();return App.cv.toDataURL('image/jpeg',.9);};const fade0=()=>{document.querySelector('#fade').style.opacity=0;};const wait=ms=>new Promise(r=>setTimeout(r,ms));
$j
EOT
sed -i "s/PXL/${PX:-2e6}/" /tmp/g_run_$$.js
node tools/shot.mjs "dev.html?manual" $o $s /tmp/g_run_$$.js "$@" 2>&1 | grep -vE "agent-proxy|404|allowed|Allowed|Use the Read|accounts.google"
