import os,pathlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GAME=(pathlib.Path('..')/'..'/'headswap.html').resolve().as_uri()
import sys,json
from playwright.sync_api import sync_playwright
pol,d,w,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),json.loads(sys.argv[4]); N=int(sys.argv[5])
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':760}); pg.goto(GAME+'#test'); pg.wait_for_timeout(300); pg.evaluate(open('bot.js',encoding='utf8').read()+';0'); n=0
    for i in range(N):
        r=pg.evaluate('([a,b,c,o])=>playRun(a,b,c,o)',[pol,d,w,o])
        if r['res'] in('timeout',) or r['res'].startswith('STUCK') or (r['turns'] or 0)>900:
            n+=1; print(i,r['res'][:60],r['turns'],r['log'][-1],pg.evaluate("""JSON.stringify({m:HS.s.mode,H:[HS.s.hero.x|0,HS.s.hero.y|0,HS.s.hero.hp,HS.s.hero.head.c,HS.s.hero.head.n],q:HS.s.queue,W:HS.s.W|0,Hh:HS.s.Hh|0,list:HS.scan.list.map(e=>typeof e==='string'?e:e.t),f:HS.s.foes.map(f=>({t:f.t,st:f.st,hp:f.hp,sh:f.shield,x:f.x|0,y:f.y|0,tm:f.tm,cool:f.cool,turned:f.turned,stun:f.stun,open:f.open,head:f.head.c,flee:f.flee,loot:f.loot,z:f.z,tw:f.tw}))})"""))
            if n>=4: break
    print('stuck',n,'of',i+1); b.close()
