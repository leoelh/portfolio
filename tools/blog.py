"""Builds the blog post pages, the two blog indexes and the home page blog cards
from content/blog/*.md. See docs/BUILD.md.
Usage, from the repo root: python tools/blog.py . [slug ...]   (no slug = every post)"""
import re, sys, json, glob, os, html
sys.dont_write_bytecode = True  # no __pycache__ in tools/
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from seo_pages import set_card

ROOT = sys.argv[1]
ONLY = set(sys.argv[2:])
SITE = "https://mohamedelhayyany.com"
NBSP = "\u00a0"
MONTHS = {
    "en": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    "fr": ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
}
UI = {
    "en": dict(pre="", home="Home", blog="Blog", crumbs_label="Breadcrumb", related="Related", related_nav="Related"),
    "fr": dict(pre="/fr", home="Accueil", blog="Blog", crumbs_label="Fil d'Ariane", related="Voir aussi", related_nav="Voir aussi"),
}
# Link text for a "related" path that is not a case study (case studies use their own H1)
RELATED_NAMES = {"/work/": "Work", "/about/": "About", "/fr/work/": "Projets", "/fr/about/": "À propos"}


def parse(path):
    raw = open(path, encoding="utf-8").read().replace("\r\n", "\n")
    m = re.match(r"---\n(.*?)\n---\n(.*)", raw, re.S)
    meta = {}
    for line in m.group(1).split("\n"):
        k, v = line.split(":", 1)
        v = v.strip()
        if v.startswith('"') and v.endswith('"'):
            v = v[1:-1].replace('\\"', '"').replace("\\\\", "\\")
        if v.startswith("[") and v.endswith("]"):
            v = [x.strip() for x in v[1:-1].split(",")]
        meta[k.strip()] = v
    meta["order"] = int(meta["order"])
    return meta, m.group(2).strip("\n")


def inline(t):
    t = html.escape(t, quote=False).replace(NBSP, "&nbsp;")
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])", r"<em>\1</em>", t)
    t = re.sub(r"[\u0600-\u06FF]+(?:\s+[\u0600-\u06FF]+)*", lambda m: f'<span lang="ar">{m.group(0)}</span>', t)
    assert "*" not in t, t
    return t


def list_html(lines):
    """A list block: top-level "- " or "N. " items, and "   - " sub-items under the item before."""
    ordered = bool(re.match(r"\d+\. ", lines[0]))
    items = []
    for l in lines:
        if re.match(r" {2,}- ", l):
            items[-1][1].append(inline(l.strip()[2:]))
        else:
            m = re.match(r"(\d+)\. (.*)", l) if ordered else re.match(r"(- )(.*)", l)
            assert m, l
            items.append((inline(m.group(2)), [], m.group(1)))
    tag = "ol" if ordered else "ul"
    start = int(items[0][2]) if ordered else 1
    if ordered:
        assert [int(i[2]) for i in items] == list(range(start, start + len(items))), "numbering gap"
    open_tag = f'<{tag} start="{start}">' if start != 1 else f"<{tag}>"
    rows = []
    for text, subs, _ in items:
        if subs:
            rows.append(f"  <li>{text}\n    <ul>\n" + "\n".join(f"      <li>{x}</li>" for x in subs) + "\n    </ul>\n  </li>")
        else:
            rows.append(f"  <li>{text}</li>")
    return open_tag + "\n" + "\n".join(rows) + f"\n</{tag}>"


def body_html(md, title):
    blocks = [b for b in re.split(r"\n\s*\n", md) if b.strip()]
    assert blocks[0].strip().replace(NBSP, " ") == "# " + title.replace(NBSP, " "), (blocks[0], title)
    out = []
    for b in blocks[1:]:
        lines = b.strip().split("\n")
        if lines[0].startswith("## "):
            assert len(lines) == 1
            out.append(f"<h2>{inline(lines[0][3:])}</h2>")
        elif lines[0].strip() == "---":
            out.append("<hr>")
        elif re.match(r"(- |\d+\. )", lines[0]):
            out.append(list_html(lines))
        else:
            assert not lines[0].startswith("#"), lines[0]
            out.append(f"<p>{inline(' '.join(lines))}</p>")
    return "\n".join("          " + l if l else l for l in "\n".join(out).split("\n"))


def fmt_date(d, lang):
    y, m, day = d.split("-")
    return f"{int(day)} {MONTHS[lang][int(m) - 1]} {y}"


def plain(s):
    return s.replace("&nbsp;", " ").replace(NBSP, " ")


def ent(s):
    return html.escape(s, quote=False).replace(NBSP, "&nbsp;").replace('"', "&quot;")


