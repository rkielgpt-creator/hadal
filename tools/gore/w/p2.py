def ed(P,L):
    s=open(P).read()
    for a,b in L:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(P,'w').write(s)
ed('src/core/shaders.js',[("float g=1.-smoothstep(0.,.10,e);alb=mix(alb,vec3(.1),g);","float g=1.-smoothstep(0.,.10,e);vec3 dc=uDis.z<.5?vec3(.12,.5,.55):uDis.z<1.5?vec3(1.5,.36,.045):vec3(.85,.60,.28);if(uDis.z>.5&&uDis.z<1.5)alb*=.05+.95*smoothstep(.04,.36,e);alb=mix(alb,vec3(.1),g);"),("alb+=g*vec3(.12,.5,.55)*uDis.y;","alb+=g*dc*uDis.y;")])
ed('src/core/spill.js',[("vM=mn*.72;","vM=mn;"),("up=sqrt(1.-d);cov=smoothstep(1.,.80,d);","up=sqrt(1.-d);cov=clamp((1.-sqrt(d))*r*1.25/vM,0.,1.); // one pixel of soft edge, however fine the thread"),
 ("    for (let k = 0; k < 3; k++) d[i + 8 + k] = Math.sqrt(sat(c2 ? lerp(c[k], c2[k], m) : c[k]));","    const lit = kind === 1 && s && s.op < 0.6 ? 1.6 : 1; // a thin pool still has to be seen on black stone\n    for (let k = 0; k < 3; k++) d[i + 8 + k] = Math.sqrt(sat(lit * (c2 ? lerp(c[k], c2[k], m) : c[k])));")])
ed('src/core/wounds.js',[("    Wounds.update(dt);\n    Spill.step(dt);","    Wounds.update(dt);\n    Passing.step(dt);\n    Spill.step(dt);")])
