# Portfolio Website. Project Brief (v3, multi-page redesign)

## What this is
A personal site for Mohamed Elhayyany, targeting Technical Customer Success
Manager and Sales roles. Calm, multi-page, static, bilingual (English and
French), built for search, with a blog. Case studies with real context and
outcomes, not bullet lists. Work happens on the `redesign` branch; `main` and
the live site stay untouched until the owner says merge.

# Token-saving rules

## Reading files
- Never read a whole file if you only need part of it. Use grep/search first, then read only the relevant lines.
- Don't re-read a file you already read in this session unless it changed.
- Don't explore the whole project. Only open files directly related to my request.
- Ignore node_modules, dist, build, .git, lock files, and images.

## Working
- Before a big task, give me a short plan (max 5 bullet points) and wait for my OK.
- Make the smallest change that solves the problem. Don't refactor or "improve" code I didn't ask about.
- Edit files with small targeted edits, not full rewrites.
- If something is unclear, ask me one short question instead of guessing and exploring.
- When running commands, limit output (e.g. use `| tail -20`, `--quiet`). Don't run full test suites unless I ask.

## Answers
- Be brief. No long explanations, no summaries of what you did unless I ask.
- Don't repeat code back to me after editing it.
- Don't create extra files (READMEs, docs, examples) unless I ask.

# Compact instructions
When compacting, keep only: current task, decisions made, files changed, and open errors.

## Tech rules, do not deviate
- Plain HTML, CSS, and vanilla JavaScript only. No frameworks, no npm, no build.
- No CDN links except Google Fonts. Inter Tight and JetBrains Mono on every
  page. **Caveat (600, 700) is used ONLY for the handwritten captions and
  sticky-note lines in the home hero, the small labels on the home
  playbook notes, and the two photo captions on the About page.** Only the home and about pages (EN and FR) load it.
  The home pages load Caveat 600 and 700, together with Inter Tight 900
  for the note numbers; the about pages load Caveat 700 only.
- One shared stylesheet, `css/site.css`, and one small script, `js/site.js`.
  `site.js` does the theme toggle, the mobile menu, the motion below
  (scroll reveal, count-up, hero parallax, footprint trail) and the
  home intro video player (approved by the owner). Do not grow it into
  anything else without asking.
- Links are root-relative clean URLs (`/about/`, `/fr/about/`). The site is
  previewed through a local server, not by double-clicking a file.
- Mobile first, correct at 375px.
- All colours and spacing as CSS custom properties.
- Semantic HTML, meaningful `alt` text, skip-to-content link.
- **Motion: alive, but professional and fast.** The site moves, gently.
  What moves, and nothing else:
  - **Load:** one fade-in of the page content.
  - **Scroll reveal:** sections and cards that start below the first
    screen fade in and rise 16px as they enter, cards in a row 80ms
    apart. Content already on screen is never hidden. Without JS,
    everything simply shows.
  - **Count-up:** figures marked `data-count` (home numbers, hero
    and playbook notes, case study glance cards and results, EN and FR) count up once from zero when
    they appear. The final figure keeps its space, so nothing shifts,
    and screen readers hear only the final value.
  - **Home hero:** the entrance (polaroids and notes pop in, dotted
    lines draw, under 2 seconds, once). Then the pieces float a few
    pixels on slow loops, the board follows the mouse by a few pixels
    (wide screens with a mouse only), and a note or the intro polaroid
    lifts and straightens on hover.
  - **Intro video player (home):** the hero button and the board's
    intro polaroid open one `<dialog>`. The overlay fades in and the
    video scales from 96% to 100%; a tap on the video flashes a coral
    play or pause sign for 0.6s. `preload="none"`: no video downloads
    until the player is opened, then 720p under 900px wide, 1080p above.
  - **Home playbook:** five sticky notes on grid paper land one after
    another (80ms apart) as they scroll in, and lift and straighten on
    hover like the hero notes. They do not float.
  - **Hover:** buttons and link cards lift with a soft shadow, link
    cards also grow 2%; nav links get a coral underline that draws in.
  - **Footprint trail (home only):** shoe prints walk from the hero
    board to the contact band as the page scrolls, down the side
    margins and across the empty gaps between sections, never under
    text. Each print is a sneaker sole (arch curve, tread lines) and a
    separate heel, left and right mirrored, about 24px long (17px on a
    phone). The first 3 show at the top; the rest appear step by step
    and leave in reverse on scroll up. Newest print coral, older ones
    faint. Straight line in the left margin on a phone.
