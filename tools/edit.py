# usage: python3 tools/edit.py spec.txt   blocks:  @@ file \n<<<<\nold\n====\nnew\n>>>>
import sys,re
t=open(sys.argv[1]).read(); f=None; buf={}
for m in re.finditer(r'^@@ (\S+)\n|<<<<\n(.*?)\n====\n(.*?)\n?>>>>\n',t,re.S|re.M):
    if m.group(1): f=m.group(1); buf.setdefault(f,open(f).read()); continue
    a,b=m.group(2),m.group(3)
    n=buf[f].count(a)
    if n<1: print('NOT FOUND in',f,':',a[:120]); sys.exit(1)
    if n>1: print('note',n,'matches (all replaced):',a[:70])
    buf[f]=buf[f].replace(a,b)
for k,v in buf.items(): open(k,'w').write(v)
print('ok')
