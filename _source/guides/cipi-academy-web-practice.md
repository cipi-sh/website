---
title: "Cipi Academy | Web and mail"
seo_title: "Cipi Academy | Web and mail in five exercises"
description: Follow a redirect, check a protected preview, identify an HTTP/3 connection, review trusted proxies and trace one email to a controlled inbox.
seo_description: Follow a redirect, check a protected preview, identify an HTTP/3 connection, review trusted proxies and trace one email to a controlled inbox.
lead: A request can go through a proxy, a password prompt and a redirect before it reaches your app. Learn what the browser can tell you at each step. Then follow one message leaving the server.
category: academy
order: 34
published: 2026-12-27
updated: 2026-12-27
keywords: Cipi Academy, Redirects & proxies, Basic auth, Nginx, The visitor's real IP, Mailer (SMTP)
related:
  - cipi-academy-access-tour
  - cipi-academy-preview-tour
  - cipi-academy-metrics-practice
docs:
  - redirects-proxies
  - basic-auth
  - nginx
  - real-ip
  - mailer
---
Exercises 34–38 of the [Cipi Academy](/academy#practice). Use a test domain, a private browser window and an inbox you control. For proxy checks, you need to know which service sits in front of the site. Replace the example names with your own.

## 34. A redirect or a proxy? {#note-34}

The blog moved to another address. The reports service should stay under the shop domain. These two changes need different behaviour in the browser.

```bash
$ sudo cipi redirect list shop
$ sudo cipi proxy list shop
```

Choose one existing rule of each type in a test app. A redirect sends a new location to the browser. A proxy lets Nginx contact the other service while the original address stays visible.

**Check your result.** Record the first status, the Location header if present and the address after the navigation. Confirm which backend actually answered the reports path.

Check both the prefix and a child path. A working landing page can hide a broken asset path. [Read the docs on Redirects & proxies](/docs/redirects-proxies)

## 35. A private preview and a public check {#note-35}

A client preview asks for a password. The team also expects health checks to work. Review exactly which paths should answer without the browser session.

```bash
$ sudo cipi basicauth status shop --json
```

On a protected test app, inspect the enabled flag and the Agent policy. In a fresh browser, request the homepage without signing in. Check the expected health URL separately.

**Check your result.** Confirm the page challenges an anonymous browser. Then verify that the permitted service check works under its configured policy.

Do not put a username and password in a URL. Keep credentials and the list of users out of screenshots. [Read the docs on Basic auth](/docs/basic-auth)

## 36. Is this request using HTTP/3? {#note-36}

The browser reports a different protocol from the one you expected. A proxy may sit between it and the origin.

```bash
$ sudo cipi nginx http3 status
```

Record the origin setting. In browser developer tools enable the Protocol column and reload a public staging page. Identify whether the browser is talking directly to the origin or to an edge service.

**Check your result.** Write down the two observations alongside the hostnames. Explain which connection each measurement describes.

A response served from a browser cache may have no new network request. Use a fresh request for the comparison. [Read the docs on Nginx](/docs/nginx)

## 37. Why do the requests share an address? {#note-37}

The test shop sits behind a reverse proxy. The access log shows one source for every visitor. Check how the server determines the original address.

```bash
$ sudo cipi nginx real-ip status
$ sudo cipi nginx real-ip sources
```

Draw the path from the browser through the known proxy to the origin. Compare the trusted source configuration with that path and the provider documentation. Use two authorised test clients.

**Check your result.** Compare two new log entries privately. Confirm the expected distinction without publishing client addresses.

Forwarded headers are meaningful only from a trusted proxy. Do not broaden trust to make a chart look right. [Read the docs on The visitor's real IP](/docs/real-ip)

## 38. Can this domain send mail? {#note-38}

The shop can create invoices, but customers say the confirmation is missing. Check the domain separately from the application's mail queue.

```bash
$ sudo cipi mailer check example.com
```

Replace the sample name with the test sending domain. Review the DNS checks for the sender. Distinguish the domain records from reverse DNS, which normally belongs to the IP provider.

**Check your result.** Use a controlled recipient for one test invoice. Match its message identifier in the application and the received headers.

A passing DNS check cannot guarantee inbox placement. Check the delivery response and spam folder. [Read the docs on Mailer (SMTP)](/docs/mailer)
