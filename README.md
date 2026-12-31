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
| `_source/docs/pages/<slug>.md` | Content of each docs page (Markdown) |
| `_source/docs/terms.json` | Scripts for the animated terminals used in the docs |
| `_source/docs/anchors.json` | Old `/docs/<page>#<id>` anchors → new page, used for redirects |
| `_source/partials/` | Shared head, header, footer, search dialog, analytics |
| `_source/family.json` | The projects of the family, the carousel in the footer: name, URL, colour, colour of the text on it, tagline. Logos in `img/family/<id>.svg` |
| `_source/academy/videos.json` | Cipi Academy: video courses (title, files, chapters). Rendered by `scripts/academy.py` |
| `_source/academy/render.py` | Makes a course (voice, captions, music, poster) from a storyboard of `_source/academy/storyboards/`, drawn by `course.html` |
| `_source/landings/*.html` | Product and corporate pages built by `build.py`: `/features` and `/features/*` (`deploys`, `runtimes`, `marketplace`, `serverless`, `operations`, `web-panel`, `api`, `mcp`, `ecosystem`; sources `features-*.html`), `/security`, `/solutions` and `/solutions/*`, `/about`, `/help`, `/academy`, `/game`. `META.path` may be nested (`/solutions/agencies`); `META.parents` adds breadcrumb levels |
| `_source/explainers/` | The hand-drawn explainer videos: `videos.json` (title, page, summary, transcript, poster time, length), `engine.js`, one storyboard per video in `storyboards/`, and `render.py` |
| `_source/landings/game.html` | `/game`: Zero Downtime, a deploy-and-defend browser game. The game is `assets/js/game.js` + `assets/css/game.css` (canvas, no dependencies, no scores kept: only the sound setting, in localStorage). `#zd-debug` exposes `window.__zd` for automated tests |
| `video/` | The Academy videos (`cipi-academy-<id>.mp4`), their posters (`.jpg`) and captions (`.vtt` for English, `.it.vtt` for Italian where available) |
| `assets/` | CSS and JS for the whole site |
| `scripts/build.py` | Builds `index.html`, `quickstart.html`, `docs/*.html`, the docs search index, and syncs header/footer on every other page |
| `scripts/content.py` | Builds guides (`_source/guides/*.md` → `guides/`, index, RSS), comparisons (`_source/compare/*.md` → `alternatives/<slug>.html`, `alternatives.html`) and `_source/pages/*.md` (e.g. `/features/cipi-yml`) |
| `scripts/llms.py` | Writes a Markdown copy of every page (`/docs/quickstart.md`, `/index.html.md`…), `llms.txt` and `llms-full.txt` |
| `scripts/seo.py` | Shared by the builders: page dates from Git, the schema.org entity graph, meta descriptions, Markdown URLs |
| `scripts/htmlmd.py` | HTML → Markdown for the hand-built pages (home, landings) |
| `scripts/indexnow.py` | Sends changed URLs to IndexNow (Bing, Yandex…); run by `.github/workflows/indexnow.yml` |
| `scripts/og.py` | Renders 1200×630 Open Graph images into `img/og/` (Playwright; run when titles change) |
| `scripts/generate-sitemap.py` | Rewrites `sitemap.xml` (real `lastmod`, screenshots as image entries) |
| `scripts/stamp.py` | Run last. Adds `?v=<first 8 hex of the SHA-1>` to every `/assets/*.css`, `/assets/*.js` and `/video/*` reference in the built pages and scripts (and the video map of `xv.js`), so a changed file is a new URL despite the long cache in `_headers` |

## Editing

```bash
# edit _source/… then, in this order:
python3 scripts/build.py              # home + 404 + landings + docs + header/footer sync
python3 scripts/content.py            # guides, comparisons, cipi.yml page
python3 scripts/llms.py               # Markdown copies, llms.txt, llms-full.txt (reads the built pages)
python3 scripts/generate-sitemap.py   # reads the built pages for lastmod and images
python3 scripts/stamp.py              # last: ?v=<hash> on every /assets and /video URL (cache-busting)
node scripts/test-i18n.mjs            # edge routing and Markdown negotiation tests
python3 -m http.server                # or any static server; docs URLs need .html fallback
```

Build from a full clone (not `--depth 1`): page dates come from the Git history of the sources.

