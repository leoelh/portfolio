"""Shared helpers: the list of site pages and each page's share card (url, alt text)."""
import subprocess, re, html, os
SUFFIX = " | Mohamed Elhayyany"
def pages(root="."):
    fs = sorted(f for f in subprocess.check_output(['git', 'ls-files', '-co', '--exclude-standard', '*.html'], cwd=root, text=True).split()
                if not f.startswith(('_baseline', '_deploy', '_crashtest', 'reference', 'tools')) and f != '404.html')
    out = []
    for f in fs:
        s = open(os.path.join(root, f), encoding='utf-8').read()
        t = html.unescape(re.search(r'<title>(.*?)</title>', s).group(1))
        card = t[len("Mohamed Elhayyany | "):] if t.startswith("Mohamed Elhayyany | ") else t[:-len(SUFFIX)]
        assert card and not t.startswith(SUFFIX)
        path = '/' + os.path.dirname(f).replace('\\', '/') + '/' if os.path.dirname(f) else '/'
        lang = 'fr' if path.startswith('/fr/') else 'en'
        rest = path[3:] if lang == 'fr' else path
        slug = rest.strip('/').replace('/', '-') or 'home'
        out.append(dict(file=f, path=path, lang=lang, title=card, img=f"{lang}-{slug}.jpg"))
    return out


SITE = "https://mohamedelhayyany.com"
OLD = SITE + "/assets/og-image.jpg"


def card_url(path):
    lang = 'fr' if path.startswith('/fr/') else 'en'
    rest = path[3:] if lang == 'fr' else path
    return f"{SITE}/assets/og/{lang}-{rest.strip('/').replace('/', '-') or 'home'}.jpg"


def card_alt(title, lang):
    t = html.escape(title, quote=True).replace('\u00a0', '&nbsp;')
    if lang == 'fr':
        return f"Une carte claire intitulée {t}, avec un portrait rond de Mohamed Elhayyany, son nom et l'adresse mohamedelhayyany.com"
    return f"A light card titled {t}, with a round portrait of Mohamed Elhayyany, his name and the address mohamedelhayyany.com"


def set_card(s, path, title):
    """Point og:image, twitter:image, both alts and any JSON-LD image at the page's own card."""
    lang = 'fr' if path.startswith('/fr/') else 'en'
    url, alt = card_url(path), card_alt(title, lang)
    for attr, val in (('property="og:image"', url), ('name="twitter:image"', url),
                      ('property="og:image:alt"', alt), ('name="twitter:image:alt"', alt)):
        s, n = re.subn(rf'(<meta {re.escape(attr)} content=")[^"]*(">)', lambda m: m.group(1) + val + m.group(2), s)
        assert n == 1, (path, attr)
    s = s.replace(f'"image": "{OLD}"', f'"image": "{url}"')
    return s
