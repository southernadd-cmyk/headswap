"""Makes cover.webp, the picture the hub shows, from the game's own title scene.
The hub crops the sides and puts genre tags along the top, so the robot is in the middle and the title at the bottom.
Usage: python tools/build_cover.py [number from 0 to 1 that chooses the head] (needs playwright and pillow)"""
import io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
head = float(sys.argv[1]) if len(sys.argv) > 1 else .1
out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else root / 'cover.webp'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 2800, 'height': 720})
    pg.add_init_script(f'Math.random=()=>{head}')
    pg.goto((root / 'headswap.html').as_uri() + '#test'); pg.evaluate('document.fonts.ready')
    pg.add_style_tag(content='''#top,#panel,#ms,#list{display:none!important}#app{display:block!important}
      #stage{height:100vh!important;margin:0!important;border-radius:0!important}
      #menu.title h1{position:fixed;left:1488px;width:1280px;bottom:26px;margin:0!important;text-align:center;font-size:138px!important;line-height:1!important;color:#ffe21f!important;-webkit-text-stroke:30px #15120f;paint-order:stroke fill;white-space:nowrap}''')
    pg.wait_for_timeout(300)
    pg.evaluate("HS.manual=true;for(let i=0;i<130;i++)HS.tick(1/60);HS.render()")
    Image.open(io.BytesIO(pg.screenshot(clip={'x': 1488, 'y': 0, 'width': 1280, 'height': 720}))).convert('RGB').save(out, quality=90)
    b.close()
