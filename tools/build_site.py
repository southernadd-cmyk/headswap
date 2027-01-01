"""Assemble exactly the Headswap GitHub Pages release and its offline snapshot."""
import pathlib
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
RUNTIME = ('index.html', 'cover.webp', 'share.png', 'apple-touch-icon.png',
           'favicon.svg', 'hub.config.json', 'CREDITS.md', 'licences')

def build_site(site):
    site = pathlib.Path(site)
    site.mkdir(parents=True)
    shutil.copyfile(ROOT / 'headswap.html', site / 'index.html')
    shutil.copyfile(ROOT / 'headswap-source/favicon.svg', site / 'favicon.svg')
    for name in RUNTIME[1:]:
        if name == 'favicon.svg':
            continue
        src = ROOT / name
        if src.is_dir():
            shutil.copytree(src, site / name)
        else:
            shutil.copyfile(src, site / name)
    shutil.copyfile(ROOT / 'offline-worker.js', site / 'offline-worker.js')
    subprocess.run(['node', str(ROOT / 'tools/generate-offline-manifest.cjs'), str(site),
                    'headswap', *RUNTIME], check=True)

if __name__ == '__main__':
    build_site(sys.argv[1] if len(sys.argv) > 1 else 'site')
