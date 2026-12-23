"""Makes headswap-source/favicon.svg, apple-touch-icon.png and share.png from the game's own art.
Usage: python tools/build_icons.py (needs playwright), then python headswap-source/build.py"""
import base64, json, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
raw = base64.b64decode(json.loads((root / 'headswap-source/data.json').read_text(encoding='utf8'))['art']['Blit'])
px = lambda x, y: raw[12 + ((y * 32 + x) >> 2)] >> (6 - 2 * (x & 3)) & 3
col = lambda c: '#%02x%02x%02x' % tuple(raw[c * 3:c * 3 + 3])
X, Y, N, MOUTH = 4, 8, 24, 15      # Blit's grin: the lettering above row 15 is left out, being too small to read
back, runs = px(31, 0), {}
for y in range(MOUTH, Y + N):
    x = X
    while x < X + N:
        c, e = px(x, y), x
        while e < X + N and px(e, y) == c: e += 1
        if c != back: runs[c] = runs.get(c, '') + f'M{x - X} {y - Y}h{e - x}v1h-{e - x}z'
        x = e
art = f'<path fill="{col(back)}" d="M0 0h{N}v{N}H0z"/>' + ''.join(f'<path fill="{col(c)}" d="{d}"/>' for c, d in sorted(runs.items()))
svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="13" fill="#ffc21a" stroke="#15120f" stroke-width="4"/>'
       '<rect x="7" y="7" width="50" height="50" rx="6" fill="#15120f"/>'
       f'<svg x="9" y="9" width="46" height="46" viewBox="0 0 {N} {N}" shape-rendering="crispEdges">{art}</svg></svg>\n')
(root / 'headswap-source/favicon.svg').write_text(svg, encoding='utf8', newline='\n')
data = lambda kind, b: f'data:{kind};base64,' + base64.b64encode(b).decode()
with sync_playwright() as p:
    b = p.chromium.launch()
    def shot(w, h, html, name):
        pg = b.new_page(viewport={'width': w, 'height': h}); pg.set_content('<style>body{margin:0;overflow:hidden}img{display:block}</style>' + html); pg.wait_for_timeout(200); pg.screenshot(path=str(root / name)); pg.close()
    shot(180, 180, f'<body style="background:#ffc21a"><img width=180 height=180 src="{data("image/svg+xml", svg.encode())}">', 'apple-touch-icon.png')
    shot(1200, 630, f'<img width=1200 height=675 style="margin-top:-45px" src="{data("image/webp", (root / "cover.webp").read_bytes())}">', 'share.png')
    b.close()
