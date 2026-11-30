# PHP JIT per app

> Turn PHP's OPcache JIT on or off for a single app, on PHP-FPM or Octane, with checks before and after, and learn when JIT actually helps a Laravel or PHP app.

URL: https://cipi.sh/docs/php-jit · Last updated: 2026-11-28 · Section: Apps

PHP's JIT compiles hot code to machine code. It helps CPU-bound work (calculations, big collections, heavy templating) and does little for requests that mostly wait on the database. Cipi turns it on for **one app**, FPM or Octane, and checks it before and after.

## Commands

```bash
$ sudo cipi app jit myapp on                         # tracing mode, 128M buffer
$ sudo cipi app jit myapp on --mode=function --buffer=256M
$ sudo cipi app jit myapp off
$ sudo cipi app jit myapp --json                     # current state
```

## Safety checks

| Check | When | If it fails |
| --- | --- | --- |
| PHP can start with JIT (no Xdebug/pcov, JIT compiled in) | Before | Refused, nothing written |
| PHP-FPM active / Octane answering | After | Previous setting restored |

## Where it is set

| Runtime | Where the setting goes | Side effect |
| --- | --- | --- |
| PHP-FPM | The app's pool, plus a small server-wide file that makes JIT startable for that PHP version | Restarts that version's PHP-FPM (all its apps, briefly) |
| Octane | The app's own ini directory | Restarts only that app's Octane |

A value forced with [cipi ini](https://cipi.sh/docs/php#cli-ini) wins. `sudo cipi app convert` resets JIT. Panel API: `GET|PUT /api/apps/{name}/jit`.

> [!TIP]
> Measure before and after on your real workload; keep JIT only where it pays.

> [!NOTE]
> JIT and OPcache make PHP run faster. For pages that are the same for every visitor there is something quicker than running PHP: not running it — the [page cache](https://cipi.sh/docs/page-cache).

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
