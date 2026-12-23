import os,pathlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GAME=(pathlib.Path('..')/'..'/'headswap.html').resolve().as_uri()
from playwright.sync_api import sync_playwright
from PIL import Image
import io,time
U=GAME+'#test'
with sync_playwright() as p:
    b=p.chromium.launch(); err=[]
    def new(w=1200,h=720,ctx=None,**k):
        c=ctx or b.new_context(viewport={'width':w,'height':h},**k); pg=c.new_page(); pg.on('pageerror',lambda e:err.append(str(e))); pg.goto(U); pg.wait_for_timeout(300); return pg,c
    snap=lambda pg:Image.open(io.BytesIO(pg.screenshot())); S=[]
    # one switch, Space only, real time, everything through the keyboard
    pg,c=new(); seen=[]
    pg.evaluate("HS.cfg.scan=.7;HS.cfg.diff=0")
    t0=time.time(); lasth=None; k=0
    while time.time()-t0<75:
        st=pg.evaluate("({h:HS.s.menu&&HS.s.menu.h,m:HS.s.mode,a:HS.s.mode==='pick'?(typeof HS.scan.list[HS.scan.i]==='string'?HS.scan.list[HS.scan.i]:HS.actionFor(HS.scan.list[HS.scan.i])):'',r:HS.s.run&&[HS.s.run.act,HS.s.run.stop,HS.s.run.ripped],lit:HS.s.menu&&HS.s.menu.items[HS.scan.i].n})")
        if st['h']!=lasth and st['h']: seen.append(st['h']+' | '+st['lit']); S.append(snap(pg)) if len(S)<9 and st['h'] in('Street’s clear','Where next?') or 'New robot' in st['h'] else None
        lasth=st['h']
        if st['a'] in('dodge','rip') and k<4: k+=1; S.append(snap(pg))
        if st['h'] or st['m']=='pick': pg.keyboard.press('Space')
        pg.wait_for_timeout(330)
    print('ONE SWITCH',seen,st['r'])
    # quit then carry on
    pg2,_=new(ctx=c); print('title offers',pg2.evaluate("HS.s.menu.items.map(i=>i.n)")); pg2.keyboard.press('Space'); pg2.wait_for_timeout(500); print('carry on ->',pg2.evaluate("[HS.s.menu&&HS.s.menu.h,HS.s.run&&HS.s.run.act+'-'+HS.s.run.stop,HS.s.run&&HS.s.run.got]"))
    # two switches: Space moves, Enter picks
    pg,c=new(); pg.evaluate("HS.cfg.sw=2;for(const k of['moves','rip','element','remix','dodge',...Object.keys(HS.KIND)])HS.cfg.seen[k]=1;HS.newRun()"); picks=0; m=0
    t0=time.time()
    while time.time()-t0<25:
        if pg.evaluate("HS.s.mode==='pick'||!!HS.s.menu"):
            i=pg.evaluate("HS.scan.i"); pg.keyboard.press('Space'); pg.wait_for_timeout(330); m+=pg.evaluate("HS.scan.i")!=i
            if pg.evaluate("HS.scan.list[HS.scan.i]==='menu'"): pg.keyboard.press('Space'); pg.wait_for_timeout(330)
            pg.keyboard.press('Enter'); picks+=1
        pg.wait_for_timeout(330)
    print('TWO SWITCH moves',m,'picks',picks,pg.evaluate("[HS.s.run.act,HS.s.run.stop,HS.s.run.popped,HS.s.run.ripped]"))
    # phone
    pg,c=new(390,780,has_touch=True,is_mobile=True,device_scale_factor=2); M=[snap(pg)]
    pg.evaluate("HS.s.menu.items[0].f()"); pg.wait_for_timeout(200); M.append(snap(pg)); pg.evaluate("HS.newRun()"); pg.wait_for_timeout(300); M.append(snap(pg)); pg.evaluate("HS.cfg.seen={moves:1,rip:1};HS.newRun()"); pg.wait_for_function("HS.s.mode==='pick'"); pg.wait_for_timeout(400); M.append(snap(pg))
    A=Image.new('RGB',(4*585,1170)); [A.paste(i.resize((585,1170)),(n*585,0)) for n,i in enumerate(M)]; A.save('mob2.png')
    # small window
    pg,c=new(860,520); T=[snap(pg)]; pg.evaluate("HS.s.menu.items[2].f()"); pg.wait_for_timeout(200); T.append(snap(pg)); S+=T
    Z=Image.new('RGB',(3*800,((len(S)+2)//3)*480)); [Z.paste(i.resize((800,480)),((n%3)*800,(n//3)*480)) for n,i in enumerate(S)]; Z.save('e2e.png')
    print('errors',err); b.close()
