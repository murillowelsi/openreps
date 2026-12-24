# full/ (960px loop, copy), small/ (480px loop, all frames), still/ (first frame), made from the lossless frames
# usage: python3 build-media.py <loops folder> <frames folder> [workers]     FORCE=1 rebuilds everything, MEDIA=<folder> sets the output
import sys,os,shutil,glob,subprocess,tempfile
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
O=os.environ.get('MEDIA') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','media')
def one(a):
    p,fr=a; n=os.path.basename(p)[:-5]; dst=f'{O}/small/{n}.webp'
    if not os.environ.get('FORCE') and os.path.exists(dst) and os.path.getmtime(dst)>=os.path.getmtime(p): return n,'skip'
    F=sorted(glob.glob(f'{fr}/{n}/f_*.png')); assert len(F) in (60,120),(n,len(F))
    with tempfile.TemporaryDirectory() as t:
        for f in F: Image.open(f).convert('RGBA').resize((480,480),Image.LANCZOS).save(f'{t}/{os.path.basename(f)}',compress_level=1)
        shutil.copy(f'{t}/{os.path.basename(F[0])}',f'{O}/still/{n}.png'); Image.open(f'{O}/still/{n}.png').save(f'{O}/still/{n}.png',optimize=True)
        subprocess.run(['img2webp','-loop','0','-lossy','-q','88','-d','33',*sorted(glob.glob(t+'/f_*.png')),'-o',t+'/o.webp'],check=True,capture_output=True)
        shutil.copy2(p,f'{O}/full/{n}.webp'); shutil.copy(t+'/o.webp',dst)
    return n,f'{os.path.getsize(p)//1024}KB -> {os.path.getsize(dst)//1024}KB'
if __name__=='__main__':
    for d in ('full','small','still'): os.makedirs(f'{O}/{d}',exist_ok=True)
    L=[(os.path.join(sys.argv[1],f),sys.argv[2]) for f in sorted(os.listdir(sys.argv[1])) if f.endswith('.webp')]
    with ProcessPoolExecutor(int(sys.argv[3]) if len(sys.argv)>3 else 2) as e:
        for r in e.map(one,L): print(*r)