def related_name(path):
    if path in RELATED_NAMES:
        return RELATED_NAMES[path]
    s = open(ROOT + path + "index.html", encoding="utf-8").read()
    return re.search(r"<h1>(.*?)</h1>", s, re.S).group(1).strip()


def load_all():
    posts = []
    for f in sorted(glob.glob(os.path.join(ROOT, "content/blog/*.md"))):
        meta, md = parse(f)
        meta["md"] = md
        meta["twin"] = "/" + meta["translation"].strip("/") + "/"
        meta["path"] = UI[meta["lang"]]["pre"] + f"/blog/{meta['slug']}/"
        posts.append(meta)
    return posts


def jsonld(p):
    ui = UI[p["lang"]]
    url = SITE + p["path"]
    data = {"@context": "https://schema.org", "@graph": [
        {"@type": "BlogPosting", "headline": plain(p["title"]), "description": plain(p["description"]),
         "inLanguage": p["lang"], "datePublished": p["date"],
         "author": {"@type": "Person", "name": p["author"], "url": SITE + "/"},
         "image": SITE + "/assets/og-image.jpg", "mainEntityOfPage": url, "keywords": p["tags"]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": ui["home"], "item": SITE + ui["pre"] + "/"},
            {"@type": "ListItem", "position": 2, "name": ui["blog"], "item": SITE + ui["pre"] + "/blog/"},
            {"@type": "ListItem", "position": 3, "name": plain(p["title"]), "item": url}]}]}
    body = json.dumps(data, ensure_ascii=False, indent=2)
    return '  <script type="application/ld+json">\n' + "\n".join("  " + l for l in body.split("\n")) + "\n  </script>\n"


def main_html(p):
    ui = UI[p["lang"]]
    pre = ui["pre"]
    o = []; a = o.append
    a('  <main id="main" class="page">')
    a('    <div class="wrap">')
    a(f'      <nav class="crumbs" aria-label="{ui["crumbs_label"]}">')
    a('        <ol>')
    a(f'          <li><a href="{pre}/">{ui["home"]}</a></li>')
    a(f'          <li><a href="{pre}/blog/">{ui["blog"]}</a></li>')
    a('        </ol>')
    a('      </nav>')
    a('      <article>')
    a('        <header class="post-head">')
    a(f'          <p class="eyebrow"><time datetime="{p["date"]}">{fmt_date(p["date"], p["lang"])}</time></p>')
    h1 = p["md"].split("\n", 1)[0]
    assert h1.startswith("# ")
    a(f'          <h1>{ent(h1[2:].strip())}</h1>')
    a('        </header>')
    a('        <div class="prose">')
    a(body_html(p["md"], p["title"]))
    a('        </div>')
    a('      </article>')
    a('    </div>')
    a(f'    <nav class="next-case wrap" aria-label="{ui["related_nav"]}">')
    a(f'      <a href="{p["related"]}"><span class="next-case__label">{ui["related"]}</span> <span class="next-case__title">{related_name(p["related"])}</span></a>')
    a('    </nav>')
    a('  </main>')
    return "\n".join(o)


