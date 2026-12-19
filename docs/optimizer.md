# Optimizer

> Cipi Optimizer changes what an app answers without touching its code: titles and meta tags, redirect maps, any element by CSS selector, translations and lazy images.

URL: https://cipi.sh/docs/optimizer · Last updated: 2026-12-19 · Section: Apps

Cipi Optimizer **changes what an app answers, without touching the app**. A title and a description for a page the CMS won't let you edit, a redirect map for a migration, a canonical tag, a banner, a script removed, a whole site served in another language from a translation memory, images that load lazily — written as rules in one JSON file, applied by Nginx on the way out.

Cipi Optimizer:

```console
$ sudo cipi optimizer shop init
✓ /home/shop/optimizer.json written — two rules to start from. Then: cipi optimizer shop check, cipi optimizer shop apply
$ sudo cipi optimizer shop preview /products/red-shoes
--- the app's page
+++ what a visitor gets
-<title>Red shoes</title>
+<title>Red running shoes — free returns | Shop</title>
+<link rel="canonical" href="https://shop.example.com/products/red-shoes">
$ sudo cipi optimizer shop apply
✓ Optimizer of 'shop': 4 rule(s) · 2 redirect(s) · performance: lazy_images, preconnect
$ sudo cipi optimizer shop rollback
✓ Optimizer of 'shop' is as it was at version 3 (applied again as a new version)
```

```bash
$ sudo cipi optimizer engine install          # once per server: the module that rewrites pages
$ sudo cipi optimizer shop init               # a first optimizer.json in the app's home
$ sudo cipi optimizer shop check              # are the rules well written? what would they do?
$ sudo cipi optimizer shop preview /pricing   # the page as the app makes it, and as a visitor would get it
$ sudo cipi optimizer shop apply              # compile the rules and give them to Nginx
$ sudo cipi optimizer shop versions           # what was applied, and when
$ sudo cipi optimizer shop rollback           # the version before
$ sudo cipi optimizer shop off                # the app answers as it always did (the rules stay)
```

## Where the rules live

In the app's home, as a file you can read, diff and commit:

| File | What it holds |
| --- | --- |
| `/home/<app>/optimizer.json` | The rules |
| `/home/<app>/optimizer/tm/<lang>.json` | A language's translation memory |

They are written by hand, by a deploy, by the panel or through the API — it is the same file. They are **data, never code**: nothing in them is executed.

**A change to the file does nothing until it is applied.** `apply` checks the rules, compiles them, hands them to Nginx and reloads it. Rules the compiler or Nginx refuses change nothing, and the command says which rule and why.

```json
{
  "enabled": true,
  "redirects": [
    { "from": "/old-pricing", "to": "/pricing" },
    { "from": "/blog-2019/*", "to": "/blog/*", "status": 308 }
  ],
  "rules": [
    { "id": "canonical", "match": "/*", "canonical": "no-query" },
    {
      "id": "products",
      "match": "/products/*",
      "set": { "og:type": "product" },
      "rules": [
        {
          "id": "red-shoes",
          "match": "/products/red-shoes",
          "set": {
            "title": "Red running shoes — free returns | Shop",
            "meta.description": "Light, breathable running shoes in red. Free returns for 30 days."
          }
        }
      ]
    },
    { "id": "promo", "match": "/", "select": "main", "prepend": "<p class=\"promo\">Free shipping this week</p>" },
    { "id": "old-chat", "match": "/*", "select": "script[src*='oldchat.example']", "remove": true }
  ],
  "performance": { "lazy_images": true, "eager_images": 2, "defer_scripts": true, "preconnect": true }
}
```

## Four things, each on its own

| | What | Done by |
| --- | --- | --- |
| **Redirects** | Old addresses to new ones, before the app is asked | Nginx itself |
| **Pages** | Title, description, canonical, any element by a CSS selector, texts replaced, response headers | The engine |
| **Translations** | A language as a folder in front of the address (`/en/…`), from a translation memory | The engine |
| **Performance** | Lazy images, deferred scripts, preconnect, your critical CSS inlined, `.webp` / `.avif` copies | The engine; image formats by Nginx itself |

The engine is Nginx's own JavaScript module (njs), running **inside Nginx**: no process more, no hop more. `sudo cipi optimizer engine install` adds it; redirects and image formats work without it.

## Redirects

