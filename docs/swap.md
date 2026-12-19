# Swap

> See and resize the swap file of a Cipi server and set swappiness: how much swap a web and database server needs, and what it can and cannot do.

URL: https://cipi.sh/docs/swap · Last updated: 2026-12-18 · Section: Server & runtime

Swap is the disk standing in for memory when memory runs out. On a small server it is the difference between a slow minute and the kernel killing your database. Cipi creates a swap file at install — twice the memory, 4 GB at most — and `cipi swap` shows it and changes it.

```bash
$ sudo cipi swap                    # the swap file, what is used, swappiness   (--json)
$ sudo cipi swap resize 4G          # made again at that size
$ sudo cipi swap swappiness 10      # how eagerly memory is moved to swap
$ sudo cipi swap off                # turn it off (the file stays)
$ sudo cipi swap on
```

## How much

| Server memory | Swap that makes sense |
| --- | --- |
| 1–2 GB | As much as the memory, or twice |
| 4–8 GB | 2–4 GB |
| 16 GB and more | 2–4 GB: a cushion, not a plan |

Swap is there so that a peak — a deploy building assets while a backup runs and a queue is busy — is *slow* instead of *fatal*. It doesn't make a server that is always short of memory fast: if `sudo cipi swap` shows swap in use all day, the server needs more memory or fewer workers ([metrics](https://cipi.sh/docs/metrics) shows which).

```bash
$ sudo cipi swap resize 4G
```

`resize` turns swap off, makes the file again at the new size and turns it on. It needs the free memory to hold what is in swap right now — it checks, and refuses rather than starve the server — and the free disk for the file.

## Swappiness

```bash
$ sudo cipi swap swappiness 10
```

From 0 to 100: how readily the kernel moves memory to disk. Cipi sets **10** — use memory first, swap when it must — which is right for web servers and databases. Ubuntu's default of 60 swaps too early for them. Lower it to 1 on a database server that must never wait on the disk; there is rarely a reason to raise it.

## From the API, the SDK and cipi-cli

| | |
| --- | --- |
| **[REST API](https://cipi.sh/docs/api)** | `GET /api/swap`; `PUT /api/swap/size` `{size}`; `PUT /api/swap` `{enabled}`; `PUT /api/swap/swappiness` `{value}`. Abilities `status-view`, `services-manage` |
| **[PHP SDK](https://cipi.sh/docs/php-sdk)** | `$cipi->swap()->get()`, `->resize('4G')`, `->swappiness(10)`, `->setEnabled(false)` |
| **[cipi-cli](https://cipi.sh/docs/cli-client)** | `cipi-cli swap show`, `swap resize 4G`, `swap swappiness 10` |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
