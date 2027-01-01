"""Plays the game inside a pretend hub (needs playwright). Message shapes: docs/PROTOCOL.md in southernadd-cmyk/switch."""
import json, os, pathlib, unittest
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
GAME = (ROOT / 'headswap.html').read_text(encoding='utf8')
ID = '0123456789abcdef' * 2
SHOTS = os.environ.get('SHOTS')
SCAN = dict(autoScan=True, scanInterval=3000, inputSensitivity=50, spaceBrake=True, waitForSpeech=True, parking='off', loopsBeforeParking=2)
VOICE = dict(ttsEnabled=True, rate=1.5, pitch=1, volume=.5, voiceName=None, voiceIndex=0)
SHOW = dict(highContrast=False, largeText=False, reducedMotion=False, highlight='yellow')
HOST = '''<!doctype html><style>html,body{margin:0;height:100%%}iframe{border:0;width:100%%;height:100%%;display:block}</style><iframe id=f></iframe><script>
const S=%s,got=[];localStorage.setItem('narbe-scan-settings',JSON.stringify(S['narbe-scan-settings']));localStorage.setItem('narbe-voice-settings',JSON.stringify(S['narbe-voice-settings']));localStorage.setItem('switch-hub-v1',JSON.stringify(S['switch-hub-display-settings']));
const send=(t,s,o)=>f.contentWindow.postMessage({type:t+'-changed',settings:Object.assign(S[t],s)},location.origin);
addEventListener('message',e=>{got.push(e.data);const t=(e.data.type||'');if(t.endsWith('-request')&&S[t.slice(0,-8)])send(t.slice(0,-8),{});if(t.endsWith('-changed'))send(t.slice(0,-8),e.data.settings)});
f.src='/headswap/%s#test';</script>'''
VOICEBOX = '''window.heard=[];window.SpeechSynthesisUtterance=function(t){this.text=t};
Object.defineProperty(window,'speechSynthesis',{value:{cur:null,getVoices:()=>[],cancel(){this.cur=null},speak(u){this.cur=u;heard.push(u)}}});'''
SEEN = "for(const k of['moves','rip','element','remix','dodge',...Object.keys(HS.KIND)])HS.cfg.seen[k]=1;"
FIGHT = SEEN + "HS.manual=true;HS.newRun();for(let i=0;i<900&&HS.s.mode!=='pick';i++)HS.tick(1/60);"
TICK = "(s)=>{for(let t=0;t<s;t+=1/60)HS.tick(1/60)}"

