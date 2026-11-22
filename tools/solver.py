# 게임 규칙과 똑같이 움직이는 풀이기
# 칸: S 시작, E 나루터, # 돌, m 이끼, i 얼음, f 반딧불, o 유등 돌, P 유등 이끼 돌, . 물
D=((0,1),(1,0),(0,-1),(-1,0))
def parse(g):
    t={}
    for r,row in enumerate(g):
        for c,ch in enumerate(row):
            if ch=='.':continue
            t[(r,c)]=ch
    return t
def solve(g, limit=50):
    T=parse(g)
    keys=sorted(T)
    idx={k:i for i,k in enumerate(keys)}
    S=[k for k in keys if T[k]=='S'][0]; E=[k for k in keys if T[k]=='E'][0]
    lan=frozenset(k for k in keys if T[k] in 'oP')
    def life0(k):
        ch=T[k]
        if ch=='E': return 99
        return 2 if ch in 'mP' else 1
    # kind: 원래 종류. 반딧불로 되살아난 돌은 회색 돌이 된다
    sols=[]; stats={'slide':0,'revive_used':0}
    def kind(k,kinds): return kinds[idx[k]]
    def can(k,lives,got):
        if k not in idx: return False
        if lives[idx[k]]<=0: return False
        if k==E and got!=lan: return False
        return True
    def dfs(cur,lives,kinds,got,path,flags):
        if len(sols)>=limit: return
        for d in D:
            n=(cur[0]+d[0],cur[1]+d[1])
            if not can(n,lives,got): continue
            L=list(lives); K=list(kinds); G=set(got); fl=set(flags)
            # 떠남
            if cur!=E: L[idx[cur]]-=1
            p=n
            while True:
                if p in lan: G.add(p)
                if K[idx[p]]=='r': fl.add('usedrevive')
                if p==E: break
                k=K[idx[p]]
                if k=='f':
                    for dd in D:
                        q=(p[0]+dd[0],p[1]+dd[1])
                        if q in idx and L[idx[q]]<=0 and q!=E:
                            L[idx[q]]=1; K[idx[q]]='r'; fl.add('revived')
                if k=='i':
                    q=(p[0]+d[0],p[1]+d[1])
                    if can(q,L,frozenset(G)):
                        fl.add('slide'); L[idx[p]]-=1; p=q; continue
                break
            np=path+[n]
            if p==E:
                sols.append((np,fl)); continue
            dfs(p,tuple(L),tuple(K),frozenset(G),np,fl)
    lives=tuple(life0(k) for k in keys)
    kinds=tuple(T[k] for k in keys)
    dfs(S,lives,kinds,frozenset(),[S],set())
    return sols
