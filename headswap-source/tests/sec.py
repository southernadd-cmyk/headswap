import os,pathlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GAME=(pathlib.Path('..')/'..'/'headswap.html').resolve().as_uri()
import sys,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
SET='''([k,seed,ph])=>{HS.manual=true;for(const q in HS.KIND)HS.cfg.seen[q]=1;for(const q of['moves','rip','element','remix','dodge'])HS.cfg.seen[q]=1;HS.cfg.found={};HS.cfg.snd=0;HS.cfg.diff=1;HS.newRun();const r=HS.s.run;r.act=1;r.stop=1;
 HS.fight({type:'fight',th:{n:'T',t:['walk']},q:['walk','shield','big','fast','walk','shoot']});for(let i=0;i<900&&HS.s.mode!=='pick';i++)HS.tick(1/60);
 const [a,b]=k.split('+'),h=HS.fuse({...HS.headOf(a,'fire'),n:1},HS.headOf(b,'water'));HS.s.hero.head=h;HS.hud();HS.noDebounce();HS.startPick();const e=HS.scan.list[0];return 1}'''
RUN='''(t)=>{HS.noDebounce();HS.press(1);let n=0;for(;n<t*60;n++)HS.tick(1/60);HS.render();return HS.s.mode}'''
T={'boom+wave':.35,'hot+lava':.35,'cats+laser':.32,'boom+sword':.3,'cats+hot':.35,'laser+sword':.5,'boom+lava':.62,'squid+wave':.35,'hot+pizza':.45,'cats+glove':.22,'cloud+sword':.3,'squid+sword':.22,'boom+cloud':.4,'lava+squid':.35,'lava+tree':.5,'glove+hot':.24,'cats+psy':.35,'laser+pizza':.36,'laser+tree':.4,'pizza+squid':.24,'cloud+wave':.35,'tree+wave':.3,'cloud+psy':.5,'glove+psy':.42,'pizza+psy':.42,'glove+tree':.36}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':720}); err=[]; pg.on('pageerror',lambda e:err.append(str(e)+(e.stack or '')[:200])); pg.goto(GAME+'#test'); pg.wait_for_timeout(300)
    I=[]
    for k,t in T.items():
        pg.evaluate(SET,[k,0,0]); pg.evaluate(RUN,t); im=Image.open(io.BytesIO(pg.screenshot())).resize((600,360)); ImageDraw.Draw(im).text((230,330),k,fill='white'); I.append(im)
    for part in range(2):
        L=I[part*13:part*13+13]; S=Image.new('RGB',(1800,5*360)); [S.paste(im,((i%3)*600,(i//3)*360)) for i,im in enumerate(L)]; S.save(f'sec{part}.png')
    print(err[:3]); b.close()
