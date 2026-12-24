# compiles and links the programs collected by glsl.mjs with the system's GLES driver
import ctypes as C, json, sys, re
E=C.CDLL('libEGL.so.1');G=C.CDLL('libGLESv2.so.2');P=C.c_void_p;I=C.c_int
E.eglGetDisplay.restype=P;E.eglGetDisplay.argtypes=[P];E.eglCreateContext.restype=P;E.eglCreateContext.argtypes=[P,P,P,P];E.eglInitialize.argtypes=[P,P,P];E.eglChooseConfig.argtypes=[P,P,P,I,P];E.eglMakeCurrent.argtypes=[P,P,P,P]
d=E.eglGetDisplay(None);assert E.eglInitialize(d,None,None),'no egl';E.eglBindAPI(0x30A0);cfg=P();n=I();E.eglChooseConfig(d,(I*3)(0x3040,0x40,0x3038),C.byref(cfg),1,C.byref(n));c=E.eglCreateContext(d,cfg if n.value else None,None,(I*3)(0x3098,3,0x3038));assert c,'no context';assert E.eglMakeCurrent(d,None,None,c)
def log(f,o):
    b=C.create_string_buffer(6000);f(o,6000,None,b);return b.value.decode(errors='replace').strip()
bad=0;L=json.load(open(sys.argv[1]))
for tier,v,f in L:
    p=G.glCreateProgram();err=[]
    for t,s in ((0x8B31,v),(0x8B30,f)):
        o=G.glCreateShader(t);b=s.encode();G.glShaderSource(o,1,(C.c_char_p*1)(b),None);G.glCompileShader(o);k=I();G.glGetShaderiv(o,0x8B81,C.byref(k))
        if not k.value:
            m=log(G.glGetShaderInfoLog,o);ln=re.search(r'0:(\d+)\((\d+)\)',m);w=''
            if ln:
                x=s.split('\n')[int(ln.group(1))-1];a=int(ln.group(2));w='   near: '+x[max(0,a-90):a+60]
            err.append(m[:700]+w)
        G.glAttachShader(p,o)
    if not err:
        G.glLinkProgram(p);k=I();G.glGetProgramiv(p,0x8B82,C.byref(k))
        if not k.value:err.append('link: '+log(G.glGetProgramInfoLog,p)[:700])
    if err:
        bad+=1;print(tier,[x for x in v.split('\n') if x.startswith('#define') and 'smoothstep' not in x]);print('\n'.join(err));print()
        if bad>5:break
print('all fine' if not bad else f'{bad} programs fail');sys.exit(1 if bad else 0)
