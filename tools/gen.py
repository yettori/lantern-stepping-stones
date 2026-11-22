import random,sys,time,json
from solver import solve
def make(R,C,counts,dens):
    g=[['.']*C for _ in range(R)]
    for r in range(R):
        for c in range(C):
            if random.random()<dens: g[r][c]='#'
    sc=random.randrange(C); ec=random.randrange(C)
    g[0][sc]='S'; g[R-1][ec]='E'
    cells=[(r,c) for r in range(R) for c in range(C) if g[r][c]=='#']
    random.shuffle(cells)
    i=0
    for ch,n in counts:
        for _ in range(n):
            if i>=len(cells): return None
            r,c=cells[i]; i+=1; g[r][c]=ch
    return [''.join(x) for x in g]
def check(g,sp):
    s=solve(g,limit=sp['maxsol']+1)
    if not s or len(s)>sp['maxsol']: return None
    lens=[len(p) for p,_ in s]
    if min(lens)<sp['minlen']: return None
    for need in sp.get('need',[]):
        if not all(need in fl for _,fl in s): return None
    return len(s),min(lens)
SPECS={
 6:dict(R=(4,5),C=(4,5),counts=[('m',2),('o',2)],maxsol=3,minlen=12),
 7:dict(R=(5,5),C=(4,5),counts=[('m',2),('P',1),('o',2)],maxsol=2,minlen=14),
 8:dict(R=(4,4),C=(4,5),counts=[('i',1),('o',1)],maxsol=3,minlen=7,need=['slide']),
 9:dict(R=(4,5),C=(4,5),counts=[('i',2),('o',2)],maxsol=3,minlen=9,need=['slide']),
 10:dict(R=(5,5),C=(4,5),counts=[('i',2),('m',1),('o',2)],maxsol=2,minlen=11,need=['slide']),
 11:dict(R=(5,5),C=(5,5),counts=[('i',3),('m',1),('o',3)],maxsol=2,minlen=13,need=['slide']),
 12:dict(R=(4,4),C=(4,4),counts=[('f',1),('o',2)],maxsol=3,minlen=8,need=['usedrevive']),
 13:dict(R=(4,5),C=(4,5),counts=[('f',1),('o',3)],maxsol=3,minlen=10,need=['usedrevive']),
 14:dict(R=(5,5),C=(4,5),counts=[('f',2),('o',3)],maxsol=2,minlen=12,need=['usedrevive']),
 15:dict(R=(5,5),C=(4,5),counts=[('f',1),('m',1),('o',3)],maxsol=2,minlen=13,need=['usedrevive']),
 16:dict(R=(5,5),C=(5,5),counts=[('f',2),('m',1),('o',3)],maxsol=2,minlen=14,need=['usedrevive']),
 17:dict(R=(5,5),C=(4,5),counts=[('i',1),('f',1),('o',3)],maxsol=2,minlen=12,need=['slide','usedrevive']),
 18:dict(R=(5,5),C=(5,5),counts=[('i',2),('f',1),('m',1),('o',3)],maxsol=2,minlen=13,need=['slide','usedrevive']),
 19:dict(R=(5,5),C=(5,5),counts=[('i',2),('f',1),('m',2),('o',3)],maxsol=2,minlen=15,need=['slide','usedrevive']),
 20:dict(R=(5,6),C=(5,5),counts=[('i',2),('f',2),('m',1),('P',1),('o',3)],maxsol=1,minlen=17,need=['slide','usedrevive']),
}
lv=int(sys.argv[1]); sp=SPECS[lv]; random.seed(lv*1000+int(sys.argv[2]))
t=time.time(); best=None
while time.time()-t<float(sys.argv[3]):
    R=random.randint(*sp['R']); C=random.randint(*sp['C'])
    g=make(R,C,sp['counts'],random.uniform(0.62,0.8))
    if not g: continue
    r=check(g,sp)
    if r and (best is None or r[1]>best[1][1]): best=(g,r)
    if best and best[1][1]>=sp['minlen']+2: break
print(json.dumps({'lv':lv,'g':best[0] if best else None,'info':best[1] if best else None}),flush=True)
