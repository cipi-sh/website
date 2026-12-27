# Cipi Academy | Follow a browser address

> Follow a blog redirect and a statistics proxy in Cipi GUI. Check both rules in the shell and predict the URL the customer will see.

URL: https://cipi.sh/guides/cipi-academy-panelrouting-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Does the browser leave the shop?** Open **Apps → shop → Routing**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

**Video: [Cipi Academy | Follow a browser address](https://cipi.sh/video/cipi-academy-panelrouting.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-panelrouting.vtt, Italian captions: https://cipi.sh/video/cipi-academy-panelrouting.it.vtt)

The blog has moved. The statistics page still belongs under the shop domain. Both involve another service, but the browser behaves differently.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=14) A narrow change
- [0:24](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=24) A new address
- [0:34](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=34) The same address
- [0:44](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=0) **The case.** Test a child path as well as the prefix itself. For the blog, inspect the first response and its Location header. For the statistics service, check the path received by the upstream. A reverse proxy can remove a prefix before forwarding.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=14) **Check the scope.** Open Routing. A whole app redirect covers every hostname. That would move the entire shop, so leave this form alone.
- [0:24](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=24) **Find the blog prefix.** Under Path redirects, find the blog rule. The trailing slash includes child paths. The browser receives a new address.
- [0:34](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=34) **Read the local upstream.** Below, the stats prefix goes to a local service. The proxy strips the prefix before forwarding. The browser keeps the shop address.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=44) From the shell, list redirects and proxies separately. Check which list contains the blog, and which one contains stats. Compare the first status code with the final address.

```bash
$ sudo cipi redirect list shop
$ sudo cipi proxy list shop
```

[Read the full command reference](https://cipi.sh/docs/redirects-proxies)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=54) **Which path keeps the shop in the address bar?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-panelrouting-tour#t=64) **The proxy on /stats/** A redirect returns a location to the browser. The proxy forwards the request inside the server.

Try exercise 34 — [A redirect or a proxy?](https://cipi.sh/guides/cipi-academy-web-practice#note-34) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Redirects & proxies](https://cipi.sh/docs/redirects-proxies)
- [Nginx](https://cipi.sh/docs/nginx)
- [Panel overview](https://cipi.sh/docs/gui-overview)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