```json
"redirects": [
  { "from": "/old", "to": "/new" },
  { "from": "/shop-old/*", "to": "/shop/*" },
  { "from": "/press", "to": "https://press.example.com/", "status": 302 }
]
```

`from` is a path, or a folder with `/*` at its end; a `*` in `to` stands for what the `*` matched. The status is `301` unless you say `302`, `307` or `308`. Up to 2,000 — a whole migration's map — looked up by Nginx without asking the app. For a redirect or two, [`cipi redirect`](https://cipi.sh/docs/redirects-proxies) is still the simple way.

## Page rules

A rule says **where** (`match`) and **what**.

| Key | Does |
| --- | --- |
| `match` | The address: `/pricing`, `/blog/*`, `/*`. `not` excludes addresses from it |
| `set` | The head: `title`, `meta.<name>` (`meta.description`, `meta.robots`), `og:<property>`, `twitter:<name>`, `html.lang`, `header.<Name>`. `null` removes a tag |
| `canonical` | `no-query` (the address without its query string), `self`, `none`, or an address |
| `headers` | Response headers to add or change |
| `head` | HTML added at the end of `<head>` |
| `select` | A CSS selector — then one of: `attr`, `text`, `html`, `remove`, `before`, `after`, `prepend`, `append`, `add_class`, `remove_class` |
| `replace` | `{ "text": "…", "with": "…" }`, or a list of them: a text replaced wherever it appears in the page's text |
| `rules` | Rules inside the rule: they apply only where the outer `match` does, and narrow it |
| `enabled`, `note` | Turn one rule off without deleting it; say why it's there |

**Rules inside rules** are how a large site stays readable: a rule for `/products/*` sets what every product page shares, and its inner rules name single products. Up to six levels, 300 rules in all. Rules apply in the order they are written, an outer rule before its inner ones: when two set the same thing, the later one — the one further in — wins.

```json
{ "id": "nofollow-external", "match": "/blog/*", "select": "article a[href^='http']", "attr": { "rel": "nofollow noopener", "target": "_blank" } }
```

## See it before anyone else does

```bash
$ sudo cipi optimizer shop preview /products/red-shoes
--- the app's page
+++ what a visitor gets
-<title>Red shoes</title>
+<title>Red running shoes — free returns | Shop</title>
+<link rel="canonical" href="https://shop.example.com/products/red-shoes">
$ sudo cipi optimizer shop preview /pricing --file=draft.json     # rules that are not applied yet
```

`preview` asks the app for the page, runs the rules on it and shows **a diff**: what the app made and what a visitor gets. With `--file=` or a JSON argument it does the same for rules that aren't applied — nothing changes for visitors while you try.

## Versions and the way back

```bash
$ sudo cipi optimizer shop versions
$ sudo cipi optimizer shop rollback          # the version before
$ sudo cipi optimizer shop rollback 12       # a version by its number
```

Every `apply` is kept as a version with its date and a summary. A rule that broke a layout is one command from gone.

## Translations

```json
"translations": { "source": "it", "languages": ["en", "de"], "skip": ["/admin/*", "/api/*"], "collect": true }
```

A language is **a folder in front of the address**. A visitor asks for `/en/chi-siamo`; the app is asked for `/chi-siamo`, the page it knows; its texts are looked up in the English translation memory; its links get `/en` in front, `<html lang>` becomes `en`, and every page gets its `hreflang` alternates.

The translation memory is a file of pairs, source text → translation:

```bash
$ sudo cipi optimizer shop tm en set '{"Chi siamo": "About us", "Aggiungi al carrello": "Add to cart"}'
$ sudo cipi optimizer shop tm en                    # what is translated
$ sudo cipi optimizer shop missing --lang=en        # texts a visitor saw that had no translation
```

With `"collect": true` the engine notes every text it met without a translation: `missing` is your to-do list, language by language. A text with no translation is served in the source language — a half-translated page, never a broken one. Mark what must not be translated with `translate="no"` or the class `notranslate`.

**Cipi doesn't translate**: it serves translations. Who writes them — a translator, your team, a machine translation you review — is up to you; the memory is a JSON file anyone can fill.

What this is good at: a brochure site, a catalogue, a blog, in languages the CMS was never set up for. What it is not: a replacement for real localisation in an app. Texts that JavaScript draws in the browser never pass through Nginx, and prices, dates, forms' validation messages and emails are the app's.

