import os,pathlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GAME=(pathlib.Path('..')/'..'/'headswap.html').resolve().as_uri()
from playwright.sync_api import sync_playwright
from PIL import Image
import io
U=GAME+'#test'
with sync_playwright() as p:
    b=p.chromium.launch(); err=[]; S=[]
    def page(**k):
        c=b.new_context(viewport={'width':1200,'height':720},**k); g=c.new_page(); g.on('pageerror',lambda e:err.append(str(e))); g.goto(U); g.wait_for_timeout(400); return g
    title=lambda g:g.evaluate("(HS.s.menu&&HS.s.menu.h)||(HS.s.menu?'title':HS.s.mode)")
    snap=lambda g:S.append(Image.open(io.BytesIO(g.screenshot())))
    PL="HS.manual=true;for(const k in HS.KIND)HS.cfg.seen[k]=1;for(const k of['moves','rip','element','remix','dodge'])HS.cfg.seen[k]=1;"
    # endings
    g=page(); g.evaluate(PL+"HS.newRun();Object.assign(HS.s.run,{act:2,stop:3,score:41200,ripped:31,remixed:14,turns:151,got:['Slow burn','Slow burn','Mega punch']});HS.s.run.node={type:'boss'};HS.won()"); g.wait_for_timeout(200); print('ending:',title(g)); snap(g)
    g.evaluate("HS.newRun();HS.s.run.act=1;HS.s.run.stop=2;HS.fight({type:'fight',th:{n:'T',t:['walk']},q:['walk','walk']});for(let i=0;i<600&&HS.s.mode!=='pick';i++)HS.tick(1/60);HS.s.hero.hp=0;for(let i=0;i<120&&!HS.s.menu;i++)HS.tick(1/60)"); g.wait_for_timeout(200); print('down:',title(g)); snap(g)
    g.evaluate("HS.s.run.tries=0;HS.s.menu.items[2].f()"); g.wait_for_timeout(200); print('lost:',title(g)); snap(g)
    # upgrades list
    g.evaluate("HS.newRun();HS.s.run.got=['Slow burn','Slow burn','Mega punch'];HS.fight({type:'fight',th:{n:'T',t:['walk']},q:['walk']});for(let i=0;i<600&&HS.s.mode!=='pick';i++)HS.tick(1/60)")
    g.keyboard.press('Escape'); print('pause:',title(g)); g.evaluate("HS.s.menu.items[1].f()"); g.wait_for_timeout(200); snap(g)
    # rescue: two-switch mode but only Space ever pressed
    g=page(); g.evaluate("HS.manual=false;HS.cfg.sw=2;"+PL.replace('HS.manual=true;','')+"HS.newRun()"); g.wait_for_timeout(3500); n=0
    while n<40 and title(g)!='Only using one switch?': g.keyboard.press('Space'); n+=1; g.wait_for_timeout(420)
    print('rescue after',n,title(g)); g.wait_for_timeout(300); snap(g); g.wait_for_timeout(1300); g.keyboard.press('Space'); g.wait_for_timeout(300); print('  sw now',g.evaluate('HS.cfg.sw'),title(g))
    # mouse as one switch (mouse parked, no movement)
    g=page(); g.mouse.move(600,700); g.wait_for_timeout(1700); g.mouse.down(); g.mouse.up(); g.wait_for_timeout(300); print('click:',title(g))
    # tap
    g=page(has_touch=True); g.touchscreen.tap(300,650); g.wait_for_timeout(300); print('tap:',title(g))
    # gamepad
    g=page(); g.evaluate("window.__b=[{pressed:false},{pressed:false}];navigator.getGamepads=()=>[{index:0,buttons:window.__b}]"); g.wait_for_timeout(200); g.evaluate("__b[0].pressed=true"); g.wait_for_timeout(300); print('pad:',title(g))
    # sandboxed iframe with no storage
    c=b.new_context(viewport={'width':1200,'height':720}); g=c.new_page(); g.on('pageerror',lambda e:err.append('iframe '+str(e))); g.set_content('<iframe id=f sandbox="allow-scripts" style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>'); g.evaluate("h=>document.getElementById('f').srcdoc=h",open('../../headswap.html').read()); g.wait_for_timeout(1200); g.mouse.move(600,700); g.wait_for_timeout(1600); g.mouse.down(); g.mouse.up(); g.wait_for_timeout(400); fr=g.frames[1]
    print('iframe:',fr.evaluate("document.body.innerText.slice(0,90).replace(/\\n/g,' | ')"))
    for _ in range(9): g.keyboard.press('Space'); g.wait_for_timeout(700)
    print('iframe later:',fr.evaluate("document.body.innerText.slice(0,120).replace(/\\n/g,' | ')")); snap(g)
    Z=Image.new('RGB',(3*800,2*480)); [Z.paste(i.resize((800,480)),((n%3)*800,(n//3)*480)) for n,i in enumerate(S)]; Z.save('final.png'); print('errors',err); b.close()
