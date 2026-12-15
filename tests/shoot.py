"""Screenshot pages at desktop, tablet and mobile widths.

Usage: python3 tests/shoot.py OUTDIR path1 path2 ... [--widths 1440,834,390] [--full]
Paths are relative to the site root, e.g. "" or "projects/".
"""
import sys, os
from playwright.sync_api import sync_playwright

BASE = os.environ.get('SITE', 'http://localhost:4321/headstarterai.github.io/')
args = sys.argv[1:]
out = args.pop(0)
widths = [1440, 834, 390]
full = False
if '--widths' in args:
    i = args.index('--widths'); widths = [int(w) for w in args[i + 1].split(',')]; del args[i:i + 2]
if '--full' in args:
    args.remove('--full'); full = True
os.makedirs(out, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    for w in widths:
        ctx = b.new_context(viewport={'width': w, 'height': 900 if w > 500 else 844}, device_scale_factor=1)
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        for path in args:
            page.goto(BASE + path, wait_until='load')
            page.wait_for_timeout(1800)
            name = (path.strip('/').replace('/', '_') or 'home') + f'_{w}.jpg'
            page.screenshot(path=os.path.join(out, name), full_page=full, type='jpeg', quality=70)
        if errors:
            print(w, 'ERRORS:', errors[:5])
        ctx.close()
    b.close()
print('done')
