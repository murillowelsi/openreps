# male/ and female/ media (full, small, still) from the rendered frames, with the highlight baked in #C0302A
# usage: python3 build-figures.py <frames folder with masculino/ and feminino/> <media folder> [workers] [only,these,ids]
# frames f_0001-0025 are the way out (alternating exercises: f_0062-0085 for the other side); the way back reuses them
# timelines.json: frame order of the exercises with their own rhythm (walks, burpee, ankle circles)
import sys,os,json,subprocess,tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
COLOR=np.array([0xC0,0x30,0x2A])/255*1.08
OWN=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'timelines.json')))
def order(n,alt):
    """number of the rendered frame shown at each moment"""
    if n in OWN: return OWN[n]
    one=[*range(24)]+[24]*7+[*range(23,-1,-1)]+[0]*5; first={}
    return [first.setdefault((k,s if k else 0),i) for i,(k,s) in enumerate([(k,s) for s in ((0,1) if alt else (0,)) for k in one],1)]
def tint(p):
    a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32); g=a[...,1:2]
    a[...,:3]=np.clip(g+(a[...,:1]-g)*COLOR,0,255).round(); return Image.fromarray(a.astype(np.uint8))
def one(a):
    src,out,n=a; F=[f'{out}/{s}/{n}.{e}' for s,e in (('full','webp'),('small','webp'),('still','png'))]
    if all(map(os.path.exists,F)): return n,'skip'
    have=sorted(f for f in os.listdir(f'{src}/{n}') if f.endswith('.png')); alt=len(have)>25; first={}
    with tempfile.TemporaryDirectory() as t:
        L={'full':[],'small':[]}
        for i in order(n,alt):
            f=f'f_{i:04d}.png'
            if f not in first:
                assert f in have,(n,f); first[f]=1; im=tint(f'{src}/{n}/{f}')
                sm=im.resize((480,480),Image.LANCZOS); im.save(f'{t}/full_{f}',compress_level=1); sm.save(f'{t}/small_{f}',compress_level=1)
                if i==1: sm.save(F[2],optimize=True)
            for z in L: L[z].append(f'{t}/{z}_{f}')
        assert len(first)==len(have),(n,len(first),len(have))
        for z,q,o in (('full','95',F[0]),('small','88',F[1])):
            subprocess.run(['img2webp','-loop','0','-lossy','-q',q,'-d','33',*L[z],'-o',t+'/o.webp'],check=True,capture_output=True)
            with open(t+'/o.webp','rb') as r,open(o+'.part','wb') as w: w.write(r.read())
            os.replace(o+'.part',o)
    return n,f'{os.path.getsize(F[0])//1024}KB {os.path.getsize(F[1])//1024}KB'
if __name__=='__main__':
    J=[]; only=sys.argv[4].split(',') if len(sys.argv)>4 else None
    for pt,en in (('masculino','male'),('feminino','female')):
        for d in ('full','small','still'): os.makedirs(f'{sys.argv[2]}/{en}/{d}',exist_ok=True)
        J+=[(f'{sys.argv[1]}/{pt}',f'{sys.argv[2]}/{en}',n) for n in sorted(os.listdir(f'{sys.argv[1]}/{pt}')) if os.path.isdir(f'{sys.argv[1]}/{pt}/{n}') and (not only or n in only)]
    with ProcessPoolExecutor(int(sys.argv[3]) if len(sys.argv)>3 else 2) as e:
        for r in e.map(one,J): print(*r,flush=True)
