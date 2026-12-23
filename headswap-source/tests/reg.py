import os,pathlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GAME=(pathlib.Path('..')/'..'/'headswap.html').resolve().as_uri()
from playwright.sync_api import sync_playwright
from PIL import Image
import io,json
U=GAME+'#test'
with sync_playwright() as p:
    b=p.chromium.launch(); err=[]
    def page(w=1200,h=720,**k):
        c=b.new_context(viewport={'width':w,'height':h},**k); g=c.new_page(); g.on('pageerror',lambda e:err.append(str(e)+(e.stack or '')[:200])); return g,c
    # 1. old save: made in the previous version, loaded in this one
    g,c=page(); g.goto(pathlib.Path('previous-version.html').resolve().as_uri()+'#test'); g.wait_for_timeout(300)
    g.evaluate("HS.cfg.seen={moves:1,rip:1,remix:1,dodge:1,element:1};HS.cfg.best={1:5000};HS.newRun();const r=HS.s.run;r.act=1;r.stop=1;r.head={c:'wave',p:'Mana',els:['water','fire'],mix:2,n:0};HS.enter({type:'fight',th:{n:'T',t:['walk']}})")
    sv=g.evaluate("({a:localStorage.getItem('headswap'),b:localStorage.getItem('headswap-run')})")
    g2,c2=page(); g2.goto(U); g2.evaluate("([a,b])=>{localStorage.setItem('headswap',a||'{}');localStorage.setItem('headswap-run',b)}",[sv['a'],sv['b']]); g2.reload(); g2.wait_for_timeout(300)
    print('old save title:',g2.evaluate("HS.s.menu.items.map(i=>i.n)"),'best kept',g2.evaluate("HS.cfg.best"),'remix card will show again',not g2.evaluate("!!HS.cfg.seen.remix"))
    g2.evaluate("HS.manual=true;for(const q in HS.KIND)HS.cfg.seen[q]=1;HS.s.menu.items[0].f();for(let i=0;i<900&&HS.s.mode!=='pick';i++)HS.tick(1/60)")
    print('  carried on wearing',g2.evaluate("HS.nameOf(HS.s.hero.head)+' / '+HS.nameOf(HS.fuse(HS.s.hero.head,HS.headOf('cats','fire')))"),g2.evaluate("HS.s.run.act+'-'+HS.s.run.stop"))
    # 2. every secret reachable in real play, remembered after reload
    g,c=page(); g.goto(U); g.wait_for_timeout(300); g.evaluate(open('bot.js',encoding='utf8').read()+';0'); g.evaluate("HS.cfg.found={}")
    for i in range(40): g.evaluate("playRun('smart',1,%d,{noise:3})"%(i%3))
    print('secrets found over 40 bot runs:',g.evaluate("Object.keys(HS.cfg.found).length"),'missing',g.evaluate("Object.keys(HS.SEC).filter(k=>!HS.cfg.found[k])")); 
    first=[]
    for i in range(20): first.append(g.evaluate("(()=>{HS.cfg.found={};const r=playRun('smart',1,0,{noise:3});return Object.keys(HS.cfg.found).length})()"))
    print('new secrets in a first run: min',min(first),'avg',sum(first)/20,'max',max(first))
    n=g.evaluate("Object.keys(HS.cfg.found).length"); g.reload(); g.wait_for_timeout(200); print('kept after reload',n==g.evaluate("Object.keys(HS.cfg.found).length"),g.evaluate("HS.s.menu.items.find(i=>i.n==='Remix book').em"))
    # 3. bench never repeats, book reachable with one switch
    print('bench repeats',g.evaluate("(()=>{let d=0;HS.newRun();for(let i=0;i<400;i++){HS.s.run.act=i%3;HS.enter({type:'bench'});const n=HS.s.menu.items.map(x=>x.n);if(new Set(n).size<3)d++}return d})()"))
    g.reload(); g.wait_for_timeout(300); g.evaluate("HS.cfg.scan=1"); 
    g.wait_for_function("HS.s.menu.items[HS.scan.i].n==='Remix book'",timeout=20000); g.keyboard.press('Space'); g.wait_for_timeout(400); a=g.evaluate("HS.s.menu.h"); g.keyboard.press('Space'); g.wait_for_timeout(400); print('book by one switch:',a,'->',g.evaluate("HS.s.menu.h"))
    # 4. small-window overflow for every menu that can appear
    for w,h in[(860,520),(1200,720),(390,780),(1024,600)]:
        g,c=page(w,h); g.goto(U); g.wait_for_timeout(300)
        r=g.evaluate("""()=>{HS.manual=true;const bx=document.querySelector('#box'),o={},m=(n)=>{const v=bx.scrollHeight-bx.clientHeight;if(v>1)o[n]=Math.max(o[n]||0,v)};HS.newRun();for(let i=0;i<5;i++){HS.help(i,()=>{});m('help'+i)}for(let i=0;i<60;i++){HS.s.run.act=i%3;HS.enter({type:'bench'});m('bench')}for(const k in HS.KIND)if(k!=='ear'){HS.cards([k],()=>{});m(k)}return o}"""); print(w,h,'overflow',r)
    print('errors',err); b.close()
