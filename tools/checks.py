"""Site checks for every page. Usage, from the repo root: python tools/checks.py"""
import re, json, glob, os, struct, html
files = sorted(f for f in glob.glob('**/*.html', recursive=True) if not f.startswith(('tools', 'node_modules')))
sm = open('sitemap.xml', encoding='utf-8').read()
smurls = dict((m.group(1), m.group(2)) for m in re.finditer(r'<loc>(.*?)</loc>(.*?)</url>', sm, re.S))
SITE = 'https://mohamedelhayyany.com'
# Known and accepted: the Wel'blane flow image link opens a file on this site
# (rel="noopener" only, hint in its aria-label).
KNOWN = {('fr/work/welblane-funnel/index.html', 'newtab'), ('work/welblane-funnel/index.html', 'newtab')}
errs = []
def jpg_size(p):
    b = open(p, 'rb').read(); i = 2
    while i < len(b):
        if b[i] != 0xFF: i += 1; continue
        m = b[i+1]
        if m in (0xC0, 0xC2): return struct.unpack('>HH', b[i+5:i+9])[::-1], len(b)
        i += 2 + struct.unpack('>H', b[i+2:i+4])[0]
def err(f, msg):
    if (f.replace('\\', '/'), msg.split(' ')[0]) not in KNOWN: errs.append((f, msg))
for f in files:
    raw = open(f, 'rb').read(); s = raw.decode('utf-8')
    if raw[:3] == b'\xef\xbb\xbf': err(f, 'BOM')
    if '\u00a0' in s: err(f, 'raw nbsp')
    if re.search('[\u2014\u2013]|&mdash;|&ndash;', s): err(f, 'dash')
    if '\u00c2' in s or '\u00e2\u20ac' in s: err(f, 'mojibake')
    if len(re.findall(r'<h1[ >]', s)) != 1: err(f, 'h1 count')
    if not s.lstrip().lower().startswith('<!doctype html>') or not re.search(r'<head>\s*<meta charset="utf-8">', s): err(f, 'charset/doctype')
    for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try: json.loads(j)
        except Exception as e: err(f, 'jsonld ' + str(e))
    for h in re.findall(r'(?:href|src)="(/[^"#?]*)', s):
        p = h.lstrip('/')
        if not (os.path.isfile(p) or os.path.isfile(os.path.join(p, 'index.html'))): err(f, 'broken ' + h)
    for a in re.findall(r'<a [^>]*target="_blank"[^>]*>.*?</a>', s, re.S):
        if 'noopener noreferrer' not in a or ('sr-only' not in a and 'aria-label' not in a): err(f, 'newtab ' + a[:60])
    for a in re.findall(r'<a [^>]*href="https?://[^"]*"[^>]*>', s):
        if 'target="_blank"' not in a: err(f, 'ext-no-newtab ' + a[:70])
    for t in re.findall(r'<meta [^>]*content="([^"]*)"', s):
        if not t.strip(): err(f, 'empty meta content')
    if f == '404.html': continue
    d = re.search(r'<meta name="description" content="([^"]*)">', s).group(1)
    if re.search(r'<meta property="og:description" content="([^"]*)">', s).group(1) != d: err(f, 'og:description')
    canon = re.search(r'<link rel="canonical" href="([^"]+)">', s).group(1)
    if re.search(r'<meta property="og:url" content="([^"]+)">', s).group(1) != canon: err(f, 'og:url')
    if canon not in smurls: err(f, 'not-in-sitemap'); continue
    alts = re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">', s)
    if alts != re.findall(r'hreflang="([^"]+)" href="([^"]+)"', smurls[canon]): err(f, 'hreflang-vs-sitemap')
    twin = dict(alts)['fr' if not f.startswith('fr') else 'en']
    tf = twin[len(SITE)+1:] + 'index.html'
    if not os.path.isfile(tf) or canon not in open(tf, encoding='utf-8').read(): err(f, 'twin-not-reciprocal')
    img = re.search(r'<meta property="og:image" content="([^"]+)">', s).group(1)
    ip = img[len(SITE)+1:]
    if img != re.search(r'<meta name="twitter:image" content="([^"]+)">', s).group(1) or not os.path.isfile(ip): err(f, 'card ' + img); continue
    (w, h), n = jpg_size(ip)
    if (w, h) != (1200, 630) or n > 300*1024: err(f, 'card-size %sx%s %s' % (w, h, n))
nonpage = set(smurls) - {re.search(r'<link rel="canonical" href="([^"]+)">', open(f, encoding='utf-8').read()).group(1) for f in files if f != '404.html'}
if nonpage: errs.append(('sitemap', 'urls without a page: %s' % nonpage))
print(len(files), 'files;', len(smurls), 'sitemap urls')
print('\n'.join(map(str, errs)) or 'ALL CHECKS PASSED (known: Blog/Contact titles shared by EN and FR, Welblane image link)')
