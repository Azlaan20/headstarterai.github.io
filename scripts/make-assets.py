"""Generate the Open Graph image from the built site. The CV PDF is typeset separately in LaTeX.
Run after `astro build` with the site served locally (see docs/development.md)."""
import os, sys
from playwright.sync_api import sync_playwright
BASE = os.environ.get('SITE', 'http://localhost:4321/headstarterai.github.io/')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(bypass_csp=True)  # the script injects a style for the image crop
    pg = ctx.new_page(); pg.set_viewport_size({'width': 1200, 'height': 630})
    pg.goto(BASE); pg.wait_for_timeout(3500)
    pg.add_style_tag(content='.site-header,.readout,.cta,.hello,.sub{display:none!important}.hero{min-height:630px!important;padding:0!important;display:flex!important;align-items:center!important}')
    pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(ROOT, 'public/media/site/og.jpg'), type='jpeg', quality=85)
    b.close()
print('og.jpg written')