- **Motion limits.** Only `transform` and `opacity` animate (a shadow
  fades in on its own layer, it is never animated itself). Small
  distances, nothing loops except the hero float, no libraries (CSS
  transitions, IntersectionObserver and `requestAnimationFrame`). No
  layout shift.
- **Reduced motion is NOT honoured, by the owner's choice.** All of the
  motion above runs for every visitor, whatever their
  `prefers-reduced-motion` setting. Do not add `prefers-reduced-motion`
  rules or checks back unless the owner asks.
- Dark mode: `data-theme` on `<html>`, saved in `localStorage` under the
  key `theme`. With no saved choice it follows the visitor's system
  setting. A small inline script in each `<head>` applies it before the
  page draws, so it never flashes the wrong colours.
- **Never use em dashes or en dashes in site text.** No `—` and no `–`
  anywhere a visitor can read them: body copy, headings, labels, `alt`
  text, `aria-label`, `<title>` and the social meta tags. Use a comma, a
  full stop, a colon or "and". Section labels are `01 / Work`. Date
  ranges are `2021 - 2022` with a plain hyphen and spaces around it.

## Site structure
```
/index.html                     home
/about/  /work/  /blog/  /contact/
/work/account-save/  /work/welblane-funnel/  /work/postry/  /work/egrow-growth/
/fr/...                         the French twin of every page, same paths
/404.html                       English, noindex, links home and to /fr/
/css/site.css  /js/site.js
/content/blog/                  markdown source of the blog posts (EN + FR)
```
- **EN and FR are twins.** `/x/` and `/fr/x/` always exist together. A
  page is added, renamed or removed in both languages in the same edit,
  and its hreflang links and language switch are updated in both.
- **The header and footer are copied into every page** (there is no
  build step to include them). A change to either is made in every
  `.html` file of the site in the same edit, EN, FR and `404.html`.
- `sitemap.xml` lists every EN and FR page (not `404.html`) with its
  hreflang alternates, matching each page's `<head>`. `robots.txt` allows
  everything except `/tools/`. A page added or removed is added to or
  removed from the sitemap in the same edit. Neither file is ever deleted.
- **Every page has its own share card** in `assets/og/<lang>-<page>.jpg`
  (1200x630, under 300 KB), drawn by `tools/build-og-image.ps1 -Manifest`
  (see `docs/BUILD.md`). `og:image`, `twitter:image`, both image alts and
  any Article or BlogPosting `image` point at it. A new page needs a card.

## Every page needs
- `<meta charset="utf-8">` as the first line inside `<head>`.
- A unique `<title>` and a unique meta description.
- Exactly one `<h1>`.
- A canonical link on `https://mohamedelhayyany.com/...` (the FR page's
  canonical is its own `/fr/` URL).
- hreflang links to the EN page, the FR page and `x-default` (which
  points at the EN page).
- `og:` and `twitter:` tags: title, description, url, image and image alt,
  plus `og:locale` and `og:locale:alternate`.
- A language switch in the header pointing at its twin.
- `404.html` is the exception: `noindex`, no canonical, no hreflang.

## File encoding
- All project files are UTF-8 with no BOM.
- **The new site is written in plain UTF-8.** French and Arabic text goes
  in as normal characters, not HTML entities, so the pages stay readable
  and editable. This covers every `.html` file of the new site (root,
  `/fr/`, `404.html`), `css/site.css` and `js/site.js`.
- `<meta charset="utf-8">` stays first in every `<head>`.
- Never write any project file with PowerShell, and never read one with
  PowerShell without `-Encoding utf8`. PowerShell 5.1 defaults to the
  system codepage and silently corrupts every non-ASCII character.
