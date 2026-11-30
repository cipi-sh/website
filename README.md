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

