@section badges

Running a project on Cipi? A badge says so, and sends whoever is curious to cipi.sh. Four styles and five themes, each one in SVG and PNG, with the code for Markdown, HTML, e-mail and more. Free for any project deployed with Cipi: open source or not, yours or a client's.

<cipi-badges></cipi-badges>

## Every badge {#all}

Pick one below and the picker above shows its code. They're all in the [brand kit](/brand/cipi-brand-kit.zip) too, and listed with their sizes in [index.json](/brand/badges/index.json).

<cipi-badge-gallery></cipi-badge-gallery>

## Where to put it {#recipes}

### A README, next to other badges {#readme}

The small badge is 20 px tall, like the shields.io ones, so it sits on one row with your build, licence and version badges:

```markdown
[![Tests](https://github.com/acme/shop/actions/workflows/tests.yml/badge.svg)](https://github.com/acme/shop/actions)
[![Deployed with Cipi](https://cipi.sh/brand/badges/deployed-with-cipi-small-lime.svg)](https://cipi.sh)
```

On its own, under the project's title, the regular one reads better. GitHub shows the **Light & dark** snippet in the reader's theme: the light badge in light mode, the dark one in dark mode.

### A website footer {#footer}

The small or the large badge, next to the copyright line. On a dark footer, take the dark theme or outline white:

```html
<footer>
  <p>© 2026 Acme</p>
  <a href="https://cipi.sh"><img src="https://cipi.sh/brand/badges/deployed-with-cipi-large-dark.svg" width="228" height="40" alt="Deployed with Cipi"></a>
</footer>
```

The card has more room for the words: it suits an about page, or a footer with columns.

### From your own server {#self-host}

An image linked from cipi.sh is fetched from cipi.sh by every visitor's browser. To keep every request on your own domain, for your privacy policy or a Content-Security-Policy that allows images from `'self'` only, copy the file into the app. In a Laravel app, into `public/`:

```bash
$ curl -fsSL -o public/images/deployed-with-cipi.svg https://cipi.sh/brand/badges/deployed-with-cipi-regular-lime.svg
```

```blade
<a href="https://cipi.sh"><img src="{{ asset('images/deployed-with-cipi.svg') }}" width="166" height="28" alt="Deployed with Cipi"></a>
```

Or paste the **Inline SVG** snippet: the badge is then part of the page, with no request at all.

### WordPress {#wordpress}

Add a *Custom HTML* block to the footer, in the Site Editor or in a footer widget area, and paste the **HTML** snippet.

### E-mail signatures and documents {#email}

Mail clients and office suites often refuse SVG. Use the **PNG for e-mail** snippet, or insert the *PNG 2x* file and set its width to the badge's size: twice the pixels, sharp on high-density screens.

## Guidelines {#rules}

- Use a badge on a project that is deployed with Cipi: a site, an app, an API, a client's project you run on it.
- Link it to `https://cipi.sh`, and keep the alt text *Deployed with Cipi*: it's what a screen reader says. In a page in another language, translate it.
- Use the files as they are. Don't recolour, stretch, round the corners or retype the words; for another size, scale the SVG keeping its proportions, or take another style.
- Leave some room around it, at least as wide as the mark inside the badge.
- The badge says the project runs on Cipi. It doesn't say that Cipi made, reviewed or endorses it.

The rest of the brand, the logo, the colours and the brand kit, is on [Brand & logo](/docs/brand).

## For contributors {#source}

Every badge is made by `scripts/brand.py` in the [website repository](https://github.com/cipi-sh/website), with the rest of the brand kit: from the palette, the wordmark outline, and `_source/brand/badge-text.json`, the words *deployed with* in Schibsted Grotesk turned into outlines by `scripts/badge_text.py`. No badge needs a font, so each one looks the same in a README, an e-mail or a PNG. The snippets of this page are in `scripts/badges.py`.
