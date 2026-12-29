// what do real blows give? print wound numbers for a few slashes on the chorister and look at them as they are now
const f=await stage('chorister');stepFrame(60);
const c=f.core();say('core',c,'pos',f.pos,'r',f.r);
slash(f,vadd(c,[-.35,.25,-.6]),vadd(c,[.35,.0,-.6]),{heavy:true,n:3});stepFrame(30);
for(const w of wounds())say(winfo(w));
const w=wounds()[0];STUDIO=0;view(w,.7,20,90);await shot('a');STUDIO=1;view(w,.7,20,90);await shot('b');view(w,.35,45,90);await shot('c');
