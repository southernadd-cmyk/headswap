"""Makes cover.webp, the picture the hub shows, from the game's own title scene.
Usage: python tools/build_cover.py (needs playwright and pillow)"""
import io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.goto((root / 'headswap.html').as_uri() + '#test'); pg.evaluate('document.fonts.ready')
    pg.add_style_tag(content='''#top,#panel,#ms,#list{display:none!important}#app{display:block!important}
      #stage{height:100vh!important;margin:0!important;border-radius:0!important}#menu.title{align-items:flex-start!important;padding:44px 0 0 48px!important}
      #menu.title h1{font-size:132px!important;color:#ffe21f!important;-webkit-text-stroke:26px #15120f;paint-order:stroke fill;white-space:nowrap}''')
    pg.wait_for_timeout(300)
    pg.evaluate("HS.manual=true;HS.render()")
    Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(root / 'cover.webp', quality=90)
    b.close()
