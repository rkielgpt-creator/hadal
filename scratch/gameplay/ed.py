import sys
def sub(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        n = s.count(a)
        if n != 1: sys.exit(f'{p}: {n} times: {a[:90]!r}')
        s = s.replace(a, b)
    open(p, 'w').write(s)
