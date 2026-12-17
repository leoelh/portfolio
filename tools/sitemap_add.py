"""Add blog posts missing from sitemap.xml, keeping post entries sorted by slug,
and date /blog/ and /fr/blog/ to the same day when any post is added.
Usage, from the repo root: python tools/sitemap_add.py [lastmod, default 2026-12-16]"""
import re, glob, sys
DATE = sys.argv[1] if len(sys.argv) > 1 else '2026-12-16'
s = open('sitemap.xml', encoding='utf-8').read()
blocks = re.findall(r'  <url>\n.*?  </url>\n', s, re.S)
have = {re.search(r'<loc>(.*?)</loc>', b).group(1) for b in blocks}
def block(f):
    h = open(f, encoding='utf-8').read()
    canon = re.search(r'<link rel="canonical" href="([^"]+)">', h).group(1)
    alts = re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">', h)
    assert [a[0] for a in alts] == ['en', 'fr', 'x-default'], f
    return canon, '  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n%s  </url>\n' % (canon, DATE, ''.join('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>\n' % a for a in alts))
new = [b for c, b in (block(f) for f in sorted(glob.glob('blog/*/index.html') + glob.glob('fr/blog/*/index.html'))) if c not in have]
slug = lambda b: re.search(r'<loc>.*?/blog/([^/]+)/</loc>', b)
posts = sorted([b for b in blocks if slug(b)] + new, key=lambda b: slug(b).group(1))
i = next(k for k, b in enumerate(blocks) if slug(b))
rest = [b for b in blocks if not slug(b)]
out = rest[:i] + posts + rest[i:]
# The blog indexes list the new posts, so they changed that day too.
if new:
    for k, b in enumerate(out):
        if re.search(r'<loc>https://mohamedelhayyany.com(/fr)?/blog/</loc>', b):
            out[k] = re.sub(r'<lastmod>[^<]*</lastmod>', '<lastmod>%s</lastmod>' % DATE, b)
open('sitemap.xml', 'w', encoding='utf-8', newline='\n').write(s[:s.index('  <url>')] + ''.join(out) + '</urlset>\n')
print('added', len(new), 'total', len(out))
