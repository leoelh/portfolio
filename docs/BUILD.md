# Build tooling

Nothing here is served. `tools/` is beside the site, not part of it.

---

## The link preview card is drawn, not photographed (STEP 42)

> **Per-page cards (redesign SEO pass).** Every page of the new site now
> has its own card in `assets/og/<lang>-<page>.jpg`, drawn by the same
> script in batch mode. The palette constants now hold the current light
> tokens (off white ground, charcoal text, coral rule). Each card is the
> page title in Inter Tight 700, set large and centred across the full
> width (it may run outside the centre square), a 56x5 coral rule above
> it, faint grid paper, and one row at the bottom: an 88px coral disc with
> the portrait, then "Mohamed Elhayyany" and the domain. That row is
> centred and stays inside the square (x 415 to 785), so a WhatsApp square
> crop still shows who the card is from. The title steps down from 72px
> until it fits three lines.
>
> To rebuild, write a UTF-8 JSON list of `{ "title": "...", "out":
> "en-home.jpg" }` and run, from the repository root:
> ```
> powershell -ExecutionPolicy Bypass -File tools\build-og-image.ps1 -Manifest <list.json> -OutDir <folder outside the repo>
> ```
> then copy the JPGs into `assets/og/` with a non-PowerShell tool (the
> project never writes its files from PowerShell). Inter Tight 400, 600
> and 700 are in `tools/fonts/`, fetched once with the same old Android
> user agent trick described below.
>
> `assets/og-image.jpg` is the old single card. It still shows the
> previous beige palette and is now used only by `404.html`. The section
> below describes that card's geometry.

`og:image` and `twitter:image` pointed at `portrait.jpg`, a 928x1152
photograph. **Every app that renders a link preview crops to its own
shape**, so WhatsApp, LinkedIn and Instagram were each cutting the head
somewhere different. `assets/og-image.jpg` replaces it: 1200x630, the
site's own palette, Inter at the weights the page uses,
46KB at quality 90 against a 300KB ceiling.

**The middle 630x630 is the real canvas, and that is the whole design
constraint.** Instagram and several others crop a preview to a square, so
anything outside `x 285..915` is lost. Everything that matters is inside
it, and inset a further 60px, so the content clears 60px of every edge of
the CARD and of the SQUARE. Outside the square is background and one soft
bloom, which has nothing in it a crop can cut in half.

**It is stacked and centred, not portrait-left and text-right.** The split
was built and measured first: inside 630px the text column came out at
276px, which set the role title at 17px, and the content then ran edge to
edge in the square crop, which is the one crop the margin exists to
survive. Stacking gives every line the full 510px measure. Top to bottom:
a 200px disc holding the portrait, the two-line wordmark at Inter 800 with
the page's own -0.03em tracking, the yellow rule, the role title, the
domain.

**The portrait is `portrait-cutout.png` clipped to a circle**, framed from
measured alpha: the hair starts at y=41, the head is widest around y=250
to 300, the chin is near y=580 and the shoulders are full width by y=820.
The crop square is 950px at `cx 535`, top at `y -92`, which puts the hair
about 14% down the disc and stops well above y=1249 where the asset is a
hard crop. The disc is `--surface`, a shade lighter than the page, so what
shows around the head reads as a tile.

**The accent is a 56x5 rule and nothing else.** When this was written the
accent on the card was the yellow, 1.18:1 on the beige, which is why it
was never a foreground anywhere on the site and why a social card was the
last place to make an exception. **Coral is 3.11:1 on the new ground and
could carry the role title**, so when the card is regenerated that is a
live choice rather than a closed one. The 56x5 rule is still the better
answer: a coral title on a card that is cropped four different ways is a
second thing competing with the name.

**The title carries the ampersand and the meta tags spell out "and".**
That is not drift: the `<head>` exception is for tags read as prose, and
the card is a brand surface like the sidebar blurb. The line break is set
by hand, because greedy wrapping leaves the `&` dangling at the end of
line one.

### Regenerating it
```
powershell -ExecutionPolicy Bypass -File tools\build-og-image.ps1
```
Add `-PreviewDir <folder>` to also write the full card and the centre
square crop, which is what to look at before shipping a change.

**Inter is not installed on Windows and the script needs it at build
time**, so `tools/fonts/` holds Inter 400, 500, 700 and 800 as TTF. They
are fetched once from Google Fonts if missing and are **build-time only**:
nothing is served from there, and the page still loads Inter from Google
Fonts itself. The fetch uses an old Android user agent deliberately, which
is what makes the API return plain TTF; a modern one returns woff2 and an
MSIE one returns eot, and WPF reads neither.

## Publishing a new batch of blog posts

The blog pages are generated from `content/blog/*.md` (front matter:
title, slug, lang, translation, description, date, order, author, tags,
related). Run everything from the repo root, on the batch branch:

1. `python tools/blog.py .` builds every post page, both blog indexes
   (sorted by `order`) and the three home page cards (orders 1 to 3).
   Rebuilding the posts that already exist changes nothing in them.
   It stops with an error if a post's H1 does not match its title, if a
   twin is missing or if the orders are not 1 to N with no gap.
2. `python tools/new_cards.py <folder outside the repo>\cards.json`
   lists the pages that have no share card yet and writes the manifest.
3. `powershell -ExecutionPolicy Bypass -File tools\build-og-image.ps1
   -Manifest <...>\cards.json -OutDir <folder outside the repo>`, look
   at the longest titles, then copy the JPGs into `assets/og/` (with
   bash `cp`, never with PowerShell).
4. `python tools/sitemap_add.py YYYY-MM-DD` adds the new posts to
   `sitemap.xml` with their hreflang links, dated that day, and moves
   `/blog/` and `/fr/blog/` to the same date.
5. `python tools/checks.py` checks every page: one h1, no dashes, no
   mojibake, no BOM, JSON-LD, internal links, no empty meta tag,
   canonical, og:url and hreflang against the sitemap, twins, and each
   share card (1200x630, under 300 KB). It must say ALL CHECKS PASSED.

`tools/seo_pages.py` holds the helpers the others share (the page list,
each page's card URL and alt text).

**`tools/` is build tooling and must not be deployed.** The three files at
the root rule is about the SITE; this is beside it, like `_baseline-*`.
`assets/og-image.jpg` is the only thing from this step that ships.