In a docs fragment:

- `<cipi-term name="deploy"></cipi-term>` inserts an animated terminal from `_source/docs/terms.json`
  (plays when scrolled into view; click to skip; reduced motion shows the final state).
- `<cipi-panel></cipi-panel>` inserts the animated web panel tour.
- `h2` / `h3` get ids and anchors automatically and feed search. Docs pages have no "On this page" column: the layout uses the same box as the rest of the site, and "Edit this page" / "Report a problem" sit at the bottom of each page.

To add a page, add it to `nav.json`, create `_source/docs/pages/<slug>.md`, and run the build.

## Navigation

`_source/partials/nav.html` is a mega menu with four menus spaced evenly across the bar: **Features** (with Security),
**Solutions**, **Resources** (the Help Center, docs, guides, Academy, videos and community) and **About**, plus search, theme, GitHub and a "Get started" button. Panels open on hover (on devices that hover) or click, close with Esc, a click outside,
focus leaving or the back button (`pageshow`); hover styles apply only where there is a mouse, so nothing stays lit on
touch screens. Exactly one menu is underlined for the page you are on (`assets/js/site.js`): the one whose
`data-mm-section` prefix matches the URL best (the longest wins: `/features /alternatives /security`, `/solutions`,
`/help /academy /guides/ /quickstart /docs/`, `/about /docs/design-decisions /docs/brand /docs/badges /docs/whats-new /docs/history /game`), else a
menu that lists the URL. Below 1024px the menus become accordions, with the current section open. The footer opens
with a call to action and the install command, then the carousel of the family (a list of links that
`assets/js/family.js` turns into a stage with a tab for each project; it loads when the footer is near), then five
columns, and closes with a small trademark notice (`.sf-legal`: names and logos belong to their owners, no
affiliation, comparisons as of writing).

Corporate pages share `assets/css/corp.css` (`cp-*` components on top of `landing.css`) and `assets/js/corp.js` (tabs).
Spacing comes from one scale in `base.css` (`--sec-y` between sections, `--sec-head` under a section heading,
`--gap`/`--gap-lg` in grids, `--card-pad`/`--card-r` for cards), used by the home page, landings and corp pages alike.
Every section heading is `<div class="lp-head"><span class="cp-kick">Label</span><h2>…</h2><p>…</p></div>`.

In a landing or docs fragment, `<cipi-shot name="server-firewall" alt="…" cap="…"></cipi-shot>` inserts a screenshot of
the panel from `img/gui/` in its light and dark versions (`<name>-light.webp`, `<name>.webp`), cropped to 16:10 from the top.

## URLs

| Section | URLs |
| --- | --- |
| Features | `/features` and `/features/{deploys,runtimes,serverless,operations,web-panel,api,mcp,ecosystem,cipi-yml}` |
| Compare | `/alternatives` and `/alternatives/<slug>` (`_source/compare/<slug>.md`) |
| Solutions | `/solutions` and `/solutions/{developers,agencies,it-admins,web-hosters}` |
| Top level | `/security`, `/about`, `/help`, `/quickstart`, `/academy`, `/game`, `/docs/`, `/guides/` |

Pages moved in December 2026 answer with one 301 to their new URL: `/web-panel` → `/features/web-panel` (likewise
`api`, `mcp`, `ecosystem`, `cipi-yml`, `deploys`, `runtimes`, `serverless`, `operations`) and
`/alternative-to-<slug>` → `/alternatives/<slug>`, with or without `.html`, a trailing slash or an old language
prefix, and the Italian `/alternativa-a-<slug>` straight to the new URL. The edge function
(`RETIRED`, `MOVED_TO_FEATURES`, `retiredTarget()` in `netlify/edge-functions/i18n.js`) answers first; `_redirects`
repeats the rules and covers the Markdown twins (`/web-panel.md` → `/features/web-panel.md`). `scripts/test-i18n.mjs`
checks every one. The canonical tags, sitemap, `llms.txt` and every internal link use the new URLs.

## Videos: explainers and product demos

`video/explainers/<id>.mp4` (and a `.jpg` poster) holds two kinds of video, both listed in
`_source/explainers/videos.json` (title, page, summary, transcript, seconds, poster, `kind`, `music`):

