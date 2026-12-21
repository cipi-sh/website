---
title: "Fix a site's SEO and translate it without touching its code"
seo_title: "Edit titles, meta tags and translate a site from Nginx | Cipi Optimizer"
description: "How to change what a site answers from in front of it: titles and meta descriptions for pages the CMS won't let you edit, canonical tags, a redirect map for a migration, a banner on every page, a third-party script removed, lazy images — and a whole site served in another language from a translation memory. With rules in one JSON file, a preview that shows the difference before anyone sees it, versions and a rollback, and an honest list of when this is the wrong tool."
seo_description: "Change titles, meta tags, canonicals and redirects, lazy-load images and translate a site from Nginx, without touching its code. With preview and rollback."
lead: "The agency that built the site is gone. The CMS has no field for a meta description. The developer's next free slot is in March. And the pages need a title, a canonical and three hundred redirects by Friday. This is the tool for that Friday — and here is how not to regret it in March."
category: ops
order: 13
published: 2026-12-18
updated: 2026-12-18
howto: yes
keywords: change meta title without cms, edit html nginx rewrite, seo fix legacy site, redirect map site migration, translate website without plugin, nginx html rewriting njs, canonical tag fix nginx, lazy load images without code, edge seo
docs:
  - optimizer
  - redirects-proxies
  - page-cache
  - nginx
related:
  - nginx-page-cache-purge
  - move-wordpress-from-shared-hosting
  - wordpress-cache
faq:
  - Is this "edge SEO"? | Yes, done on your own server instead of a third party's network: the page is changed as it leaves Nginx. Visitors and crawlers get the same page — nothing is shown to one and hidden from the other.
  - Will Google see the changed title? | Google sees what your server answers, and that's the changed page. It doesn't know or care where in the server the title was set.
  - Does it work on a JavaScript single-page app? | Only for what's in the HTML the server sends. If the page is drawn in the browser from an API, there's little HTML to rewrite. Server-rendered apps — WordPress, Laravel Blade, Symfony, Next.js or Nuxt with SSR — work.
  - What happens if a rule is wrong? | Rules are checked before they're applied; what the compiler or Nginx refuses changes nothing. Every apply is a version, and `rollback` returns to the one before.
  - Does Cipi translate the texts? | No. It serves translations from a file you fill — by a translator, your team, or a machine translation you review. It tells you which texts visitors saw that had none.
  - Should I use this instead of fixing the site? | Use it to ship today and to cover what the site can't do. Then fix at the source what can be fixed at the source: two places that say what a page's title is are one too many.
---
Cipi Optimizer changes a page **between the app and the visitor**. The app makes the HTML it always made; Nginx rewrites it by your rules on the way out. Nothing is installed in the app, and turning it off gives the app's own pages back, byte for byte.

## 1. Start {#start}

```bash
$ sudo cipi optimizer engine install        # once per server
$ sudo cipi optimizer shop init             # a first /home/shop/optimizer.json
```

The rules are one JSON file in the app's home. Edit it with your editor of choice, keep it in Git if you like. Three commands matter:

```bash
$ sudo cipi optimizer shop check                     # are the rules well written?
$ sudo cipi optimizer shop preview /some/page        # the page before and after — nothing is applied
$ sudo cipi optimizer shop apply                     # now visitors get it
```

**Preview before every apply.** That's the whole discipline.

## 2. Titles and descriptions the CMS won't let you edit {#meta}

```json
{
  "rules": [
    {
      "id": "home", "match": "/",
      "set": {
        "title": "Handmade leather bags, made in Florence | Bottega Rossi",
        "meta.description": "Leather bags and wallets made by hand in our Florence workshop since 1962. Free shipping in the EU."
      }
    },
    {
      "id": "category-bags", "match": "/bags",
      "set": { "title": "Leather bags for women and men | Bottega Rossi", "meta.robots": "index,follow" }
    }
  ]
}
```

```bash
$ sudo cipi optimizer shop preview /
--- the app's page
+++ what a visitor gets
-<title>Home</title>
+<title>Handmade leather bags, made in Florence | Bottega Rossi</title>
+<meta name="description" content="Leather bags and wallets made by hand in our Florence workshop since 1962. Free shipping in the EU.">
```

`set` also takes Open Graph and Twitter tags (`og:title`, `og:image`, `twitter:card`) and `html.lang`.

For a hundred product pages, don't write a hundred rules in a flat list: nest them. The outer rule says what every product page shares, the inner ones name the pages.

```json
{
  "id": "products", "match": "/products/*",
  "set": { "og:type": "product", "og:site_name": "Bottega Rossi" },
  "rules": [
    { "id": "p-firenze", "match": "/products/firenze-tote", "set": { "title": "Firenze tote bag in vegetable-tanned leather | Bottega Rossi" } },
    { "id": "p-siena", "match": "/products/siena-wallet", "set": { "title": "Siena wallet, hand-stitched | Bottega Rossi" } }
  ]
}
```

