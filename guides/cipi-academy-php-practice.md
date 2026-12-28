# Cipi Academy | PHP and domains

> Compare PHP builds in the shell and on the web, measure JIT on two routes and check redirects and wildcard certificates on a test domain.

URL: https://cipi.sh/guides/cipi-academy-php-practice · Last updated: 2026-12-27 · By Andrea Pollastri · 3 min read · Category: Cipi Academy

Exercises 29–33 of the [Cipi Academy](https://cipi.sh/academy#practice). Use a staging site and a domain you control. The first exercise needs an Octane app running on FrankenPHP. Replace the example names with your own.

## 29. Which PHP build serves the shop?

A teammate checked PHP in a shell and reported a version. The shop serves requests through Octane and FrankenPHP. Check the build that handles those requests.

```bash
$ sudo cipi frankenphp
$ sudo cipi php list
```

Read the row for the Octane app first. Compare the PHP version in that build with the installed command-line versions. Keep the app name next to each observation.

**Check your result.** Use an existing private diagnostics route on staging to record the runtime version. Compare it with the build shown for the shop.

Avoid putting a public PHP information page online. It can expose environment and server details. [Read the docs on Laravel Octane](https://cipi.sh/docs/octane)

## 30. Two sites, two PHP versions

A legacy app still needs its current PHP version. The new shop can use a newer release. Inventory the server before planning an upgrade.

```bash
$ sudo cipi php list
$ sudo cipi app show shop
```

Read the available versions and the default. Then look at the app's selected version. Repeat the second command for the legacy site. Treat each app as a separate upgrade decision.

**Check your result.** On a copy of the shop, run its tests with the target version. Include a web request, a queued job and a scheduled command in the check.

An installed version is only a candidate. Confirm that the app and its required extensions support it. [Read the docs on PHP versions & php.ini](https://cipi.sh/docs/php)

## 31. Will JIT help this request?

One route calculates a large price matrix. Another waits on a database query. The same PHP change may affect them differently.

```bash
$ sudo cipi app jit shop --json
$ sudo cipi traffic shop --range=1h
```

Read the active JIT setting. On an isolated copy with request timing enabled, warm both routes and keep the data, concurrency and number of runs constant. Compare two equivalent configurations with and without JIT.

**Check your result.** Report the median for each route separately. Measure processor time too. Keep the configuration only when the improvement repeats.

A reduction in CPU time may barely move a request dominated by I/O. Report both measurements. [Read the docs on PHP JIT per app](https://cipi.sh/docs/php-jit)

## 32. Where does www land?

A customer bookmarks the www address. The team advertises the bare domain. Follow both requests before adding any forwarding rule.

```bash
$ sudo cipi alias list shop
$ sudo cipi www status shop
```

List the hostnames first. Check which direction the site redirects. Open an existing product under each name with a query string and inspect the first response and final address.

**Check your result.** The preferred URL should open directly. The alternative should arrive at the same product with the intended query string intact.

A redirect still needs a working TLS connection on the original HTTPS name. Check that certificate too. [Read the docs on Domains & aliases](https://cipi.sh/docs/domains)

## 33. One new tenant, three checks

A new tenant has a subdomain. DNS resolves, yet the site still shows a certificate warning. Check routing and certificate coverage independently.

```bash
$ sudo cipi alias list shop
$ sudo cipi ssl status
```

Use a disposable tenant under a domain you control. Compare the DNS answer, the Nginx wildcard alias and the names on the certificate. A certificate can cover a name that this app does not route.

**Check your result.** Open the tenant over HTTPS. Confirm the certificate name and a tenant-specific page marker. Test the bare domain separately.

A wildcard for one subdomain level does not automatically cover deeper names. [Read the docs on Wildcard domains](https://cipi.sh/docs/wildcard-domains)

## Reference docs

- [Laravel Octane](https://cipi.sh/docs/octane)
- [PHP versions & php.ini](https://cipi.sh/docs/php)
- [PHP JIT per app](https://cipi.sh/docs/php-jit)
- [Domains & aliases](https://cipi.sh/docs/domains)
- [Wildcard domains](https://cipi.sh/docs/wildcard-domains)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
