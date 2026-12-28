---
title: "Cipi Academy | Follow a browser address"
seo_title: "Cipi Academy | Follow a browser address"
description: Follow a blog redirect and a statistics proxy in Cipi GUI. Check both rules in the shell and predict the URL the customer will see.
seo_description: Follow a blog redirect and a statistics proxy in Cipi GUI. Check both rules in the shell and predict the URL the customer will see.
lead: The blog has moved. The statistics page still belongs under the shop domain. Both involve another service, but the browser behaves differently.
category: academy
order: 56
published: 2026-12-27
updated: 2026-12-27
video: panelrouting
keywords: Cipi Academy, Cipi GUI, Cipi CLI, Redirects & proxies, Routing
related:
  - cipi-academy-access-tour
  - cipi-academy-web-practice
  - cipi-academy-gui-tour
docs:
  - redirects-proxies
  - nginx
  - gui-overview
---
**Does the browser leave the shop?** Open **Apps → shop → Routing**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

<cipi-academy video="panelrouting"></cipi-academy>

[0:00](#t=0) **The case.** Test a child path as well as the prefix itself. For the blog, inspect the first response and its Location header. For the statistics service, check the path received by the upstream. A reverse proxy can remove a prefix before forwarding.

## Read the panel

- [0:14](#t=14) **Check the scope.** Open Routing. A whole app redirect covers every hostname. That would move the entire shop, so leave this form alone.
- [0:24](#t=24) **Find the blog prefix.** Under Path redirects, find the blog rule. The trailing slash includes child paths. The browser receives a new address.
- [0:34](#t=34) **Read the local upstream.** Below, the stats prefix goes to a local service. The proxy strips the prefix before forwarding. The browser keeps the shop address.

## Check from the command line

[0:44](#t=44) From the shell, list redirects and proxies separately. Check which list contains the blog, and which one contains stats. Compare the first status code with the final address.

```bash
$ sudo cipi redirect list shop
$ sudo cipi proxy list shop
```

[Read the full command reference](/docs/redirects-proxies)

## Make the call

[0:54](#t=54) **Which path keeps the shop in the address bar?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **The proxy on /stats/** A redirect returns a location to the browser. The proxy forwards the request inside the server.

Try exercise 34 — [A redirect or a proxy?](/guides/cipi-academy-web-practice#note-34) — or go back to [the learning paths](/academy#path).
