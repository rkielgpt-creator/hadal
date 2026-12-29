#!/usr/bin/env python3
# cloth.c -> the line in src/core/loom.js that begins with "const LOOM = '". Needs clang and wasm-ld (18 or later); nobody has to run it who does not change cloth.c.
import base64,os,re,subprocess,tempfile
H=os.path.dirname(os.path.abspath(__file__));J=os.path.join(H,'../../src/core/loom.js')
with tempfile.TemporaryDirectory() as d:
    o=d+'/cloth.wasm'
    subprocess.check_call(['clang','--target=wasm32','-msimd128','-Os','-nostdlib','-ffp-contract=off','-fno-builtin','-Wl,--no-entry','-Wl,--strip-all','-Wl,--export=__heap_base',
        '-Wl,-z,stack-size=8192','-Wl,--initial-memory=1048576','-Wl,--max-memory=1048576','-o',o,H+'/cloth.c'])
    b=open(o,'rb').read()
s=open(J).read();n=re.sub(r"^const LOOM = '.*?';","const LOOM = '"+base64.b64encode(b).decode()+"';",s,count=1,flags=re.M)
open(J,'w').write(n);print(len(b),'bytes')