- **Explainers** (`"kind": "explainer"`, 12): hand-drawn tours, ink on paper with the brand's lime and the captions drawn
  in, drawn frame by frame by `_source/explainers/engine.js` (strokes that draw on and "boil", offset fills, doodle
  characters, real panel screenshots and terminals in sketched frames) from `storyboards/<id>.js`.
- **Product demos** (`"kind": "demo"`, ids `demo-*`, 9): the real terminal sessions of `_source/docs/terms.json` typed out
  (long lines wrap, ✓ lines flash) and the real panel screenshots with the camera, cursor and clicks of
  `assets/js/clips.js`, with chapter labels and lower-thirds. Drawn by `_source/explainers/demo.js`; a storyboard is
  `bootDemo({title, sub, kicker, chapters: [{term: "qs-install", label, short, notes, speed} | {clip: "create", label, short}]})`.
  One with both kinds of chapter has its label in `"where"`.

Every video has its own soundtrack, written by `_source/explainers/audio.py` (numpy and scipy, no samples): a simple,
clean jazz trio (an electric piano, a walking double bass and brushes) in the key, tempo and changes of the style named
in `music` (`bright`, `steady`, `airy`, `playful`, `drive`, `warm`, `calm`). The bass walks in quarter notes, the piano
plays on beats 1 and 3, the brushes keep 2 and 4 and a short melody stays on the beat: nothing shrill, nothing pushed
off the beat. A 6/9 chord ends it on the last scene. Soft sound effects follow what is drawn (pops, two piano notes on a
check mark, whooshes, typing, clicks). Mixed to -14 LUFS, AAC 128k.

The three introductory Academy courses get the same trio, without melody, as a bed under the voice:
`python3 _source/explainers/academy_music.py [shell|gui|yml]` takes the voice-only original from the Git history
(the blobs listed in `VOICE`), puts the music about 14 LU under it, ducks it further while someone speaks, and copies
the picture. Run it again after changing the music; to replace a course's narration, commit the new voice-only file
first and put its blob (`git rev-parse HEAD:video/cipi-academy-<id>.mp4`) in `VOICE`.

```bash
python3 _source/explainers/render.py security                 # one video, its poster and soundtrack; all of them without an id
python3 _source/explainers/render.py demo-deploys --stills 6,20  # a few frames in /tmp, to check a change
python3 _source/explainers/render.py security --audio-only       # a new soundtrack on the existing video
python3 scripts/build.py                                         # the length comes from videos.json
```

- `<cipi-xv name="security"></cipi-xv>`: an inline player with a one-line caption; play starts it with sound and
  controls. `auto` plays it muted, in a loop, while it is on screen (its button restarts it with sound); `bare` drops the caption.
- `<cipi-xv-demo name="demo-deploys"></cipi-xv-demo>`: a demo with its title, summary and chapters beside the player
  (`flip` puts the player first). Used on the home page, the feature and solution pages and `/quickstart`.
- `<cipi-xv-lib></cipi-xv-lib>`: every video as cards that open the modal player, demos first, then explainers
  (`/help#videos`, `/features`); `kind="demo"` or `kind="explainer"` for one group.
- Any element with `data-xv-open="<id>"` opens the modal, with sound (`assets/js/xv.js`, loaded by `site.js` only where
  needed). One video plays with sound at a time.
- Transcripts are not on the page: pages that show a video get a `VideoObject` with its transcript in their JSON-LD,
  and the Markdown copies link the MP4 and include the transcript.

## Cipi Academy

The order on the page, in the modal and in the guides comes from `_source/academy/paths.json`.
Each path lists video IDs in learning order and exercise numbers. The video ID is the permanent player link
and progress key. A video's original number stays on its title card, independent of its position in a path.
The GUI + CLI cases have a question and answer below the player. A section links back to its own path.
Run `python3 scripts/test-academy.py` after rebuilding to check the links.

Three introductory tours cover the shell (`shell`), the web panel (`gui`) and cipi.yml (`yml`). Courses 04–23
follow an app through slow requests, releases, recovery and maintenance. Courses 54–61 pair the web panel and the shell. Courses 74–77 are about Cipi 6.3 and made by `render.py`.
Each course has an entry in `_source/academy/videos.json`
with its chapters (`[seconds, "title"]`, the lessons) and modules (`[seconds, "title"]`, where each module starts),
plus the course copy (`course`, `level`, `learn`). `scripts/academy.py` turns that file into everything else:

