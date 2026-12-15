"""End-to-end checks against a served build.
Checks every route from the sitemap: HTTP status, broken internal links and
assets, console errors, horizontal overflow at 390 px, axe-core WCAG 2.1 AA,
and the interactive filters. Writes tests/results/e2e.json.
Usage: SITE=http://localhost:4321/headstarterai.github.io/ python3 tests/e2e.py
"""
import json, os, re, sys, urllib.request
from urllib.parse import urljoin, urlparse
from playwright.sync_api import sync_playwright

SITE = os.environ.get('SITE', 'http://localhost:4321/headstarterai.github.io/')
ROOT = os.path.dirname(os.path.abspath(__file__))
AXE = open(os.path.join(ROOT, '..', 'node_modules', 'axe-core', 'axe.min.js')).read()

def fetch(url):
    try:
        with urllib.request.urlopen(url) as r: return r.status, r.read()
    except urllib.error.HTTPError as e: return e.code, b''

sm_index = fetch(SITE + 'sitemap-index.xml')[1].decode()
pages = []
for sm in re.findall(r'<loc>(.*?)</loc>', sm_index):
    path = urlparse(sm).path
    body = fetch(urljoin(SITE, path))[1].decode()
    pages += [urlparse(u).path for u in re.findall(r'<loc>(.*?)</loc>', body)]
origin = '{0.scheme}://{0.netloc}'.format(urlparse(SITE))
pages = sorted(set(pages))
report = {'pages': len(pages), 'status': {}, 'broken': [], 'console': {}, 'overflow': [], 'axe': {}, 'interactions': {}}
checked = set()

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for width in (1440, 390):
        ctx = b.new_context(viewport={'width': width, 'height': 900})
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'GL Driver' not in m.text else None)
        for path in pages:
            errs.clear()
            resp = pg.goto(origin + path, wait_until='load')
            pg.wait_for_timeout(700)
            report['status'][path] = resp.status
            if width == 1440:
                links = pg.eval_on_selector_all('a[href], img[src], link[href], script[src], source[srcset]',
                    "els => els.map(e => e.getAttribute('href') || e.getAttribute('src') || e.getAttribute('srcset'))")
                for l in links:
                    if not l or l.startswith(('mailto:', '#', 'data:')): continue
                    u = urljoin(origin + path, l).split('#')[0]
                    if not u.startswith(origin) or u in checked: continue
                    checked.add(u)
                    st, _ = fetch(u)
                    if st != 200: report['broken'].append({'page': path, 'url': u, 'status': st})
                pg.add_script_tag(content=AXE)
                res = pg.evaluate("async () => (await axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']})).violations.map(v => ({id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes[0].target.join(' ')}))")
                if res: report['axe'][path] = res
            else:
                ov = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                if ov > 1: report['overflow'].append({'page': path, 'px': ov})
            if errs: report['console'][f'{path}@{width}'] = errs[:3]
        ctx.close()

    # interactions
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.goto(SITE + 'projects/?cat=Biomedical'); pg.wait_for_timeout(300)
    report['interactions']['projects_cat_param'] = pg.inner_text('[data-count]')
    pg.goto(SITE + 'projects/'); pg.fill('input[name=q]', 'kalman'); pg.wait_for_timeout(200)
    report['interactions']['projects_search_kalman'] = pg.inner_text('[data-count]')
    pg.goto(SITE + 'certifications/'); pg.check('input[name=verified]', force=True); pg.wait_for_timeout(200)
    report['interactions']['certs_verified_only'] = pg.inner_text('[data-count]')
    pg.goto(SITE + 'github/'); pg.select_option('select[name=lang]', 'Python'); pg.wait_for_timeout(200)
    report['interactions']['github_python'] = pg.inner_text('[data-count]')
    pg.goto(SITE + 'journey/'); pg.click('[data-step="4"]')
    report['interactions']['journey_step_singapore_active'] = pg.evaluate("document.querySelector('[data-pin=singapore]').classList.contains('active')")
    pg.goto(SITE + 'lab/pid-motor/'); pg.wait_for_timeout(500); pg.click('[data-preset="60,40,2.5"]'); pg.wait_for_timeout(300)
    report['interactions']['pid_tuned_overshoot'] = pg.inner_text('[data-stat=over]')
    pg.goto(SITE + 'lab/fmcw-radar/'); pg.wait_for_timeout(500)
    report['interactions']['radar_detected'] = pg.inner_text('[data-stat=det]')
    pg.keyboard.press('Tab'); report['interactions']['first_tab_is_skip_link'] = pg.evaluate("document.activeElement.textContent.trim()")
    pg.goto(SITE + 'contact/'); pg.click('button[type=submit]'); pg.wait_for_timeout(200)
    report['interactions']['contact_empty_submit'] = pg.inner_text('[data-status]')
    st, _ = fetch(SITE + 'does-not-exist/')
    report['interactions']['unknown_url_status'] = st
    b.close()

os.makedirs(os.path.join(ROOT, 'results'), exist_ok=True)
json.dump(report, open(os.path.join(ROOT, 'results', 'e2e.json'), 'w'), indent=2)
bad = [s for s in report['status'].values() if s != 200]
print(json.dumps({k: v for k, v in report.items() if k != 'status'}, indent=1)[:6000])
print('non-200 pages:', bad)