- **The check after any bulk edit is the mojibake grep:** search the site
  files for `Â` and `â€`. A hit means something read UTF-8 as the
  wrong codepage and wrote it back.

**This file and `docs/` keep their literal characters on purpose** and
must never be swept: the middle dots in the copy specs, the `±` in the
mobile rail note, the `→` in the pitch band entry, the em dash and en
dash inside the rule that forbids them, and the U+FEFF in the CNAME
section, which is there to show what a BOM does to the domain. The
mojibake grep is for the site files, not for these.

## The custom domain and CNAME. DO NOT BREAK THIS
The site is served from **https://mohamedelhayyany.com** through GitHub
Pages, and a file called `CNAME` at the root of the repository is the
only thing that points the domain at it. It holds one line:

```
mohamedelhayyany.com
```

**Never delete it, never rename it, never change its contents**, and make
sure it is included in every deploy or build output. It ships as-is, at
the root, alongside `index.html`.

This matters more than it looks. GitHub Pages reads `CNAME` on every
publish and treats it as the source of truth for the custom domain
setting. A deploy that replaces the repository tree WITHOUT the file in
it does not leave the domain alone: Pages sees the custom domain removed
and unsets it, the site drops back to the `github.io` address, and every
link anyone has to mohamedelhayyany.com breaks until it is put back and
DNS settles. Deleting the file is not a no-op, it is an instruction.

Three rules that follow from that:
- Any script that empties the output directory before writing to it must
  put `CNAME` back, or exclude it from the clean.
- It is a plain text file with **no byte order mark and no trailing
  content**: 21 bytes, the domain and one `\n`. A BOM makes Pages read
  the domain as `﻿mohamedelhayyany.com` and reject it.
- It is the bare apex domain, with no scheme, no `www.` and no trailing
  slash. If the domain ever moves to `www`, the file changes and so do
  the absolute URLs in `<head>` (below). They are two halves of one
  setting and must never disagree.

**The absolute URLs in `<head>` are part of this.** The canonical link,
`og:url`, `og:image` and `twitter:image` are all
`https://mohamedelhayyany.com/...`, not the old
`med-elh.github.io/portfolio/` they were served from before. A share card
or a search result built from the old address sends people to a redirect
at best. If the domain changes, these change with it.


## CRITICAL RULE
Never invent content. No fabricated metrics, client names, project names,
testimonials, or outcomes. Anything marked `[TO CONFIRM]` must be left as a
visible placeholder for the site owner to fill in. Do not guess a value and do
not quietly drop the section.

---


## The palette

Kept from the one-page site. Steel grey, midnight charcoal, coral as the
single accent. Every colour is a token in `css/site.css`; there is no
palette literal in any `.html` file.

Light (`:root`):
```
--bg:            #F7F7F5   warm off white, the page ground
--bg-glow:       #FFF1ED
--surface:       #FFFFFF   cards and panels
--surface-strong:#F0F2F3
--surface-tint:  #FFE4DD   pale coral marker, --text on it
--surface-steel: #E7EAED
--border:        #E6E3DE
--text:          #17191C   16.42:1 on --bg
--body:          #3A4047   9.77:1
--muted:         #5A6169   5.85:1
--faint:         #6C7278   4.54:1
--accent:        #FF4B32   fills, dots, bars, icons, focus rings. 3.11:1
--accent-text:   #C72F1C   5.08:1
--accent-hover:  #EE4531
--accent-on:     #17191C   on a coral fill, 5.29:1
--accent-glow:   rgba(255, 75, 50, 0.22)
--brand:         #FF4B32   FIXED both themes
--on-brand:      #17191C   FIXED both themes
--bg-blur:       rgba(247, 247, 245, 0.82)
```

Dark (`[data-theme="dark"]` on `<html>`):
```
--bg:            #1A1C20   lifted charcoal, not near black
--bg-glow:       rgba(255, 75, 50, 0.07)
--surface:       #232629
--surface-strong:#2C3136
--surface-tint:  #3A2420   --text on it is 13.01:1
--surface-steel: #262A2E
--border:        #33383D
--text:          #F2F3F4
--body:          #D4D9DD
--muted:         #AEB5BB
--faint:         #929DA7
--accent:        #FF4B32   does NOT invert
--accent-hover:  #FF8C7B   lighter on a dark page
--accent-text:   #FF6A55
--accent-on:     #17191C
--accent-glow:   rgba(255, 75, 50, 0.28)
--bg-blur:       rgba(26, 28, 32, 0.86)
```

