# Zero Downtime: deploy every push, drop every attack

> Zero Downtime, a free browser game by Cipi: deploy every push to your Laravel and PHP apps, drop SQL injections, bots and botnets, and keep the error budget up.

URL: https://cipi.sh/game · Last updated: 2026-12-11

Game · free, in your browser

## Zero Downtime

It's 03:00 and you're on call. Pushes land on your apps, attacks pour in from the internet, and the error budget only goes one way. Deploy fast, drop every payload, and see how many waves your server lasts.

Rules

### How to play

One server, up to nine apps, one error budget. Every 30 seconds a new release, a little faster than the last.

#### Deploy

A push lands: the app glows and a bar starts running. Click it, or press its number, before the push goes stale. Fresh pushes pay more, and every four deploys in a row raise the combo, up to ×4.

#### Drop

Payloads fly in from every edge: `/wp-login.php`, `' OR 1=1--`, `<script>`. Click or tap them before they reach an app. Floods don't break in: they pile up load until the app answers 503.

#### Defend

Deploys brew coffee; defenses drink it. CrowdSec bans on its own, basic auth answers 401 everywhere, Zero Trust drops everything on screen, a rollback brings pwned apps back.

#### Survive

Breaches, stale pushes and downtime (a pwned app, or one down under a flood) burn the error budget; a finished wave gives some back. At zero the SLA is breached, the shift is over, and you get your final score with a blameless postmortem.

Along the way: Friday at 17:00, the front page of Hacker News, a `.env` leaked on GitHub, Dependabot, `composer update`, and a botnet every fifth wave. Power-ups drop now and then: coffee, a certificate renewal, Octane.

Real attacks

### Every attack in the game is one your server sees

The payloads come from any server's access log. The defenses are real Cipi commands, and on a real server most of them run without anyone clicking.

| Attack | In the game | On a Cipi server |
| --- | --- | --- |
| Bot probes | `/wp-login.php`, `/.env`: click, or CrowdSec | CrowdSec reads the Nginx logs, recognises scanners and exploit probes, and bans them at the firewall; unknown hostnames get an empty reply. [CrowdSec](https://cipi.sh/docs/crowdsec) |
| SSH brute force | Swarms of `root:123456`: click them all | Only 22, 80 and 443 are open, Fail2ban bans after three failed logins, the admin user is key-only, and Zero Trust can close port 22 altogether. [Firewall & bans](https://cipi.sh/docs/firewall), [Zero Trust](https://cipi.sh/docs/zero-trust) |
| SQL injection, XSS | `' OR 1=1--`, `<script>`: click | That one is your code's job: query bindings and Blade's `{{ }}`. Cipi makes sure a hole in one app stays there: each app has its own user, PHP pool, database and Valkey. [Security model](https://cipi.sh/docs/security-model) |
| Cryptominer | `xmrig`, four hits | The malware scan checks every night that no file changed without a deploy, then runs ClamAV on upload folders. [Malware scan](https://cipi.sh/docs/malware-scan) |
| Zero-day | `CVE-2026-…`, fast, two hits | PHP and the rest of the stack are patched every night, one component at a time. [Stack upgrades](https://cipi.sh/docs/stack-upgrades) |
| DoS and DDoS | `SYN` floods, `GET /` floods, Slowloris and a botnet: they push an app's load to 503. Zero Trust clears them | A Cloudflare Tunnel puts CDN, WAF and rate limits in front and the origin closes its ports, so floods hit Cloudflare, not your VPS; the page cache answers repeat visits without running PHP, and per-app limits keep a busy app from starving the others. [Zero Trust](https://cipi.sh/docs/zero-trust), [Page cache](https://cipi.sh/docs/page-cache), [Limits](https://cipi.sh/docs/limits) |
| A pwned app | Click it, or rollback | `sudo cipi deploy shop --rollback` switches back to the previous release; backups to S3 or SFTP cover the database and the files. [Deploying](https://cipi.sh/docs/deploying#commands), [Backups](https://cipi.sh/docs/backups) |

FAQ

### Questions about the game

#### Is it free? Do I need an account?

Free, no account, no download. It runs in your browser, on a laptop or a phone.

#### Is my score saved anywhere?

No. A shift ends with your final score and a blameless postmortem, and that's it: no leaderboard, no sign-up, nothing sent anywhere. The page only remembers whether you turned the sound off.

#### Can I play on a phone?

Yes. Tap the apps with a push and tap the attacks; the four defenses are buttons under the board. The full-screen button in the title bar gives you more room.

#### Are the attacks real?

The payloads are the ones any public server sees in its logs every day: scanners looking for `/wp-login.php` and `/.env`, SQL injection, XSS, SSH password guessing, SYN and HTTP floods, Slowloris. The defenses are real Cipi commands: [the table above](https://cipi.sh/game#threats) says what each one does on a real server. The addresses in the log are from the ranges reserved for documentation, so none of them is anybody's.

#### How is the score made?

Each deploy is worth 100 points, plus up to 50 if the push was fresh, times the combo (×0.5 every 4 deploys in a row, up to ×4). Dropped attacks add a few points each, a clean wave adds a bonus, and every breach or stale push takes points away. Deploys during Friday, 17:00 count double.

#### Any cheats?

A code from the eighties might get you some coffee. We didn't say which.

#### Can I read the source?

Yes: it's one file with no dependencies, `assets/js/game.js`, in the [website repository](https://github.com/cipi-sh/website) on GitHub, next to the rest of cipi.sh.

Get started

### SLA breached? Your real server is one command away.

On a fresh Ubuntu 24.04 or 26.04 VPS, over SSH. Zero-downtime deploys included, for real.

`wget -O - https://cipi.sh/setup.sh | bash`

[Read the Quickstart](https://cipi.sh/docs/quickstart) [One more shift](https://cipi.sh/game#zero-downtime)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