class Hub(unittest.TestCase):
    @classmethod
    def setUpClass(cls): cls.pw = sync_playwright().start(); cls.b = cls.pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    @classmethod
    def tearDownClass(cls): cls.b.close(); cls.pw.stop()
    def setUp(self): self.errors = []
    def tearDown(self): self.assertEqual(self.errors, [])
    def open(self, scan={}, voice={}, show={}, query='?hubProfile=' + ID, host='/switch/', size=(1200, 720), ctx=None):
        state = {'narbe-scan-settings': {**SCAN, **scan}, 'narbe-voice-settings': {**VOICE, **voice}, 'switch-hub-display-settings': {**SHOW, **show}}
        c = ctx or self.b.new_context(viewport=dict(width=size[0], height=size[1]))
        if not ctx:
            c.add_init_script(VOICEBOX)
            c.route('**/*', lambda r: r.fulfill(content_type='text/html', body=GAME if '/headswap/' in r.request.url else c.host))
        c.host = HOST % (json.dumps(state), query)
        pg = c.new_page(); pg.on('pageerror', lambda e: self.errors.append(str(e))); pg.goto('http://hub.test' + host)
        for _ in range(50):
            g = next((f for f in pg.frames if '/headswap/' in f.url), None)
            if g and g.evaluate('!!window.HS'): break
            pg.wait_for_timeout(50)
        pg.wait_for_timeout(150); g.focus('body'); return pg, g
    cfg = staticmethod(lambda g, k: g.evaluate('k=>HS.cfg[k]', k))
    items = staticmethod(lambda g: g.evaluate('HS.s.menu.items.map(i=>i.n)'))

    def test_settings_arrive_and_change(self):
        pg, g = self.open(dict(autoScan=False, scanInterval=4000, inputSensitivity=200), show=dict(reducedMotion=True, highlight='cyan'))
        self.assertEqual([self.cfg(g, k) for k in ('sw', 'scan', 'rep', 'talk', 'fx')], [2, 4, .2, 1, 0])
        self.assertEqual(self.items(g), ['Play', 'How to play', 'Remix book', 'Options', 'Exit to hub'])
        pg.evaluate("send('narbe-scan-settings',{autoScan:true,scanInterval:1000})"); pg.wait_for_timeout(100)
        self.assertEqual([self.cfg(g, 'sw'), self.cfg(g, 'scan')], [1, 1])
        pg.evaluate("send('narbe-scan-settings',{scanInterval:'fast',autoScan:7})"); pg.wait_for_timeout(100)
        self.assertEqual([self.cfg(g, 'sw'), self.cfg(g, 'scan')], [1, 1])

    def test_choices_in_the_game_reach_the_hub(self):
        pg, g = self.open()
        press = lambda label: g.evaluate("n=>{HS.s.menu.items.find(i=>i.n===n).f()}", label)
        press('Options'); press('Arrow speed'); pg.wait_for_timeout(100)          # 3 seconds -> 2
        self.assertEqual(pg.evaluate("S['narbe-scan-settings'].scanInterval"), 2000)
        press('Arrow speed'); pg.wait_for_timeout(100)                             # 1.5 is not a hub speed: it stays in this game
        pg.evaluate("send('narbe-scan-settings',{})"); pg.wait_for_timeout(100)
        self.assertEqual((self.cfg(g, 'scan'), pg.evaluate("S['narbe-scan-settings'].scanInterval")), (1.5, 2000))
        press('Speech'); press('Switches'); pg.wait_for_timeout(100)
        self.assertEqual(pg.evaluate("[S['narbe-voice-settings'].ttsEnabled,S['narbe-scan-settings'].autoScan]"), [False, False])

    def test_track_remix(self):
        for auto, size in [(True, (390, 780)), (False, (1200, 720))]:
            pg, g = self.open(dict(autoScan=auto, waitForSpeech=False), size=size)
            g.evaluate("HS.manual=true;HS.book(()=>{})")
            def select(name):
                for _ in range(8):
                    if g.evaluate("HS.scan.list[HS.scan.i].n") == name:
                        g.evaluate('HS.noDebounce()')
                        g.press('body','Enter')
                        return
                    if auto:
                        g.evaluate(TICK,g.evaluate('HS.scan.t')+.05)
                    else:
                        g.evaluate('HS.noDebounce()')
                        g.press('body','Space')
                self.fail(name)
            select('Track a remix')
            self.assertIn('one charge',g.inner_text('#ms'))
            select('Boombox + Wave')
            self.assertIn('Tracking',g.inner_text('#book'))
            self.assertNotIn('Sonic tsunami',g.inner_text('#book'))
            self.assertIn('Tracking',g.evaluate('heard.at(-1).text'))
            _, other = self.open(ctx=pg.context, query='?hubProfile=' + ID[::-1])
            self.assertIsNone(self.cfg(other,'pin'))
            _, again = self.open(ctx=pg.context)
            self.assertEqual(self.cfg(again,'pin'),'boom+wave')
            select('Tracking')
            select('Stop tracking')
            self.assertIsNone(self.cfg(g,'pin'))
            select('Track a remix')
            select('Boombox + Wave')
            again.evaluate(FIGHT)
            again.evaluate("""const e=HS.scan.list[0]; e.st='glitch'; e.head=HS.headOf('wave');
                HS.s.hero.head={...HS.headOf('boom'),n:0}; HS.startPick()""")
            self.assertIn('Keep one charge',again.inner_text('#say'))
            again.evaluate("HS.s.hero.head.n=1; HS.startPick()")
            self.assertIn('Tracked remix',again.evaluate('heard.at(-1).text'))
            again.evaluate("HS.wear(HS.headOf('wave'),'')")
            self.assertIsNone(self.cfg(again,'pin'))
            self.assertEqual(self.cfg(again,'found'),{'boom+wave':1})
            pg.context.close()

    def test_remix_trial(self):
        for auto, size in [(True, (390, 780)), (False, (1200, 720))]:
            pg, g = self.open(dict(autoScan=auto, waitForSpeech=False), size=size)
            g.evaluate(FIGHT)
            g.press('body', 'Escape')
            choose = lambda name: g.evaluate("n=>HS.s.menu.items.find(i=>i.n===n).f()", name)
            choose('Quit to title')
            checkpoint = lambda: g.evaluate("localStorage.getItem(HS.HUB.key('headswap-run'))")
            before = checkpoint()
            self.assertTrue(before)
            choose('Remix book')
            choose('Remix trials')
            choose('Sonic tsunami')
            self.assertIn('four moves', g.evaluate('heard.at(-1).text'))
            g.evaluate('HS.cfg.time=1')
            choose('Start trial')
            def settle():
                g.evaluate("for(let i=0;i<720&&!HS.s.menu&&HS.s.mode!=='pick';i++)HS.tick(1/60);HS.render()")
            def move(target):
                settle()
                g.evaluate("""target=>{
                    for(let i=0;i<1500;i++){
                        if(HS.scan.list[HS.scan.i]?.t===target){HS.noDebounce();HS.press(2);return}
                        if(HS.cfg.sw===1)HS.tick(1/60);
                        else {HS.noDebounce();HS.press(1,true)}
                    }
                    throw Error('Missing target '+target)
                }""", target)
            settle()
            g.evaluate(TICK, 12)
            self.assertEqual(g.evaluate('HS.s.run.turns'), 0)
            for target in ('shield','shield','shield','walk'):
                if g.evaluate('!!HS.s.menu'): break
                move(target)
                settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'), 'Try another route')
            for moves in (4, 3):
                choose('Retry')
                if moves == 4: move('shield')
                move('walk')
                move('walk')
                settle()
                self.assertEqual(g.evaluate('HS.s.hero.head.c'), 'boom+wave')
                move('shield')
                settle()
                self.assertEqual(g.evaluate('HS.s.menu.h'), 'Trial complete')
                self.assertEqual(self.cfg(g, 'tsunamiBest'), moves)
            choose('Back to title')
            self.assertEqual(checkpoint(), before)
            self.assertEqual(self.cfg(g, 'found'), {})
            self.assertEqual(self.cfg(g, 'time'), 1)
            self.assertEqual(self.items(g)[0], 'Carry on')
            _, again = self.open(ctx=pg.context)
            self.assertEqual(self.cfg(again, 'tsunamiBest'), 3)
            _, other = self.open(ctx=pg.context, query='?hubProfile=' + ID[::-1])
            self.assertIsNone(self.cfg(other, 'tsunamiBest'))
            pg.context.close()

    def test_stampede_trial(self):
        # Both switch modes and the narrow landscape layout.
        for auto, size in [(True, (390, 780)), (False, (1200, 720)), (False, (844, 390))]:
            pg, g = self.open(dict(autoScan=auto, waitForSpeech=False), size=size)
            g.evaluate(FIGHT)
            g.press('body', 'Escape')
            choose = lambda name: g.evaluate("n=>HS.s.menu.items.find(i=>i.n===n).f()", name)
            choose('Quit to title')
            checkpoint = lambda: g.evaluate("localStorage.getItem(HS.HUB.key('headswap-run'))")
            before = checkpoint()
            g.evaluate("HS.cfg.time=1; HS.cfg.tsunamiBest=3")
            def settle():
                g.evaluate("for(let i=0;i<900&&!HS.s.menu&&HS.s.mode!=='pick';i++)HS.tick(1/60);HS.render()")
            def select(target, menu=False):
                if not menu: settle()
                g.evaluate("""({target,menu})=>{
                    for(let i=0;i<1800;i++){
                        const e=HS.scan.list[HS.scan.i];
                        if(menu?e?.n===target:e?.head?.c===target){HS.noDebounce();HS.press(2);return}
                        if(HS.cfg.sw===1)HS.tick(1/60);
                        else {HS.noDebounce();HS.press(1,true)}
                    }
                    throw Error('Missing selection '+target)
                }""", dict(target=target,menu=menu))
            select('Remix book',True)
            select('Remix trials',True)
            self.assertIn('Sonic tsunami',self.items(g))
            select('Stampede',True)
            self.assertIn('three moves',g.evaluate('heard.at(-1).text'))
            select('Hint',True)
            self.assertIn('last charge',g.inner_text('#ms'))
            select('Start trial',True)
            settle()
            g.evaluate(TICK, 12)
            self.assertEqual(g.evaluate('HS.s.run.turns'),0)
            self.assertEqual(g.evaluate('HS.s.hero.head.n'),2)
            self.assertEqual(g.evaluate("HS.s.foes.filter(e=>e.trialShield&&e.shield>0).length"),2)
            # Spending a shield before the remix is not a successful piercing.
            select('cats')
            settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Try another route')
            self.assertIn('shield was spent too early',g.inner_text('#ms'))
            self.assertIsNone(self.cfg(g,'stampedeBest'))
            select('Retry',True)
            settle()
            g.press('body','Escape')
            select('Restart trial',True)
            settle()
            select('boom')
            settle()
            self.assertEqual(g.evaluate("HS.s.foes.find(e=>e.t==='walk').st"),'glitch')
            self.assertEqual(g.evaluate('HS.s.hero.head.n'),1)
            select('boom')
            settle()
            self.assertEqual(g.evaluate('HS.s.hero.head.c'),'boom+lava')
            # The preview describes actual piercing, not the generic block.
            g.evaluate("""for(let i=0;i<100&&HS.scan.list[HS.scan.i]?.head?.c!=='cats';i++){
                if(HS.cfg.sw===1)HS.tick(HS.scan.t+.05);else{HS.noDebounce();HS.press(1,true)}
            }""")
            self.assertIn('Hits through the raised shield',g.inner_text('#say'))
            select('cats')
            settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Trial complete')
            self.assertEqual(g.evaluate('HS.s.run.turns'),3)
            self.assertEqual(g.evaluate("HS.s.foes.filter(e=>e.trialShield&&e.trialPierced&&e.shield===0&&e.hp<4).length"),2)
            self.assertEqual(self.cfg(g,'stampedeBest'),3)
            self.assertEqual(self.cfg(g,'tsunamiBest'),3)
            select('Back to title',True)
            self.assertEqual(checkpoint(),before)
            self.assertEqual(self.cfg(g,'found'),{})
            self.assertEqual(self.cfg(g,'time'),1)
            _, again = self.open(ctx=pg.context)
            self.assertEqual(self.cfg(again,'stampedeBest'),3)
            _, other = self.open(ctx=pg.context,query='?hubProfile='+ID[::-1])
            self.assertIsNone(self.cfg(other,'stampedeBest'))
            pg.context.close()

    def test_more_remix_trials(self):
        for auto, size in [(True,(390,780)),(False,(1200,720)),(False,(844,390))]:
            pg,g=self.open(dict(autoScan=auto,waitForSpeech=False),size=size)
            g.evaluate(FIGHT)
            g.press('body','Escape')
            choose=lambda name:g.evaluate("n=>HS.s.menu.items.find(i=>i.n===n).f()",name)
            choose('Quit to title')
            before=g.evaluate("localStorage.getItem(HS.HUB.key('headswap-run'))")
            g.evaluate("HS.cfg.time=1;HS.cfg.tsunamiBest=3;HS.cfg.stampedeBest=3")
            def settle():
                g.evaluate("for(let i=0;i<900&&!HS.s.menu&&HS.s.mode!=='pick';i++)HS.tick(1/60);HS.render()")
            def select(target,menu=False):
                if not menu:settle()
                g.evaluate("""({target,menu})=>{
                    for(let i=0;i<1800;i++){
                        const e=HS.scan.list[HS.scan.i];
                        if(menu?e?.n===target:e?.head?.c===target){HS.noDebounce();HS.press(2);return}
                        if(HS.cfg.sw===1)HS.tick(1/60);
                        else {HS.noDebounce();HS.press(1,true)}
                    }
                    throw Error('Missing selection '+target)
                }""",dict(target=target,menu=menu))
            def start(name):
                select('Remix book',True);select('Remix trials',True)
                self.assertEqual(self.items(g),['Sonic tsunami','Stampede','Crystal blade','System crash','More trials','Back'])
                if name in ('Cat food','Grow light','Everything bagel'):
                    select('More trials',True)
                    self.assertEqual(self.items(g),['Cat food','Grow light','Everything bagel','Previous trials','Back'])
                select(name,True);select('Start trial',True);settle()
                g.evaluate(TICK,8)
                self.assertEqual(g.evaluate('HS.s.run.turns'),0)
            start('Crystal blade')
            select('cats');settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Try another route')
            self.assertIsNone(self.cfg(g,'crystalBest'))
            select('Retry',True);settle()
            select('wave');settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Trial complete')
            self.assertEqual(g.evaluate("HS.s.foes.filter(e=>e.trialMark&&e.trialHits===2).length"),2)
            self.assertEqual(g.evaluate("HS.s.foes.find(e=>!e.trialMark).hp"),8)
            self.assertEqual(self.cfg(g,'crystalBest'),1)
            select('Back to title',True)
            start('System crash')
            select('wave');settle()
            self.assertEqual(g.evaluate('HS.s.foes.filter(e=>e.open>0&&e.hp===2).length'),2)
            select('sword');settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Trial complete')
            self.assertEqual(self.cfg(g,'crashBest'),2)
            select('Back to title',True)
            start('Cat food')
            select('wave');settle()
            self.assertEqual(g.evaluate("HS.s.foes.filter(e=>e.trialMark&&e.st==='glitch').length"),2)
            select('wave');settle()
            select('sword');settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Trial complete')
            self.assertEqual(g.evaluate('HS.s.run.trialCount'),2)
            self.assertEqual(self.cfg(g,'catfoodBest'),3)
            select('Back to title',True)
            pg.evaluate('got.length=0')
            start('Grow light')
            self.assertEqual(g.evaluate('HS.s.run.max-HS.s.hero.hp'),1)
            select('cats');settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Try another route')
            self.assertIsNone(self.cfg(g,'growBest'))
            select('Retry',True);settle()
            select('wave');settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Trial complete')
            self.assertEqual(g.evaluate('HS.s.hero.hp'),g.evaluate('HS.s.run.max'))
            self.assertEqual(g.evaluate("HS.s.foes.find(e=>!e.trialMark).hp"),8)
            self.assertEqual(self.cfg(g,'growBest'),1)
            select('Back to title',True)
            start('Everything bagel')
            select('cats');settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Try another route')
            self.assertIsNone(self.cfg(g,'bagelBest'))
            select('Retry',True);settle()
            select('wave');settle()
            self.assertEqual(g.evaluate('HS.s.foes.filter(e=>e.trialMark&&e.stun>1).length'),5)
            select('cats');settle()
            self.assertTrue(g.evaluate("HS.s.foes.find(e=>!e.trialMark).st==='glitch'"))
            select('cats');settle()
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Trial complete')
            self.assertEqual(self.cfg(g,'bagelBest'),3)
            select('Back to title',True)
            self.assertEqual(pg.evaluate("got.filter(m=>(m.type||'').startsWith('hub-achievement'))"),[])
            self.assertEqual(g.evaluate("localStorage.getItem(HS.HUB.key('headswap-run'))"),before)
            self.assertEqual(self.cfg(g,'found'),{})
            self.assertEqual(self.cfg(g,'time'),1)
            _,again=self.open(ctx=pg.context)
            self.assertEqual([self.cfg(again,k) for k in ('tsunamiBest','stampedeBest','crystalBest','crashBest','catfoodBest','growBest','bagelBest')],[3,3,1,2,3,1,3])
            _,other=self.open(ctx=pg.context,query='?hubProfile='+ID[::-1])
            self.assertEqual([self.cfg(other,k) for k in ('crystalBest','crashBest','catfoodBest','growBest','bagelBest')],[None,None,None,None,None])
            pg.context.close()

    def test_each_player_has_their_own_save(self):
        pg, g = self.open(); g.evaluate(FIGHT + "HS.cfg.best={1:77};HS.press")
        g.evaluate("HS.s.run.score=5;HS.enter({type:'repair'})")
        g.evaluate("HS.cfg.diff=0;HS.s.menu;HS.cards(['walk'],()=>{})")
        keys = pg.evaluate("Object.keys(localStorage).filter(k=>/headswap/.test(k)).sort()")
        self.assertEqual(keys, [f'switch-hub-save-v1:{ID}:headswap:{r}' for r in ('prefs', 'run')])
        _, again = self.open(ctx=pg.context); self.assertEqual(self.items(again)[0], 'Carry on')
        _, other = self.open(ctx=pg.context, query='?hubProfile=' + ID[::-1]); self.assertEqual(self.items(other)[0], 'Play')
        self.assertEqual(self.cfg(other, 'best'), {})

    def test_a_broken_player_link_saves_nothing(self):
        for query, host in (('?hubProfile=nope', '/switch/'), ('?hubProfile=' + ID, '/elsewhere/')):
            pg, g = self.open(query=query, host=host); g.evaluate(FIGHT)
            self.assertEqual(pg.evaluate("Object.keys(localStorage).filter(k=>/headswap/.test(k))"), [])

    def test_exit(self):
        pg, g = self.open(); g.evaluate(FIGHT); g.press('body', 'Escape')
        self.assertEqual(self.items(g)[-1], 'Exit to hub'); g.evaluate("HS.s.menu.items.at(-1).f()"); pg.wait_for_timeout(100)
        self.assertEqual(pg.evaluate("got.at(-1)"), {'action': 'focusBackButton'})

    def test_strangers_are_ignored(self):
        pg, g = self.open()
        g.evaluate("window.postMessage({type:'narbe-scan-settings-changed',settings:{scanInterval:5000}},'*')"); pg.wait_for_timeout(100)
        self.assertEqual(self.cfg(g, 'scan'), 3)

    def test_one_switch_enter_picks_and_space_pauses(self):
        pg, g = self.open(voice=dict(ttsEnabled=False)); g.evaluate('HS.manual=true')
        g.press('body', 'Space'); g.evaluate(TICK, 9); self.assertEqual(g.evaluate('HS.scan.i'), 0)
        self.assertIn('Paused', g.inner_text('#say')); pg.wait_for_timeout(100)
        g.press('body', 'Space'); g.evaluate(TICK, 5); self.assertEqual(g.evaluate('HS.scan.i'), 1); pg.wait_for_timeout(100)
        g.press('body', 'Enter'); self.assertEqual(g.evaluate('HS.s.menu.h'), 'One press, one move')

    def test_space_still_picks_with_the_brake_off(self):
        pg, g = self.open(dict(spaceBrake=False)); g.press('body', 'Space'); self.assertEqual(g.evaluate('HS.s.menu.h'), 'How hard?')

    def test_hub_repeated_switches_do_not_change_mode(self):
        """The hub's explicit two-switch setting outranks any recovery heuristic."""
        for key in ('Space', 'Enter'):
            pg,g=self.open(dict(autoScan=False),voice=dict(ttsEnabled=False));g.evaluate(FIGHT)
            # Exercise twenty valid choices in a single fight, without ending it early.
            # This is a test-only durable opponent; each press still uses real game rules.
            g.evaluate("""HS.cfg.hurt=0; HS.set('queue',[]);
                for(const f of HS.s.foes){f.hp=f.mhp=1000;f.stun=1000;f.st='walk'};HS.startPick()""")
            for i in range(20):
                old=g.evaluate('HS.scan.i'); turns=g.evaluate('HS.s.run.turns')
                g.evaluate('HS.noDebounce()'); g.press('body',key)
                self.assertIsNone(g.evaluate('HS.s.menu'), (key,i))
                if key=='Space':
                    self.assertEqual(g.evaluate('HS.s.run.turns'),turns)
                    self.assertNotEqual(g.evaluate('HS.scan.i'),old)
                else:
                    self.assertEqual(g.evaluate('HS.s.run.turns'),turns+1)
                    g.evaluate(TICK,5)
                    self.assertEqual(g.evaluate('HS.s.mode'),'pick')
                self.assertEqual(self.cfg(g,'sw'),2)
            self.assertFalse(pg.evaluate("S['narbe-scan-settings'].autoScan"))
            self.assertEqual(pg.evaluate("got.filter(m=>m.type==='narbe-scan-settings-changed')"),[])
            pg.context.close()

    def test_standalone_recovery_changes_mode_only_on_confirmation(self):
        for choice in ('keep','cancel','change'):
            c=self.b.new_context(viewport=dict(width=1200,height=720)); c.add_init_script(VOICEBOX)
            c.route('**/*',lambda r:r.fulfill(content_type='text/html',body=GAME))
            pg=c.new_page();pg.on('pageerror',lambda e:self.errors.append(str(e)))
            pg.goto('http://game.test/headswap/#test');g=pg.main_frame
            g.wait_for_function('!!window.HS');g.evaluate('HS.cfg.sw=2;HS.cfg.talk=0;HS.AID.wait=false;'+FIGHT)
            for _ in range(15): g.evaluate('HS.noDebounce()');g.press('body','Space')
            self.assertEqual(g.evaluate('HS.s.menu.h'),'Only using one switch?')
            self.assertEqual(self.items(g),['Keep two switches','Change to one switch'])
            self.assertEqual(g.evaluate('HS.scan.i'),0)
            if choice!='keep':
                g.evaluate(TICK,g.evaluate('HS.scan.t')+.05);self.assertEqual(g.evaluate('HS.scan.i'),1)
                g.evaluate('HS.noDebounce()');g.press('body','Space')
                self.assertEqual(g.evaluate('HS.s.menu.h'),'Change switch mode?')
                self.assertEqual(g.evaluate('HS.scan.i'),0)
                self.assertEqual(self.cfg(g,'sw'),2)
                if choice=='change':g.evaluate(TICK,g.evaluate('HS.scan.t')+.05)
            g.evaluate('HS.noDebounce()');g.press('body','Space')
            self.assertEqual((self.cfg(g,'sw'),g.evaluate('HS.s.mode')),(1 if choice=='change' else 2,'pick'))
            if choice=='change':
                g.evaluate('HS.noDebounce()');g.press('body','Space');self.assertEqual(g.evaluate('HS.s.mode'),'act')
            c.close()

    def test_restart_fight_requires_confirmation(self):
        pg,g=self.open(dict(autoScan=False),voice=dict(ttsEnabled=False));g.evaluate(FIGHT)
        def select(label):
            for _ in range(20):
                item=g.evaluate("HS.scan.list[HS.scan.i]?.n||HS.scan.list[HS.scan.i]")
                if item==label:g.evaluate('HS.noDebounce()');g.press('body','Enter');return
                g.evaluate('HS.noDebounce()');g.press('body','Space')
            self.fail(label)
        g.evaluate('HS.s.hero.hp=2');g.evaluate('HS.hud()');select('menu')
        before=g.evaluate('[HS.s.hero.hp,HS.s.run.tries,HS.s.run.turns,HS.s.run.score]')
        select('Restart this fight');self.assertEqual(g.evaluate('HS.s.menu.h'),'Restart this fight?')
        self.assertEqual(g.evaluate('HS.scan.i'),0)
        self.assertEqual(g.evaluate('[HS.s.hero.hp,HS.s.run.tries,HS.s.run.turns,HS.s.run.score]'),before)
        select('Keep this fight');self.assertEqual(g.evaluate('HS.s.menu.h'),'Paused')
        self.assertEqual(g.evaluate('[HS.s.hero.hp,HS.s.run.tries,HS.s.run.turns,HS.s.run.score]'),before)
        select('Restart this fight');select('Restart this fight')
        self.assertEqual(g.evaluate('HS.s.run.tries'),before[1]-1)
        self.assertEqual(g.evaluate('HS.s.hero.hp'),g.evaluate('HS.s.run.max'))
        pg.context.close()

    def test_hearts_have_a_name_only_in_a_fight(self):
        pg, g = self.open(); look = "(()=>{const h=document.querySelector('#hearts');return[h.getAttribute('aria-hidden'),h.getAttribute('aria-label')]})()"
        g.evaluate("HS.manual=true"); g.evaluate(TICK, .1); self.assertEqual(g.evaluate(look), ['true', 'Hearts'])
        g.evaluate(FIGHT); hidden, label = g.evaluate(look)
        self.assertEqual(hidden, 'false'); self.assertRegex(label, r'^\d+ of \d+ hearts$')

    def test_speech_and_waiting(self):
        pg, g = self.open(); u = g.evaluate("(()=>{const u=heard.at(-1);return[u.text,u.rate,u.volume]})()")
        self.assertEqual(u, ['Headswap. Punch robots. Rip their heads off. Wear them. Play.', 1.5, .5])
        g.evaluate("HS.manual=true"); g.evaluate(TICK, 9); self.assertEqual(g.evaluate('HS.scan.i'), 0)
        g.evaluate("speechSynthesis.cur.onend()"); g.evaluate(TICK, 5); self.assertEqual(g.evaluate("heard.at(-1).text"), 'How to play.')
        g.evaluate("heard.length=0;" + FIGHT); said = g.evaluate("heard.map(u=>u.text)")
        self.assertTrue(any('First contact' in t for t in said), said); self.assertRegex(said[-1], r'^\d+ hearts\. Punch\. Grunt')
        g.evaluate("HS.cfg.found={'boom+wave':1};HS.book(()=>{},0)"); t = g.evaluate("heard.at(-1).text")
        self.assertIn('Attack', t); self.assertIn('Not found yet', t); self.assertNotIn('?', t)
        n = g.evaluate("heard.length"); pg.evaluate("send('narbe-voice-settings',{ttsEnabled:false})"); pg.wait_for_timeout(100)
        g.evaluate("HS.help(0,()=>{})"); self.assertEqual(g.evaluate("heard.length"), n)

    def test_achievements(self):
        listed = json.loads((ROOT / 'hub.config.json').read_text(encoding='utf8'))['achievements']
        pg, g = self.open(); got = lambda: pg.evaluate("got.filter(m=>(m.type||'').startsWith('hub-achievement')).map(m=>m.achievementId||m.eventId+':'+m.occurrenceId)")
        g.evaluate(SEEN + "HS.manual=true;HS.newRun()"); self.assertEqual(got(), [])
        # An ordinary remix, then a secret one, worn as if just ripped
        g.evaluate("(()=>{const S=Object.keys(HS.SEC),[a,b]=S[0].split('+'),h=HS.s.hero;h.head=HS.headOf(a,'fire');h.head.n=3;HS.wear(HS.headOf(b,'fire'))})()"); pg.wait_for_timeout(100)
        name = g.evaluate("HS.s.hero.head.c"); self.assertEqual(got(), ['first-remix', 'secret-remix:' + name])
        for act, boss in enumerate(('cool-cat', 'eye-and-ear', 'dead-air')):
            pg.evaluate('got.length=0'); g.evaluate("a=>{const r=HS.s.run;r.act=a;r.diff=a;r.node={type:'boss'};HS.won()}", act); pg.wait_for_timeout(100)
            self.assertEqual(got(), [boss] + (['hard-to-beat'] if act == 2 else []))
        self.assertEqual(listed[-1]['progress']['target'], g.evaluate('Object.keys(HS.SEC).length'))
        ids = [a['id'] for a in listed]; self.assertEqual(len(set(ids)), 8)
        for i in ('first-rip', 'first-remix', 'cool-cat', 'eye-and-ear', 'dead-air', 'hard-to-beat'): self.assertIn(i, ids)
        # What this player found before counts when they come back; a launch without a player sends nothing
        pg, g = self.open(ctx=pg.context); pg.wait_for_timeout(100); self.assertEqual(got(), ['secret-remix:' + name])
        pg, g = self.open(query=''); g.evaluate(SEEN + "HS.manual=true;HS.newRun();HS.s.run.node={type:'boss'};HS.won()"); pg.wait_for_timeout(100); self.assertEqual(got(), [])

    def lend(self, pg, on=True):
        """The hub's enhanced voice, as in its app.js: refused while off, and a new line or cancel() ends the old one."""
        pg.evaluate("""on=>{window.hv={on,lines:[],cancels:0,cur:null};const drop=()=>{const c=hv.cur;hv.cur=null;if(c)c('cancelled')};
          window.SwitchHubSpeech={version:1,speak(w,t,d){if(!hv.on||w!==f.contentWindow)return false;drop();hv.lines.push(t);hv.cur=d;return true},
          cancel(w){if(w!==f.contentWindow||!hv.cur)return false;hv.cancels++;drop();return true}}}""", on)

    def test_the_hubs_enhanced_voice(self):
        pg, g = self.open(); g.evaluate("HS.manual=true;speechSynthesis.cur.onend();heard.length=0"); self.lend(pg)
        g.evaluate(TICK, 5); self.assertEqual(pg.evaluate("hv.lines"), ['How to play.']); self.assertEqual(g.evaluate("heard.length"), 0)
        g.evaluate(TICK, 9); self.assertEqual(g.evaluate('HS.scan.i'), 1)               # waits while the hub reads
        pg.evaluate("(()=>{const d=hv.cur;hv.cur=null;d('ended')})()"); g.evaluate(TICK, 4); self.assertEqual(g.evaluate('HS.scan.i'), 2)
        g.evaluate("HS.help(0,()=>{})"); self.assertEqual(pg.evaluate("hv.cancels"), 1)  # a new line stops the old one
        pg.evaluate("send('narbe-voice-settings',{ttsEnabled:false})"); pg.wait_for_timeout(100)
        self.assertEqual(pg.evaluate("[hv.cancels,hv.cur]"), [2, None]); n = pg.evaluate("hv.lines.length")
        g.evaluate("HS.help(1,()=>{})"); self.assertEqual([pg.evaluate("hv.lines.length"), g.evaluate("heard.length")], [n, 0])

    def test_a_fight_waits_for_its_banner(self):
        start = SEEN + "HS.manual=true;HS.newRun()"; mode = lambda: g.evaluate('HS.s.mode')
        pg, g = self.open(); self.lend(pg); g.evaluate(start); g.evaluate(TICK, 6)
        self.assertEqual(pg.evaluate("hv.lines.at(-1)"), 'First contact. Caelum streets'); self.assertEqual(mode(), 'wait')
        pg.evaluate("(()=>{const d=hv.cur;hv.cur=null;d('ended')})()"); g.evaluate(TICK, .1); self.assertEqual(mode(), 'pick')
        self.assertRegex(pg.evaluate("hv.lines.at(-1)"), 'Punch')
        g.evaluate(start); g.evaluate(TICK, 9); self.assertEqual(mode(), 'pick')          # a voice that never ends can't hold the game up
        for scan, voice in (dict(waitForSpeech=False), {}), ({}, dict(ttsEnabled=False)):  # nothing to wait for
            pg, g = self.open(scan, voice); self.lend(pg); g.evaluate(start); g.evaluate(TICK, 6); self.assertEqual(mode(), 'pick')

    def test_leaving_stops_the_hubs_voice(self):
        pg, g = self.open(); self.lend(pg); g.evaluate("HS.help(0,()=>{})"); self.assertTrue(pg.evaluate("!!hv.cur"))
        g.evaluate("dispatchEvent(new Event('pagehide'))"); self.assertEqual(pg.evaluate("[hv.cancels,hv.cur]"), [1, None])

    def test_the_browser_speaks_when_the_hub_voice_cannot(self):
        for name, change in (('off', 'hv.on=false'), ('missing', 'delete window.SwitchHubSpeech'), ('newer', 'SwitchHubSpeech.version=2'), ('broken', "SwitchHubSpeech.speak=()=>{throw Error('broken')};0")):
            with self.subTest(name):
                pg, g = self.open(); self.lend(pg); pg.evaluate(change); g.evaluate("heard.length=0;HS.help(0,()=>{})")
                self.assertEqual([g.evaluate("heard.length"), pg.evaluate("hv.lines")], [1, []]); pg.context.close()

    def test_offline_speech_uses_local_voice_without_changing_preference(self):
        for auto in (True, False):
            with self.subTest(auto=auto):
                query='?hubProfile='+ID+'&hubOffline=1&hubOfflineVersion='+'a'*64
                pg,g=self.open(dict(autoScan=auto,waitForSpeech=True),dict(voiceName='Cloud'),query=query)
                self.lend(pg)
                g.evaluate("""HS.manual=true;heard.length=0;
                    speechSynthesis.getVoices=()=>[{name:'Cloud',lang:'en-GB',localService:false},{name:'Other local',lang:'fr',localService:true},{name:'English local',lang:'en-GB',localService:true}];
                    HS.help(0,()=>{})""")
                self.assertEqual(g.evaluate("heard.at(-1).voice.name"),'English local')
                self.assertEqual(pg.evaluate("hv.lines"),[])
                self.assertEqual(pg.evaluate("S['narbe-voice-settings'].voiceName"),'Cloud')
                # A preferred local voice is respected; even a non-English one.
                pg.evaluate("send('narbe-voice-settings',{voiceName:'Other local'})")
                pg.wait_for_timeout(100)
                g.evaluate("HS.help(1,()=>{})")
                self.assertEqual(g.evaluate("heard.at(-1).voice.name"),'Other local')
                # No local voice: no cloud utterance or silent wait; menu text
                # and the live switch help remain accessible.
                g.evaluate("""speechSynthesis.getVoices=()=>[{name:'Cloud',lang:'en-GB',localService:false}];
                    heard.length=0;HS.help(0,()=>{})""")
                self.assertEqual(g.evaluate("heard.length"),0)
                self.assertEqual(pg.evaluate("hv.lines"),[])
                self.assertTrue(g.inner_text('#mt'))
                self.assertTrue(g.inner_text('#ms'))
                self.assertTrue(g.inner_text('#say span'))
                self.assertEqual(g.locator('#say').get_attribute('aria-live'),'polite')
                if auto:
                    before=g.evaluate('HS.scan.i')
                    g.evaluate(TICK,5)
                    self.assertNotEqual(g.evaluate('HS.scan.i'),before)
                else:
                    before=g.evaluate('HS.scan.i')
                    g.evaluate("HS.noDebounce();HS.press(1,true)")
                    self.assertNotEqual(g.evaluate('HS.scan.i'),before)
                pg.context.close()

    def test_parking(self):
        pg, g = self.open(dict(parking='auto', loopsBeforeParking=1), dict(ttsEnabled=False)); g.evaluate('HS.manual=true')
        self.assertEqual(g.evaluate('[HS.scan.parked,document.querySelectorAll(".it.on").length]'), [True, 0])
        go = lambda: g.evaluate("HS.noDebounce();HS.press(2)")
        g.evaluate(TICK, 9); self.assertTrue(g.evaluate('HS.scan.parked')); go(); self.assertEqual(g.evaluate('[HS.scan.parked,HS.scan.i]'), [False, 0])
        g.evaluate(TICK, 18); self.assertTrue(g.evaluate('HS.scan.parked'))
        g.evaluate(FIGHT); self.assertTrue(g.evaluate('HS.scan.parked')); g.evaluate('HS.tick(1/60);HS.render()'); go(); self.assertEqual(g.evaluate('HS.s.mode'), 'pick'); go(); self.assertEqual(g.evaluate('HS.s.mode'), 'act')
        pg, g = self.open(dict(parking='chosen'), dict(ttsEnabled=False)); g.evaluate('HS.manual=true'); go = lambda: g.evaluate("HS.noDebounce();HS.press(2)"); go()
        g.evaluate(TICK, 17.5); self.assertTrue(g.evaluate('HS.scan.blank')); g.evaluate(TICK, 3); self.assertEqual(g.evaluate('HS.scan.i'), 0)
        g.evaluate(TICK, 15.5); self.assertTrue(g.evaluate('HS.scan.blank')); go(); self.assertTrue(g.evaluate('HS.scan.parked'))

    def test_crowded_combat_badges_stay_separate(self):
        # The normal rendering path runs inside the same fake hub as the other
        # input tests. Cluster six real enemy types into the same area, as they
        # can do near the player. Include a shield and all countdown styles.
        for size in ((1200, 720), (860, 520), (390, 780)):
            pg, g = self.open(voice=dict(ttsEnabled=False), size=size)
            g.evaluate(FIGHT)
            result = g.evaluate("""()=>{
                HS.s.foes.splice(0);
                const W=HS.s.W,H=HS.s.Hh;
                const setup=[
                    ['walk','wind',2,1],['shoot','wind',4,2],
                    ['champ','wind',12,1],['medic','mend',3,1],
                    ['fast','glitch',0,1],['hop','wind',7,2]
                ];
                const fs=setup.map(([k,st,hp,left],i)=>{
                    const f=HS.spawn(k);
                    Object.assign(f,{x:W*.48+(i%3)*16,y:H*.67+Math.floor(i/3)*12,z:0,st,hp,wt:2,tm:st==='glitch'?HS.s.D.rec-left:2-left,open:i===1?1:0,turned:i===2});
                    return f;
                });
                // Keep the selected target valid after replacing the fixture foes.
                HS.startPick();
                const ctx=document.querySelector('#cv').getContext('2d');
                const badges=fs.flatMap(f=>HS.statBadges(ctx,f));
                const placed=HS.placeStatBadges(badges,W,H);
                const overlap=(a,b,x,y)=>Math.abs(a[x]-b[x])<(a.w+b.w)/2&&Math.abs(a[y]-b[y])<(a.h+b.h)/2;
                const count=(items,x,y)=>items.reduce((n,a,i)=>n+items.slice(i+1).filter(b=>overlap(a,b,x,y)).length,0);
                HS.render();
                return {
                    original:count(badges,'x','y'),after:count(placed,'cx','cy'),
                    total:placed.length,clipped:placed.filter(p=>p.cx-p.w/2<0||p.cy-p.h/2<0||p.cx+p.w/2>W||p.cy+p.h/2>H).length,
                    moved:placed.filter(p=>Math.hypot(p.cx-p.x,p.cy-p.y)>8).length
                }
            }""")
            with self.subTest(size=size, result=result):
                self.assertGreater(result['original'], 0)
                self.assertGreater(result['moved'], 0)
                self.assertEqual(result['total'], 12)
                self.assertEqual((result['after'],result['clipped']), (0,0))
            if SHOTS: pg.screenshot(path=f'{SHOTS}/crowded-{size[0]}.png')
            pg.context.close()

    def test_arcade_hud_geometry_and_overload(self):
        for size in ((1366, 768), (853, 426), (390, 780)):
            pg, g = self.open(dict(autoScan=False, waitForSpeech=False), voice=dict(ttsEnabled=False), size=size)
            g.evaluate(FIGHT)
            g.evaluate("HS.s.run.over=100;HS.hud()")
            pg.wait_for_timeout(100)
            with self.subTest(size=size):
                self.assertEqual(g.inner_text('#over-label'), 'Overload ready')
                self.assertTrue(g.evaluate("""() => {
                    const r = s => document.querySelector(s).getBoundingClientRect();
                    const p=r('#panel'),a=r('#stage'),h=r('#top'),o=r('#over'),l=r('#over-label'),q=r('#say'),c=r('#cur');
                    return h.bottom<=a.top+1 && a.bottom<=p.top+1 &&
                      o.width>60 && o.bottom<=p.bottom && l.bottom<=o.top+1 &&
                      q.bottom<=p.bottom+1 && c.right<=p.right &&
                      (c.bottom<=q.top+1 || c.right<=q.left+1) &&
                      document.documentElement.scrollWidth<=innerWidth;
                }"""))
                count = g.evaluate('HS.s.run.turns')
                g.evaluate("HS.noDebounce();HS.press(1,true)")
                self.assertEqual(g.evaluate('HS.s.run.turns'), count)
                g.evaluate("HS.s.run.over=37;HS.hud()")
                self.assertEqual(g.inner_text('#over-label'), 'Overload 37%')
            pg.context.close()

    def test_everything_fits_in_large_text(self):
        for size in ((1200, 720), (1024, 600), (860, 520), (390, 780)):
            for show in ({}, dict(largeText=True, highContrast=True, highlight='pink')):
                pg, g = self.open(show=show, size=size); name = f"{size[0]}{'-large' if show else ''}"
                shot = lambda n: SHOTS and (g.evaluate('HS.render()'), pg.screenshot(path=f'{SHOTS}/{n}-{name}.png'))
                over = lambda: g.evaluate("(()=>{const b=document.querySelector('#box'),r=b.getBoundingClientRect(),m=document.querySelector('#menu').getBoundingClientRect(),s=document.querySelector('#say').getBoundingClientRect(),p=document.querySelector('#panel').getBoundingClientRect();return HS.s.menu.h+' '+[Math.max(b.scrollHeight-b.clientHeight,Math.round(r.bottom-m.bottom),0),Math.max(0,Math.round(s.bottom-p.bottom))].join()})()")
                seen = [over()]; shot('title')
                g.evaluate("HS.manual=true;HS.s.menu.items.find(i=>i.n==='Remix book').f()")
                choose=lambda name:g.evaluate("n=>HS.s.menu.items.find(i=>i.n===n).f()",name)
                choose('Remix trials');seen.append(over());shot('trials')
                for trial in ('Sonic tsunami','Stampede','Crystal blade','System crash'):
                    choose(trial);seen.append(over())
                    choose('Hint');seen.append(over())
                    choose('Back');choose('Back')
                choose('More trials');seen.append(over());shot('more-trials')
                for trial in ('Cat food','Grow light','Everything bagel'):
                    choose(trial);seen.append(over())
                    choose('Hint');seen.append(over())
                    choose('Back');choose('Back')
                choose('Previous trials');seen.append(over())
                choose('Back');choose('Back')
                g.evaluate("HS.manual=true;HS.s.menu.items.find(i=>i.n==='Options').f()"); seen.append(over()); shot('options')
                for i in range(5): g.evaluate("i=>HS.help(i,()=>{})", i); seen.append(over())
                g.evaluate(FIGHT); shot('fight'); g.press('body', 'Escape'); seen.append(over()); shot('pause')
                bad = [s for s in seen if not s.endswith(' 0,0')]
                with self.subTest(name): self.assertEqual(bad, [])
                pg.context.close()

if __name__ == '__main__': unittest.main()