## 3. Canonicals {#canonical}

The classic duplicate-content problem: `/bags`, `/bags?sort=price`, `/bags?utm_source=newsletter` are one page with three addresses.

```json
{ "id": "canonical", "match": "/*", "canonical": "no-query" }
```

Every page gets a canonical tag pointing at itself without the query string. For a page that should point somewhere else:

```json
{ "id": "old-sale", "match": "/sale-2025", "canonical": "https://shop.example.com/sale" }
```

## 4. A redirect map for a migration {#redirects}

The site moved from `/shop/product.php?id=…` to clean URLs, and the old addresses are in ten years of links.

```json
{
  "redirects": [
    { "from": "/chi-siamo.html", "to": "/about" },
    { "from": "/catalogo/*", "to": "/bags/*" },
    { "from": "/blog-old/*", "to": "https://journal.example.com/*", "status": 301 },
    { "from": "/promo", "to": "/sale", "status": 302 }
  ]
}
```

Up to two thousand, answered by Nginx itself before the app is asked — an export of the old sitemap, mapped in a spreadsheet, pasted in. They don't need the engine.

## 5. Change an element {#elements}

Anything you can point at with a CSS selector:

```json
{ "id": "banner", "match": "/*", "select": "header", "after": "<div class=\"notice\">Closed 24–26 December. Orders ship from the 27th.</div>" },
{ "id": "drop-old-chat", "match": "/*", "select": "script[src*='oldchat.example']", "remove": true },
{ "id": "external-links", "match": "/journal/*", "select": "article a[href^='http']", "attr": { "rel": "noopener nofollow", "target": "_blank" } },
{ "id": "phone", "match": "/*", "replace": { "text": "055 123456", "with": "055 654321" } },
{ "id": "verify", "match": "/", "head": "<meta name=\"google-site-verification\" content=\"…\">" }
```

A banner for the holidays, a dead third-party script gone, a phone number changed on four hundred pages, a verification tag in the head — each one a line, each one a `note` away from explaining itself to whoever reads the file next year:

```json
{ "id": "banner", "note": "Christmas closure — remove on 27 Dec", "match": "/*", "select": "header", "after": "…" }
```

## 6. Faster pages, for free {#performance}

```json
{
  "performance": { "lazy_images": true, "eager_images": 2, "defer_scripts": true, "defer_keep": ["jquery"], "preconnect": true, "images": ["webp"] }
}
```

```bash
$ sudo cipi optimizer shop images --formats=webp     # make the .webp copies next to the originals
```

Images below the first two load when they're scrolled to; external scripts stop blocking the page (except the ones you name); browsers that take WebP get the smaller file at the same address. On an old theme this is often the difference between a red and a green Core Web Vitals report.

Test a page that uses a slider or anything that measures images on load: `defer_scripts` is the one that can change behaviour. `preview` won't show it — open the page.

## 7. A second language {#translate}

The site is in Italian. You want `/en/…`.

```json
{ "translations": { "source": "it", "languages": ["en"], "skip": ["/admin/*", "/checkout/*"], "collect": true } }
```

```bash
$ sudo cipi optimizer shop apply
$ sudo cipi optimizer shop tm en set '{"Chi siamo": "About us", "Borse": "Bags", "Aggiungi al carrello": "Add to cart"}'
$ sudo cipi optimizer shop apply
```

A visitor who asks for `/en/chi-siamo` gets the page the app makes for `/chi-siamo`, with every text that's in the memory replaced, links pointing into `/en/`, `<html lang="en">` and `hreflang` tags on both versions.

Then let the site tell you what's missing:

```bash
$ sudo cipi optimizer shop missing --lang=en
  [en]  Spedizione gratuita in tutta Europa
  [en]  Fatto a mano a Firenze dal 1962
```

Translate those, `tm en set`, `apply`. Repeat until the list is short. A text with no translation shows in Italian — never a broken page.

This is good for a brochure site, a catalogue, a blog. Keep the checkout out of it (`skip`): prices, validation messages and emails come from the app, and a half-translated payment page costs sales.

## 8. When something looks wrong {#rollback}

```bash
$ sudo cipi optimizer shop versions
$ sudo cipi optimizer shop rollback          # the version before
$ sudo cipi optimizer shop off               # the app's own pages, untouched
```

## When not to use it {#when-not}

- **You can fix it in the app, this week.** Do that.
- **The page is drawn in the browser.** There's nothing in the HTML to change.
- **The markup changes often.** A selector tied to a class name breaks silently when the theme is updated. Run `preview` on your key pages after every theme update.
- **To show crawlers something different.** It can't, and you shouldn't.

Used for what it's good at, it turns "we need a developer" into a JSON file and a preview. Keep the file short, give every rule a note, and when the site is rebuilt, take the file to the meeting: it's the list of everything the old site couldn't do.
