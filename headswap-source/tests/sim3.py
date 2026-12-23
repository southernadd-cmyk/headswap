import os,pathlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GAME=(pathlib.Path('..')/'..'/'headswap.html').resolve().as_uri()
import sys,json,collections
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]); specs=[tuple(x.split(':')) for x in sys.argv[2:]]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':760}); err=[]
    pg.on('pageerror',lambda e:err.append(str(e)+' '+(e.stack or '')[:300]))
    pg.goto(GAME+'#test'); pg.wait_for_timeout(300); pg.evaluate(open('bot.js',encoding='utf8').read()+';0')
    for sp in specs:
        pol,d,w=sp[0],int(sp[1]),int(sp[2]); o=json.loads(sp[3].replace('=',':').replace("'",'"')) if len(sp)>3 else {}
        R=[]
        for i in range(N):
            try: R.append(pg.evaluate('([a,b,c,o])=>playRun(a,b,c,o)',[pol,d,w,o]))
            except Exception as e: print('EXC',str(e)[:700]); break
        if not R: continue
        win=sum(r['res']=='WIN' for r in R); av=lambda k:round(sum(r[k] for r in R)/len(R),1)
        A=collections.Counter(); [A.update(r['acts']) for r in R]; H=collections.Counter(); [H.update(r['hurt']) for r in R]
        print(pol,'d',d,'w',w,o,'WIN',win,'/',len(R),{k:av(k) for k in['t','turns','rip','pop','mix','falls','score']}); print('   ',dict(collections.Counter(r['res'] for r in R).most_common(9))); 
        if '-v' in sys.argv[0:1] or N<=3: print('   ',R[0]['log'])
        print('    acts',dict(A.most_common())); print('    hurt/run',{k:round(v/len(R),1) for k,v in sorted(H.items())})
    print('errors',err[:4]); b.close()