**Three cuts of coral, and which to use is not a preference.**
`--accent` #FF4B32 is 3.11:1 on `--bg`: SURFACES and GRAPHICS only, a
fill, a dot, a bar, an icon, a figure at display size. `--accent-text`
is for TEXT at any size and clears 4.5:1 on every surface in the
palette. `--accent-on` is text sitting ON a coral fill.

**THEME tokens flip, FIXED tokens do not.** `--brand` and `--on-brand`
are a colour on something whose own colour never changes, so they are
declared once.

**The hero board.** `--grid-line` (the grid paper) is a THEME token:
`#E4E1D8` in light, `rgba(255, 255, 255, 0.05)` in dark. Everything ON
the board is FIXED and keeps its colour in dark mode: `--polaroid`,
`--polaroid-ink`, `--note-ink` (#17191C), `--note-coral`,
`--note-yellow`, `--note-white`, `--note-blue`, `--note-peach`
(#FFD3C9, playbook only), `--tape-coral`, `--tape-grey`, and
`--polaroid-accent` (#C72F1C, the coral "Watch my intro" caption on the
white polaroid). The intro player overlay is FIXED too: `--player-bg`,
`--player-ink`, `--player-track`, `--player-screen`. The home
playbook notes use the same FIXED tokens. The dotted lines use `--text`.

**The contact band** uses `--ink-bg`: charcoal (`--text`) in light, and
`--surface-tint` (deep coral brown) in dark, with light text on both. Contrast is measured, not assumed: 4.5:1 for text, 3:1
for text above 24px and for UI graphics.

## Live traps

- **`--surface-tint` must be declared in BOTH theme blocks.** When a note
  says a token flips, check the dark block for it rather than trusting
  the note. (STEP 43)
- **Images: decoded size is what crashes phones.** Keep large PNGs at or
  under about 1200x1500 pixels. Decoded memory is `width x height x 4`;
  a 300KB PNG that is 3750px wide crashes an iPhone exactly as an 11MB
  one does. (STEP 33)
- **A percentage `max-height` against an indefinite height is ignored.**
  Use a viewport unit. (STEP 47a)
- **The header and footer exist in every page.** Changing one file only
  leaves the site inconsistent and nothing warns you.
- **EN and FR twins move together**, including the hreflang links on both.
- **The hero board is a fixed 820 x 660 canvas.** Every piece is placed in
  percentages and sized in `cqw`, and the SVG curves use the same
  `viewBox`. Moving a note means moving the end of its curve too, in both
  home pages.
- **`tools/` is build tooling and is not deployed.**
- **The old one-page site is archived on the old-site branch and tag**
  (`old-site`, `old-site-2026-12-16`), including the only high-resolution
  portrait (`_baseline-step33`) and the uncropped collages
  (`_baseline-step18`). Never delete that branch or tag.
- **Never use em dashes or en dashes in site text**, and that includes
  `alt`, `aria-label`, `<title>` and the social meta tags.

## Where everything else lives

- **`docs/CURRENT.md`** and **`docs/HISTORY.md`** describe the OLD
  one-page site: its copy, assets, measurements and the reasoning behind
  each STEP. Useful as a source of real copy and facts; not a
  description of the new structure.
- **`docs/BUILD.md`** the share card generator and `tools/fonts`.
- **`content/blog/`** the blog posts, one markdown file per language,
  with front matter (title, slug, lang, translation, description, date).

**Anything in those is explanation, not instruction.** If you find a
rule in them that is not also here, it is in the wrong file: lift it
into Live traps above.

## Working style
- Show a plan before writing significant code.
- Build one section at a time.
- Explain each block in plain language. The owner is not a developer.
- Never add placeholder copy, fake testimonials, or invented numbers.
- - Never add placeholder boxes or notes-to-self to the rendered page.

---