## Performance

```json
"performance": {
  "lazy_images": true, "eager_images": 2,
  "defer_scripts": true, "defer_keep": ["jquery", "/js/critical.js"],
  "preconnect": true,
  "critical_css": "resources/critical.css",
  "images": ["webp", "avif"]
}
```

| Key | Does |
| --- | --- |
| `lazy_images` | `loading="lazy"` and `decoding="async"` on images — except the first `eager_images`, which are the ones a visitor sees first |
| `defer_scripts` | `defer` on external scripts; a script whose address contains one of the texts in `defer_keep` is left as it is |
| `preconnect` | A `preconnect` hint for the other origins the page loads from |
| `critical_css` | **Your** file of critical CSS (a path in the app's current release, 150 KB at most), inlined in the head. Cipi doesn't work out which CSS is critical: you, or your build, do |
| `images` | Nginx serves `photo.webp` or `photo.avif` in place of `photo.jpg` to the browsers that take them — when the copy exists |

```bash
$ sudo cipi optimizer shop images --formats=webp,avif --quality=80    # make the copies
```

`images` makes the `.webp` / `.avif` copies next to the originals; run it after uploads, or from the scheduler. No HTML changes: the address stays `photo.jpg` and the answer is the smaller file.

## What goes through untouched

The engine only rewrites **HTML pages in UTF-8, up to 3 MB**. Everything else — JSON, files, images, a page in another encoding, a bigger one — goes through byte for byte. So does everything when the Optimizer is `off`.

With [the page cache](https://cipi.sh/docs/page-cache) on, Nginx keeps the page the app made and the rules run as it leaves: a change of rules shows at the next request, with nothing to empty.

## Before you rely on it

Changing a site from in front of it is powerful, and it has an honest cost.

- **Two places now say what a page is.** Someone edits the title in the CMS and nothing changes, because a rule sets it. Keep the rules few, give each a `note`, and fix at the source what can be fixed at the source.
- **A selector is tied to the markup.** A theme update that renames a class silently turns a rule into nothing. Run `preview` on the pages that matter after every change of theme: a rule that no longer matches shows as a page with no difference.
- **Only what Nginx sees.** A page drawn by JavaScript in the browser (a single-page app without server rendering) has little HTML to rewrite.
- **A little CPU on every page.** Parsing and rewriting HTML costs a few milliseconds per page on Nginx's side. On a busy site, count it.
- **It's your site's content.** Rewriting pages for search engines is fine when the visitor and the crawler get the same page — which is what this does. It doesn't serve crawlers something different, and shouldn't.

![The Optimizer tab of an app in the panel: on, version 7 applied three days ago, five page rules, three redirects, two languages; page rules nested by path — site on every page, home on / with title, meta description and canonical, products with an image attribute, old-brand with two replacements, checkout-noindex off — and redirects from /negozio, /old-blog/* and /promo with 301, 308 and 302](https://cipi.sh/img/gui/app-optimizer-light.webp)

*An app's **Optimizer** tab: page rules nested by path, edited in the page or as JSON, and the redirects nginx answers before the app is asked.*

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/optimizer`; `GET|PUT /api/apps/{name}/optimizer` (state, on/off); `GET|PUT …/optimizer/rules`; `POST …/optimizer/preview` `{path, rules}`; `GET …/optimizer/versions`, `POST …/optimizer/rollback`; `GET|PUT …/optimizer/tm/{lang}`; `GET|DELETE …/optimizer/missing`; `POST …/optimizer/images`; `GET /api/optimizer/engine`, `POST /api/optimizer/engine/install`. Abilities `optimizer-view`, `optimizer-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->optimizer()->apply('shop', $rules)`, `->preview('shop', '/pricing', $draft)`, `->rollback('shop')`, `->setTranslations('shop', 'en', [...])`, `->missing('shop', 'en')` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli optimizer apply shop optimizer.json`, `optimizer preview shop /pricing --rules draft.json`, `optimizer rollback shop`, `optimizer tm shop en`, `optimizer missing shop` |
| **[MCP](https://cipi.sh/docs/mcp)** | An agent can read an app's rules and status, preview a page with draft rules, and apply them |

Rules sent through the API become the app's `optimizer.json`, written as the app's user: there is one place that holds them, whoever wrote them last.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