def page(p):
    ui = UI[p["lang"]]
    base = open(f"{ROOT}{ui['pre']}/blog/index.html", encoding="utf-8").read()
    en = p["path"] if p["lang"] == "en" else p["twin"]
    fr = p["path"] if p["lang"] == "fr" else p["twin"]
    title = ent(p["title"]) + " | Mohamed Elhayyany"
    desc = ent(p["description"])
    s = base
    s = re.sub(r"<title>.*?</title>", lambda m: f"<title>{title}</title>", s)

    def meta(attr, val):
        nonlocal s
        s, n = re.subn(rf'(<meta {re.escape(attr)} content=")[^"]*(">)', lambda m: m.group(1) + val + m.group(2), s)
        assert n == 1, attr
    meta('name="description"', desc)
    meta('property="og:title"', title)
    meta('property="og:description"', desc)
    meta('name="twitter:title"', title)
    meta('name="twitter:description"', desc)
    meta('property="og:url"', SITE + p["path"])
    meta('property="og:type"', "article")
    s, n = re.subn(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{SITE}{p["path"]}">', s); assert n == 1
    for h, u in (("en", en), ("fr", fr), ("x-default", en)):
        s, n = re.subn(rf'<link rel="alternate" hreflang="{h}" href="[^"]*">', f'<link rel="alternate" hreflang="{h}" href="{SITE}{u}">', s); assert n == 1
    s, n = re.subn(r'(<a class="lang-switch" href=")[^"]*(")', lambda m: m.group(1) + p["twin"] + m.group(2), s); assert n == 1
    s, n = re.subn(r'(<a href="[^"]*/blog/") aria-current="page"', r"\1", s); assert n == 1
    tags = "".join(f'  <meta property="article:tag" content="{ent(t)}">\n' for t in p["tags"])
    s = s.replace('  <meta property="og:site_name"', f'  <meta property="article:published_time" content="{p["date"]}">\n{tags}  <meta property="og:site_name"', 1)
    s = re.sub(r'  <script type="application/ld\+json">.*?</script>\n', "", s, flags=re.S)
    s = s.replace('\n  <meta name="color-scheme"', "\n" + jsonld(p) + '  <meta name="color-scheme"', 1)
    s, n = re.subn(r'  <main id="main".*?</main>', lambda m: main_html(p), s, flags=re.S); assert n == 1
    s = set_card(s, p["path"], plain(p["title"]))
    out = ROOT + p["path"] + "index.html"
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8", newline="\n").write(s)
    print("wrote", p["path"])


def card(p, h, desc=True):
    # The home page cards are title and date only; the blog indexes keep the description.
    return "\n".join([
        '        <li class="card card--link post-card">',
        f'          <time datetime="{p["date"]}">{fmt_date(p["date"], p["lang"])}</time>',
        f'          <{h}><a class="card__stretch" href="{p["path"]}">{ent(p["title"])}</a></{h}>']
        + ([f'          <p>{ent(p["description"])}</p>'] if desc else []) + ['        </li>'])


def index_page(lang, posts):
    ui = UI[lang]
    path = f"{ROOT}{ui['pre']}/blog/index.html"
    s = open(path, encoding="utf-8").read()
    o = ['  <main id="main" class="page">', '    <div class="wrap">',
         f'      <nav class="crumbs" aria-label="{ui["crumbs_label"]}">', '        <ol>',
         f'          <li><a href="{ui["pre"]}/">{ui["home"]}</a></li>',
         f'          <li aria-current="page">{ui["blog"]}</li>', '        </ol>', '      </nav>',
         '      <header class="cs-head">', '        <h1>Blog</h1>', '      </header>',
         '      <ul class="grid grid--2 post-list">']
    o += [card(p, "h2") for p in posts]
    o += ['      </ul>', '    </div>', '  </main>']
    s, n = re.subn(r'  <main id="main".*?</main>', lambda m: "\n".join(o), s, flags=re.S); assert n == 1
    url = SITE + ui["pre"] + "/blog/"
    data = {"@context": "https://schema.org", "@graph": [
        {"@type": "Blog", "name": "Blog", "url": url, "inLanguage": lang,
         "author": {"@type": "Person", "name": "Mohamed Elhayyany", "url": SITE + "/"},
         "blogPost": [{"@type": "BlogPosting", "headline": plain(p["title"]), "url": SITE + p["path"], "datePublished": p["date"]} for p in posts]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": ui["home"], "item": SITE + ui["pre"] + "/"},
            {"@type": "ListItem", "position": 2, "name": ui["blog"], "item": url}]}]}
    body = json.dumps(data, ensure_ascii=False, indent=2)
    ld = '  <script type="application/ld+json">\n' + "\n".join("  " + l for l in body.split("\n")) + "\n  </script>\n"
    s = re.sub(r'  <script type="application/ld\+json">.*?</script>\n', "", s, flags=re.S)
    s = s.replace('\n  <meta name="color-scheme"', "\n" + ld + '  <meta name="color-scheme"', 1)
    open(path, "w", encoding="utf-8", newline="\n").write(s)
    print("wrote", ui["pre"] + "/blog/")


def home_cards(lang, posts):
    ui = UI[lang]
    path = f"{ROOT}{ui['pre']}/index.html"
    s = open(path, encoding="utf-8").read()
    new = '      <ul class="grid grid--3">\n' + "\n".join(card(p, "h3", desc=False) for p in posts[:3]) + '\n      </ul>\n    </section>'
    s, n = re.subn(r'(aria-labelledby="blog-h">.*?</div>\n)      <ul class="grid[^"]*">.*?</ul>\n    </section>',
                   lambda m: m.group(1) + new, s, flags=re.S)
    assert n == 1
    open(path, "w", encoding="utf-8", newline="\n").write(s)
    print("wrote home cards", ui["pre"] + "/")


if __name__ == "__main__":
    posts = load_all()
    slugs = {p["slug"] for p in posts}
    for p in posts:
        assert p["twin"].rstrip("/").split("/")[-1] in slugs, p["twin"]
        if not ONLY or p["slug"] in ONLY:
            page(p)
    if not ONLY:
        for lang in ("en", "fr"):
            mine = sorted([p for p in posts if p["lang"] == lang], key=lambda p: p["order"])
            assert [p["order"] for p in mine] == list(range(1, len(mine) + 1))
            index_page(lang, mine)
            home_cards(lang, mine)
