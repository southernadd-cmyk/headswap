import os,pathlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GAME=(pathlib.Path('..')/'..'/'headswap.html').resolve().as_uri()
from playwright.sync_api import sync_playwright
from PIL import Image
import io
U=GAME+'#test'
def sheet(ims,cols,w,h,out):
    S=Image.new('RGB',(cols*w,((len(ims)+cols-1)//cols)*h)); [S.paste(im.resize((w,h)),((i%cols)*w,(i//cols)*h)) for i,im in enumerate(ims)]; S.save(out)
Q="for(const q in HS.KIND)HS.cfg.seen[q]=1;for(const q of['moves','rip','element','remix','dodge'])HS.cfg.seen[q]=1;"
FIGHT="HS.manual=true;"+Q+"HS.newRun();HS.s.run.act=1;HS.s.run.stop=1;HS.fight({type:'fight',th:{n:'T',t:['walk']},q:['walk','medic','big','fast']});for(let i=0;i<900&&HS.s.mode!=='pick';i++)HS.tick(1/60);"
with sync_playwright() as p:
    b=p.chromium.launch(); err=[]
    for nm,w,h,kw in[('d',1200,720,{}),('m',390,780,dict(has_touch=True,is_mobile=True,device_scale_factor=2)),('s',860,520,{})]:
        c=b.new_context(viewport={'width':w,'height':h},**kw); pg=c.new_page(); pg.on('pageerror',lambda e:err.append(str(e))); pg.goto(U); pg.wait_for_timeout(500)
        A=[]; snap=lambda:A.append(Image.open(io.BytesIO(pg.screenshot())))
        snap(); pg.evaluate("HS.cfg.found={'boom+wave':1,'boom+lava':1};HS.book(()=>{},0)"); pg.wait_for_timeout(150); snap()
        pg.evaluate("HS.help(3,()=>{})"); pg.wait_for_timeout(150); snap()
        pg.evaluate(FIGHT+"HS.s.run.stop=2;HS.enter({type:'bench'})"); pg.wait_for_timeout(150); snap()
        # longest prompts: ripping with two tricks, attacking, new secret
        pg.evaluate(FIGHT+"HS.cfg.found={};let h=HS.fuse({...HS.headOf('pizza','fire'),n:1},HS.headOf('psy','water'));h=HS.fuse({...HS.headOf('pizza','fire'),n:2,tr:['psy']},HS.headOf('hot','water'));HS.s.hero.head=HS.fuse({...HS.headOf('cats','fire'),n:1,tr:['psy']},HS.headOf('pizza','water'));const f=HS.s.foes[0];f.st='glitch';f.hp=0;f.tm=0;f.head=HS.headOf('cloud','earth');HS.startPick();HS.hud();while(HS.scan.list[HS.scan.i]!==f)HS.tick(1/60);HS.render()"); pg.wait_for_timeout(120); pg.evaluate('HS.render()'); snap()
        pg.evaluate("HS.s.foes[0].head=HS.headOf('hot','earth');HS.startPick();while(HS.scan.list[HS.scan.i]!==HS.s.foes[0])HS.tick(1/60);HS.render()"); pg.wait_for_timeout(120); pg.evaluate('HS.render()'); snap()
        pg.evaluate("HS.noDebounce();HS.press(1);for(let i=0;i<45;i++)HS.tick(1/60);HS.render()"); pg.wait_for_timeout(120); pg.evaluate('HS.render()'); snap()
        pg.evaluate(FIGHT+"HS.s.hero.head=HS.fuse({...HS.headOf('cats','fire'),n:1,tr:['psy']},HS.headOf('cloud','water'));HS.startPick();HS.hud();for(let i=0;i<20;i++)HS.tick(1/60);HS.render()"); pg.wait_for_timeout(120); pg.evaluate('HS.render()'); snap()
        sheet(A,4 if nm=='m' else 2,w if nm!='s' else 860,h if nm!='s' else 520,f'ui_{nm}.png')
        # does any text overflow a two-line prompt or a menu box?
        r=pg.evaluate("""()=>{const K=Object.keys(HS.TR),st=document.querySelector('#stage').getBoundingClientRect().height,bad={};let n=0;const pan=document.querySelector('#panel');HS.fight({type:'fight',th:{n:'T',t:['walk']},q:['walk']});HS.s.hero.head=HS.fuse({...HS.headOf('cats','fire'),n:1,tr:['psy']},HS.headOf('pizza','water'));HS.hud();let over=0,worst=[0,''];
          for(const a of K)for(const b of K)for(const t of K){if(t===b||t===a)continue;const m=HS.fuse({...HS.headOf(a,'fire'),n:1,tr:[t]},HS.headOf(b,'water'));document.querySelector('#say b').textContent=(HS.W_[m.c].sec?'New secret':'Remix')+': '+HS.nameOf(m);document.querySelector('#say span').textContent=HS.descOf(m)+' Fire + Water, power +2.';n++;const h=document.querySelector('#say').getBoundingClientRect().height;const v=document.querySelector('#say').getBoundingClientRect().bottom-(pan.getBoundingClientRect().bottom-2);if(v>0){over++;if(v>worst[0])worst=[v,document.querySelector('#say').innerText]}}
          return{n,over,worst,panel:pan.getBoundingClientRect().height,stage:st}}"""); print(nm,r)
        o=[]
        for i in range(13 if nm=='d' else 26):
            pg.evaluate(f"HS.cfg.found=Object.fromEntries(Object.keys(HS.SEC).map(k=>[k,1]));HS.book(()=>{{}},{i})"); o.append(pg.evaluate("(()=>{const b=document.querySelector('#box');return b.scrollHeight-b.clientHeight})()"))
        print('book overflow px',o)
    print(err); b.close()
