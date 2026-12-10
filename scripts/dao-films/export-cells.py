# Writes public/dao/film-cells-data.js: the sequence of births in the film's planar cells.
# The rule below is that of archive/dao-sol-2d/render2d.py in the research repository, copied line for line up to
# its list of states (the triangular tiling, the three seeds, numpy's generator seeded with 42006), and run.
# Nothing in the research repository is read or written by this script. Needs numpy (run here with 2.4.2).
#   python3 scripts/dao-films/export-cells.py   (from the repository root; writes film-cells-data.js beside it,
#   to be copied to public/dao/)
import math, base64, json, numpy as np
from collections import defaultdict
R=150; N=32; TH0=-math.pi/2; TAU=2*math.pi
verts=np.array([(R*math.cos(TH0+TAU*k/3),R*math.sin(TH0+TAU*k/3)) for k in range(3)])
rng=np.random.default_rng(42006)
vid={}; V=[]
for i in range(N+1):
  for j in range(N-i+1):
    vid[i,j]=len(V)
    V.append(((N-i-j)*verts[0]+i*verts[1]+j*verts[2])/N)
V=np.array(V)
faces=[]
for i in range(N):
  for j in range(N-i):
    a,b,c=[vid[p] for p in ((i,j),(i+1,j),(i,j+1))]
    faces.append((a,b,c))
    if i+j<N-1:faces.append((b,vid[i+1,j+1],c))
faces=np.array(faces)
M=len(faces)
centers=V[faces].mean(axis=1)
adj=[set() for _ in faces]
edge_map=defaultdict(list)
for f,face in enumerate(faces):
 for u,v in zip(face,np.roll(face,1)):edge_map[tuple(sorted((u,v)))].append(f)
for linked in edge_map.values():
 if len(linked)==2:
  a,b=linked;adj[a].add(b);adj[b].add(a)
neigh=np.full((M,3),M,dtype=int)
for i,l in enumerate(adj):
 for j,v in enumerate(sorted(l)):neigh[i,j]=v
origin=[]
for v in verts:
 origin.append(np.argmin(np.sum((centers-v*.91)**2,axis=1)))
clock=np.zeros(M,dtype=np.int16)
memory=np.zeros(M,dtype=float)
sig=rng.random(M)
life=[]
for j in range(110):
 if j in (0,2,4):clock[origin[j//2]]=1
 active=(clock==1)
 count=np.r_[active,False][neigh].sum(axis=1)
 forecast=(clock==0)&(count>0)
 hazard=.70+.28*sig
 if j>15:hazard+=.08
 birth=forecast&(rng.random(M)<hazard)
 state=np.where(active,2,np.where(clock>=2,np.where(clock<4+3*(sig>.55),clock+1,0),0))
 state[birth]=1
 memory=np.clip(memory*.79+active*.60,0,1)
 life.append((active.copy(),memory.copy(),forecast.copy(),birth.copy()))
 clock=state
print('states',len(life),'cells',M,'populations',[int(np.sum(life[j][0])) for j in (4,10,20,30,40,50,60,75,95)])
act=np.array([l[0] for l in life]); exp=np.array([l[2]&~l[3] for l in life])
b64=lambda a:base64.b64encode(np.packbits(a.astype(np.uint8),axis=None,bitorder='little').tobytes()).decode()
sig8=np.round(sig*255).astype(np.uint8)
open('film-cells-data.js','w').write(
 "// The sequence of births in the film's planar cells, carried over as data. Written by running the rule of\n"
 "// archive/dao-sol-2d/render2d.py in the research repository (its triangular tiling of 1,024 cells, its three seeds,\n"
 "// its seeded chance, 110 steps) with numpy. `active` and `expected` are 110 rows of 1,024 bits, low bit first:\n"
 "// a cell lit at that step; a cell next to a lit one that was due and did not light. `sig` is each cell's fixed\n"
 "// number between 0 and 1, in 256ths. Do not edit; see docs/dao-drafts.md.\n"
 f"export const CELL_STEPS={len(life)},CELL_COUNT={M};\nexport const active='{b64(act)}';\nexport const expected='{b64(exp)}';\nexport const sig='{base64.b64encode(sig8.tobytes()).decode()}';\n")
json.dump({'pop':[int(a.sum()) for a in act],'expected':[int(e.sum()) for e in exp],'sig0':[float(x) for x in sig[:5]],'faces0':faces[:6].tolist(),'origin':[int(o) for o in origin]},open('check.json','w'))
import os; print(os.path.getsize('film-cells-data.js'))