- `/academy` (`_source/landings/academy.html`, styled by `assets/css/academy.css`): the Academy page, built like the
  other landings. Its META sets `"kind": "academy"` (CollectionPage JSON-LD with every video), `"css"` (extra
  stylesheets) and `"body_class"`. It uses `<cipi-academy-logo>`, `<cipi-academy-stats>`, `<cipi-academy-cards>` and
  `<cipi-academy-course video="shell">` (player, syllabus by module, what you'll learn, progress).

- `<cipi-academy video="shell"></cipi-academy>` in a guide or docs fragment: the player, with its chapters.
- `<cipi-academy-cta video="gui"></cipi-academy-cta>`: a callout with the poster and a button that opens the modal.
- `<cipi-academy-button video="gui"></cipi-academy-button>`, `<cipi-academy-buttons>` (the three introductory tours),
  `<cipi-academy-promo>` (the home page's band, which links to `/academy`; the home page has no player) and
  `<cipi-academy-logo>`.
- The footer links to `/academy` (Project column); the docs sidebar lists the three introductory tours.
- Any element with `data-academy-open="<id>"` opens the modal player; make it a link to the video's guide, which is
  where it goes without JavaScript.

`assets/js/academy.js` (loaded on every page by `site.js`) holds the modal and the players: one video plays at a time,
chapters seek and follow playback, and each video resumes where it was left (localStorage). A lesson that plays
across its end (not a seek past it) is ticked (`cipi-academy-done:<id>`); `/academy` shows the ticks, a progress bar
per course, a "Completed" stamp and "Continue" for the last video played (`cipi-academy-last`). Deep links:
`/any/page#watch-gui` opens the modal, `/guides/cipi-academy-shell-tour#t=247` starts the guide's player at 4:07.
`build.py` writes the chapter data into `academy.js`; JSON-LD gets a `VideoObject` with a `Clip` per chapter
(`/academy` and each course's guide), `sitemap.xml` `<video:video>` entries for the guides and `/academy`, and the Markdown copies the MP4 link and chapters.

The English captions are in `captions`. Add `captions_it` for an Italian track in both players. The written exercises
are in `_source/guides/cipi-academy-*-practice.md`. Use `## N. Title {#note-N}` for each heading, then add its
number to the relevant path in `_source/academy/paths.json`. Run `python3 scripts/test-academy.py` after the build to check
the media, chapters and exercise links.

Courses 74 and later come from a storyboard. `_source/academy/storyboards/<id>.json` has the eight scenes of a 69-second
course: what the voice says in English, the Italian caption, and what is on the page (a screenshot of `img/gui` with the
part to look at, or a terminal with real output). Then:

```bash
export CIPI_VOICE=/path/to/kokoro    # the voice model, not in this repository: see the top of render.py
python3 _source/academy/render.py --stills marketplace   # one picture for each scene, to check a change
python3 _source/academy/render.py marketplace            # the MP4, both captions and the poster in video/
```

The applications in `img/marketplace` (960×600, WebP) are the real ones, after `cipi marketplace install` on a test server.

To replace a video, keep its file name (or change `file` in `videos.json`), update `seconds` and the chapters, make a
poster (`ffmpeg -ss 100 -i video/cipi-academy-shell.mp4 -frames:v 1 -vf scale=1280:720 -q:v 3 video/cipi-academy-shell.jpg`)
and captions (`ffmpeg -i tour.srt video/cipi-academy-shell.vtt`), then run the build. The logo is
`brand/cipi-academy.svg` (light), `brand/cipi-academy-dark.svg` and `brand/cipi-academy-mark.svg`. Cipi Desktop has the same set
(`brand/cipi-desktop*`), made by `scripts/brand.py`.

## Old URLs

`/docs/apps`, `/docs/deploy`, `/docs/infrastructure`, `/docs/getting-started`, `/docs/agent`, `/docs/gui`
and `/docs/about` are now group pages. Links such as `/docs/apps#cli-app-reverb` are sent to the new
page (`/docs/reverb#cli-app-reverb`) by `assets/js/docs.js` using `assets/js/docs-anchors.js`.
`/docs/advanced` is a `noindex` page that does the same and otherwise goes to `/docs/api`. For the December 2026
moves, see [URLs](#urls).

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

