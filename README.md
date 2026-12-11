# CIPI Website

Source of [cipi.sh](https://cipi.sh/). Static HTML served by Netlify as is (no build step on deploy):
the generated pages are committed.

## Layout

| Path | What it is |
| --- | --- |
| `_source/pages/index.html` | Home page template |
| `_source/pages/home.jsonld.json` | Home page structured data (software, FAQ, install HowTo) |
| `_source/quickstart/paths.json` | The `/quickstart` page: Cipi for dummies and the guided paths (steps, commands, links to docs and guides). Built by `build.py`, also into `quickstart.md` and llms.txt |
| `_source/docs/nav.json` | Docs structure: groups, pages, titles, descriptions, and `seo_title` / `seo_desc` for search results |
| `_source/docs/pages/<slug>.html` | Content of each docs page (HTML fragment) |
| `_source/docs/terms.json` | Scripts for the animated terminals used in the docs |
| `_source/docs/anchors.json` | Old `/docs/<page>#<id>` anchors → new page, used for redirects |
| `_source/partials/` | Shared head, header, footer, search dialog, analytics |
| `_source/academy/videos.json` | Cipi Academy: the two video tours (title, files, chapters). Rendered by `scripts/academy.py` |
| `_source/landings/*.html` | Product and corporate pages built by `build.py`: `/features`, `/deploys`, `/runtimes`, `/serverless`, `/security`, `/operations`, `/solutions` and `/solutions/*`, `/about`, `/help`, plus `/web-panel`, `/api`, `/mcp`, `/ecosystem`, `/academy`, `/game`. `META.path` may be nested (`/solutions/agencies`); `META.parents` adds breadcrumb levels |
| `_source/explainers/` | The hand-drawn explainer videos: `videos.json` (title, page, summary, transcript, poster time, length), `engine.js`, one storyboard per video in `storyboards/`, and `render.py` |
| `_source/landings/game.html` | `/game`: Zero Downtime, a deploy-and-defend browser game. The game is `assets/js/game.js` + `assets/css/game.css` (canvas, no dependencies, no scores kept: only the sound setting, in localStorage). `#zd-debug` exposes `window.__zd` for automated tests |
| `video/` | The Academy videos (`cipi-academy-<id>.mp4`), their posters (`.jpg`) and English captions (`.vtt`) |
| `assets/` | CSS and JS for the whole site |
| `scripts/build.py` | Builds `index.html`, `quickstart.html`, `docs/*.html`, the docs search index, and syncs header/footer on every other page |
| `scripts/content.py` | Builds guides (`_source/guides/*.md` → `guides/`, index, RSS), comparisons (`_source/compare/*.md` → `alternative-to-*.html`, `alternatives.html`) and `_source/pages/*.md` (e.g. `/cipi-yml`) |
| `scripts/llms.py` | Writes a Markdown copy of every page (`/docs/quickstart.md`, `/index.html.md`…), `llms.txt` and `llms-full.txt` |
| `scripts/seo.py` | Shared by the builders: page dates from Git, the schema.org entity graph, meta descriptions, Markdown URLs |
| `scripts/htmlmd.py` | HTML → Markdown for the hand-built pages (home, landings) |
| `scripts/indexnow.py` | Sends changed URLs to IndexNow (Bing, Yandex…); run by `.github/workflows/indexnow.yml` |
| `scripts/og.py` | Renders 1200×630 Open Graph images into `img/og/` (Playwright; run when titles change) |
| `scripts/generate-sitemap.py` | Rewrites `sitemap.xml` (real `lastmod`, screenshots as image entries) |

## Editing

```bash
# edit _source/… then, in this order:
python3 scripts/build.py              # home + 404 + landings + docs + header/footer sync
python3 scripts/content.py            # guides, comparisons, cipi.yml page
python3 scripts/llms.py               # Markdown copies, llms.txt, llms-full.txt (reads the built pages)
python3 scripts/generate-sitemap.py   # reads the built pages for lastmod and images
node scripts/test-i18n.mjs            # edge routing and Markdown negotiation tests
python3 -m http.server                # or any static server; docs URLs need .html fallback
```

Build from a full clone (not `--depth 1`): page dates come from the Git history of the sources.

In a docs fragment:

- `<cipi-term name="deploy"></cipi-term>` inserts an animated terminal from `_source/docs/terms.json`
  (plays when scrolled into view; click to skip; reduced motion shows the final state).
- `<cipi-panel></cipi-panel>` inserts the animated web panel tour.
- `h2` / `h3` get ids and anchors automatically and feed search. Docs pages have no "On this page" column: the layout uses the same box as the rest of the site, and "Edit this page" / "Report a problem" sit at the bottom of each page.

To add a page, add it to `nav.json`, create `_source/docs/pages/<slug>.html`, and run the build.

## Navigation

`_source/partials/nav.html` is a mega menu: **Features**, **Solutions**, **Security**, **Docs**, **Help Center** and **About**,
with a "Get started" button. Panels open on hover (on devices that hover) or click, close with Esc, a click outside or
focus leaving; the section you are in is underlined (`assets/js/site.js`). Below 1024px the same items become accordions
in the mobile menu. The footer opens with a call to action and the install command, then five columns. Corporate pages
share `assets/css/corp.css` (`cp-*` components on top of `landing.css`) and `assets/js/corp.js` (tabs).

In a landing or docs fragment, `<cipi-shot name="server-firewall" alt="…" cap="…"></cipi-shot>` inserts a screenshot of
the panel from `img/gui/` in its light and dark versions (`<name>-light.webp`, `<name>.webp`), cropped to 16:10 from the top.

## Explainer videos

Twelve short, silent, hand-drawn videos (ink on paper, the brand's lime, the captions drawn in) explain Cipi, its
features and each solution: `video/explainers/<id>.mp4` and their posters. They are drawn frame by frame on a canvas
by `_source/explainers/engine.js` (strokes that draw on and "boil", offset fills, doodle characters, real panel
screenshots and terminals inside sketched frames), from one storyboard per video, and filmed with Playwright:

```bash
python3 _source/explainers/render.py security            # one video (and its poster); all of them without an id
python3 _source/explainers/render.py security --stills 3,12,20   # a few frames in /tmp, to check a change
python3 scripts/build.py                                  # the length comes from videos.json
```

- `<cipi-xv name="security"></cipi-xv>`: an inline player with caption, MP4 link and transcript; add `auto` to play it
  muted in a loop while it is on screen (heroes), `bare` to drop the caption.
- `<cipi-xv-lib></cipi-xv-lib>`: every video as cards that open the modal player (`/help#videos`, `/features`).
- Any element with `data-xv-open="<id>"` opens the modal (`assets/js/xv.js`, loaded by `site.js` only where needed).
- Pages that show a video get a `VideoObject` with its transcript in their JSON-LD, and the Markdown copies link the MP4
  and include the transcript.

## Cipi Academy (video tours)

Three narrated courses, the core on the shell (`shell`), the web panel (`gui`) and cipi.yml (`yml`), described once in `_source/academy/videos.json`
with their chapters (`[seconds, "title"]`, the lessons) and modules (`[seconds, "title"]`, where each module starts),
plus the course copy (`course`, `level`, `learn`). `scripts/academy.py` turns that file into everything else:

- `/academy` (`_source/landings/academy.html`, styled by `assets/css/academy.css`): the Academy page, built like the
  other landings. Its META sets `"kind": "academy"` (CollectionPage JSON-LD with every video), `"css"` (extra
  stylesheets) and `"body_class"`. It uses `<cipi-academy-logo>`, `<cipi-academy-stats>`, `<cipi-academy-cards>` and
  `<cipi-academy-course video="shell">` (player, syllabus by module, what you'll learn, progress).

- `<cipi-academy video="shell"></cipi-academy>` in a guide or docs fragment: the player, with its chapters.
- `<cipi-academy-cta video="gui"></cipi-academy-cta>`: a callout with the poster and a button that opens the modal.
- `<cipi-academy-button video="gui"></cipi-academy-button>`, `<cipi-academy-buttons>` (every course),
  `<cipi-academy-promo>` (the home page's band, which links to `/academy`; the home page has no player) and
  `<cipi-academy-logo>`.
- The footer links to `/academy` (Project column); the docs sidebar lists every course.
- Any element with `data-academy-open="<id>"` opens the modal player; make it a link to the video's guide, which is
  where it goes without JavaScript.

`assets/js/academy.js` (loaded on every page by `site.js`) holds the modal and the players: one video plays at a time,
chapters seek and follow playback, and each video resumes where it was left (localStorage). A lesson that plays
across its end (not a seek past it) is ticked (`cipi-academy-done:<id>`); `/academy` shows the ticks, a progress bar
per course, a "Completed" stamp and "Continue" for the last video played (`cipi-academy-last`). Deep links:
`/any/page#watch-gui` opens the modal, `/guides/cipi-academy-shell-tour#t=247` starts the guide's player at 4:07.
`build.py` writes the chapter data into `academy.js`; JSON-LD gets a `VideoObject` with a `Clip` per chapter
(`/academy` and each course's guide), `sitemap.xml` `<video:video>` entries for the guides and `/academy`, and the Markdown copies the MP4 link and chapters.

To replace a video, keep its file name (or change `file` in `videos.json`), update `seconds` and the chapters, make a
poster (`ffmpeg -ss 100 -i video/cipi-academy-shell.mp4 -frames:v 1 -vf scale=1280:720 -q:v 3 video/cipi-academy-shell.jpg`)
and captions (`ffmpeg -i tour.srt video/cipi-academy-shell.vtt`), then run the build. The logo is
`brand/cipi-academy.svg` (light), `brand/cipi-academy-dark.svg` and `brand/cipi-academy-mark.svg`.

## Old URLs

`/docs/apps`, `/docs/deploy`, `/docs/infrastructure`, `/docs/getting-started`, `/docs/agent`, `/docs/gui`
and `/docs/about` are now group pages. Links such as `/docs/apps#cli-app-reverb` are sent to the new
page (`/docs/reverb#cli-app-reverb`) by `assets/js/docs.js` using `assets/js/docs-anchors.js`.
`/docs/advanced` is a `noindex` page that does the same and otherwise goes to `/docs/api`.

## SEO and AI

- **Titles and descriptions.** A docs page's `<title>` and meta description come from `seo_title` / `seo_desc` in
  `nav.json` (the visible heading and lead stay `title` / `desc`). Guides, comparisons and `_source/pages/*.md` take
  `seo_title` and `seo_description` in their front matter; without `seo_description`, a description longer than a
  search snippet is cut at the last clause that fits (the full text still feeds Open Graph, JSON-LD and llms.txt).
  Keep titles under about 60 characters, descriptions between 120 and 160.
- **Dates.** `dateModified`, `article:modified_time`, the "Updated" line of docs pages and the sitemap's `lastmod`
  are the date of the last commit that touched the page's source (today, if it has uncommitted changes). A rebuild
  alone no longer makes every page look new, so search engines can trust the dates.
- **Structured data.** Every page carries one JSON-LD `@graph` that links to the same Organization, WebSite,
  SoftwareApplication (`https://cipi.sh/#software`) and author (`https://cipi.sh/#andrea-pollastri`) by `@id`.
- **Markdown for agents.** Every page links to a Markdown copy (`<link rel="alternate" type="text/markdown">`):
  `/docs/quickstart` → `/docs/quickstart.md`, `/docs/` → `/docs/index.html.md`. The edge function also serves it at
  the page's own URL to clients that send `Accept: text/markdown`, with `Link: rel="canonical"` to the HTML page.
  Animated terminals become console blocks with the real commands and output.
- **llms.txt** follows llmstxt.org: summary, key facts, then one H2 list per docs group, guide category, the
  comparisons and an "Optional" section, all pointing at the Markdown copies.
- **Crawlers.** `robots.txt` welcomes search and AI crawlers and declares `Content-Signal: search=yes, ai-input=yes,
  ai-train=yes`. After each push to `main` that changes `sitemap.xml`, `.github/workflows/indexnow.yml` waits for
  Netlify to publish it and sends the changed URLs to IndexNow (key file: `aca1f6b3875c39c4fb4ff3835fc81019.txt`).

## Search

The search dialog (`assets/js/search.js`) has two scopes. The docs sidebar's box and `/` on a docs page search
the docs (`docs/search-index.json`, written by `build.py`); the nav bar's box, `Ctrl/Cmd+K` and `/` elsewhere search
the docs **and** the guides (`guides/search-index.json`, written by `content.py`). The dialog can switch between the two.

