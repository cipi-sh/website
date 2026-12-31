#!/usr/bin/env python3
"""Writes the clips of assets/js/clips.js — "the real panel, in motion" — from where things are in the panel.

The images are whole pages of the panel (img/gui/clip-*.webp, light and dark), made by cipi-sh/gui's
`dev/screenshots.py --clips`, which also writes clips.json: each image's height/width, and the centre of each
thing a clip points at, as fractions of the image. Copy that file to _source/clips.json with the images, then run
this: the cursor and the camera of every shot come from it, so nothing is measured by hand.

A shot here: (image, target, zoom, click, caption, ms). The camera centres on the target (zoom 1: the top of the
page); the cursor sits on it. Target None: no cursor.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(ROOT, 'assets/js/clips.js')
AT = json.load(open(os.path.join(ROOT, '_source/clips.json')))

CLIPS = [
    ('create', 'Create an app', 'Type, domain, repository: an isolated app in seconds', [
        ('clip-apps', 'list', 1, False, 'Every app of every server, in one list.', 1600),
        ('clip-apps', 'new', 1.6, True, 'New app.', 1500),
        ('clip-create-app', 'type', 1.25, True, 'Pick the type: Laravel, Symfony, WordPress, Node, Rust, Go, custom PHP or one from the marketplace.', 2200),
        ('clip-create-app', 'name', 1.35, True, 'Name, domain and Git repository. The form only offers what the server has installed.', 2400),
        ('clip-create-app', 'submit', 1.25, True, 'Create.', 1500),
        ('clip-job-credentials', 'check', 1.35, False, 'The job checks that the deploy key can read the repository.', 2400),
        ('clip-job-credentials', 'copy', 1.3, True, 'One-time credentials, with copy buttons. Never stored by the panel.', 2600),
    ]),
    ('marketplace', 'Install from the marketplace', '26 ready-made applications, configured', [
        ('clip-marketplace', 'type', 1.25, True, 'New app, then Marketplace: 26 open source applications.', 2200),
        ('clip-marketplace', 'app', 1.35, False, 'Each one says what it is for.', 1900),
        ('clip-marketplace-form', 'chosen', 1.35, True, 'Choose one: its licence, and what it needs on this server.', 2500),
        ('clip-marketplace-form', 'domain', 1.35, True, 'A name, a domain, the administrator.', 2200),
        ('clip-marketplace-form', 'submit', 1.25, True, 'Install.', 1500),
        ('clip-marketplace-result', 'address', 1.1, False, 'The job ends with the address and the administrator…', 2200),
        ('clip-marketplace-result', 'password', 1.2, True, '…and the password, once. The panel does not keep it.', 2600),
        ('clip-app-marketplace', 'password', 1.2, False, "Later, in the app's Overview: a new password, or the current release.", 2800),
    ]),
    ('deploy', 'Deploy and audit', 'Zero-downtime release, a log for every deploy', [
        ('clip-app-deploy', 'deploy', 1, False, 'The Deploy tab of an app.', 1500),
        ('clip-app-deploy', 'deploy', 1.7, True, 'Deploy now.', 1600),
        ('clip-job-deploy', None, 1.2, False, 'Deployer builds the new release next to the live one…', 2200),
        ('clip-job-deploy', 'log', 1.5, False, '…and swaps it in atomically. No downtime.', 2200),
        ('clip-app-deploy', 'audit', 1.6, False, 'Every deploy lands in a hash-chained audit: who, from where, how long.', 2800),
        ('clip-app-deploy', 'pipeline', 1.3, False, 'The pipeline is plain options: migrate, optimize, asset build, DB snapshot.', 2600),
    ]),
    ('env', 'Edit the environment', '.env with masked secrets and change tracking', [
        ('clip-app-env', 'value', 1, False, "The app's .env, key by key.", 1600),
        ('clip-app-env', 'secret', 1.6, False, 'Secrets stay masked until you ask.', 2000),
        ('clip-app-env-dirty', 'value', 1.6, True, 'Change a value: the panel tracks unsaved changes.', 2200),
        ('clip-app-env-dirty', 'save', 1.6, True, 'Save. It applies on the next deploy or config:cache.', 2200),
    ]),
    ('domains', 'Domains and HTTPS', "Aliases, Let's Encrypt, www or apex", [
        ('clip-app-domains', 'renew', 1, False, 'Primary domain and aliases, served by one vhost.', 1800),
        ('clip-app-domains', 'renew', 1.6, True, 'Issue or renew the certificate for every hostname.', 2400),
        ('clip-app-domains', 'www', 1.5, True, 'Make www or the apex canonical, with a 301.', 2400),
    ]),
    ('databases', 'Databases', 'MariaDB and PostgreSQL across servers', [
        ('clip-databases', 'restore', 1, False, 'Every database on every server, with its engine and size.', 2000),
        ('clip-databases', 'restore', 1.6, True, 'Back up, restore (also a dump from your computer), rotate the password.', 2600),
        ('clip-databases', 'new', 1.6, True, 'New database, linked to an app.', 2000),
    ]),
    ('elsewhere', 'A database elsewhere', 'A managed one, or another server', [
        ('clip-databases-none', 'note', 1.2, False, 'A server without a database server says so.', 2200),
        ('clip-create-app-database', 'where', 1.35, True, 'New app asks where the data goes: here, in a SQLite file, or elsewhere.', 2600),
        ('clip-create-app-database', 'host', 1.4, True, 'Elsewhere: its address, its name and its login.', 2200),
        ('clip-create-app-database', 'password', 1.4, False, 'The server tries the connection before it creates the app. The panel does not keep the password.', 3000),
    ]),
    ('brevo', 'Email through Brevo', 'Domains, DNS records, the log', [
        ('clip-brevo', 'domain', 1.3, False, 'The sending domains, and whether each one is authenticated.', 2200),
        ('clip-brevo-dns', 'records', 1.4, False, 'The records it needs, published on Cloudflare in one click.', 2500),
        ('clip-brevo-env', 'env', 1.4, False, 'The SMTP lines for the .env of an app.', 2200),
        ('clip-brevo-log', 'bounce', 1.4, False, 'And the log: what was delivered, and what came back.', 2600),
    ]),
    ('server', 'Server health', 'Fleet dashboard, services, metrics', [
        ('clip-dashboard', 'open', 1, False, 'Every server at a glance: CPU, memory, disk, services.', 2000),
        ('clip-dashboard', 'open', 1.6, True, 'Open one.', 1600),
        ('clip-server-overview', 'resources', 1.3, False, 'Resources, alerts from the monitor and health checks.', 2400),
        ('clip-server-overview', 'restart', 1.5, True, 'Services with restart, PHP-FPM pools, and a tab for everything else.', 2600),
        ('clip-server-metrics', 'chart', 1.15, False, 'And the Metrics tab: 30 days of history, refreshed live.', 2400),
    ]),
    ('metrics', 'Metrics & uptime', '30 days of history, live charts', [
        ('clip-server-metrics', 'chart', 1, False, 'Every minute: CPU, memory, load, network. Kept on the server.', 2200),
        ('clip-server-metrics', 'range', 1.7, True, 'From the last hour to 30 days.', 1900),
        ('clip-server-metrics', 'chart', 1.3, False, 'Deploys and incidents marked on every chart.', 2400),
        ('clip-metrics-hover', 'tip', 1.7, False, 'Hover: the time, the average and the peak.', 2300),
        ('clip-app-metrics', 'requests', 1.4, False, 'Per app: requests and 5xx, response time, PHP-FPM, queue workers.', 2600),
        ('clip-server-metrics', 'uptime', 1.25, False, '30 days of uptime per app, every event in one timeline.', 2600),
        ('clip-server-metrics', 'retention', 1.3, False, 'Retention, probe and heartbeat, from here or the CLI.', 2200),
    ]),
    ('notifications', 'Notifications', 'Email, Slack, Telegram, webhooks…', [
        ('clip-notifications', 'oncall', 1, False, 'Every channel of the server: where it sends, what it receives.', 2000),
        ('clip-notifications', 'oncall', 1.6, False, 'Each channel takes everything, or only some events.', 2400),
        ('clip-notifications', 'test', 1.6, True, 'Test it. A refused test says why.', 2000),
        ('clip-notifications', 'add', 1.6, True, 'Add a channel.', 1500),
        ('clip-notifications-add', 'type', 1.25, True, 'Pick the type: only its fields are asked.', 2200),
        ('clip-notifications-add', 'secret', 1.35, True, 'Secrets go to the server and never come back.', 2200),
        ('clip-notifications-events', 'mode', 1.35, True, 'What it receives: everything, or only some events.', 2200),
        ('clip-notifications-events', 'urgent', 1.4, True, 'Urgent: failures and security, for the phone. Deploys for the team chat.', 2400),
        ('clip-notifications-dirty', 'switch', 1.5, True, 'Choose which events notify, by category.', 2200),
        ('clip-notifications-dirty', 'save', 1.6, True, 'One save for every change.', 1900),
    ]),
    ('team', 'Invite a teammate', 'Roles and per-app permissions', [
        ('clip-team', 'accounts', 1, False, 'Admins see everything. Users see what they are given.', 1800),
        ('clip-team-invite', 'role', 1.4, True, 'Pick a role.', 1800),
        ('clip-team-invite', 'grant', 1.5, True, 'Grant per server, or per app: deploy, edit, environment, logs…', 2600),
        ('clip-team-invite', 'copy', 1.4, True, 'Create the invite link. It works once and expires in seven days.', 2400),
    ]),
]


def num(x: float) -> str:
    s = f'{x:.3f}'.rstrip('0').rstrip('.')
    return s[1:] if s.startswith('0.') else s


def shot(img, target, zoom, click, cap, ms):
    if img not in AT:
        sys.exit(f'clips: no {img} in _source/clips.json')
    at = AT[img]['at']
    if target is not None and target not in at:
        sys.exit(f'clips: {img} has no target {target}')
    x, y = at[target] if target else (.5, .45)
    cam = '[1, .5, 0]' if zoom == 1 else f'[{num(zoom)}, {num(x)}, {num(y)}]'
    cur = f'[{num(x)}, {num(y)}]' if target else 'null'
    return f"{{ img: '{img}', cam: {cam}, cur: {cur}{', click: true' if click else ''}, cap: {json.dumps(cap, ensure_ascii=False)}, ms: {ms} }}"


def block() -> str:
    used = sorted({s[0] for _, _, _, shots in CLIPS for s in shots})
    ar = ',\n        '.join(f"'{n}': {AT[n]['ar']}" for n in used)
    clips = []
    for key, title, sub, shots in CLIPS:
        body = ',\n                '.join(shot(*s) for s in shots)
        clips.append(f"        {key}: {{\n            title: {json.dumps(title)}, sub: {json.dumps(sub, ensure_ascii=False)},\n            shots: [\n                {body}\n            ]\n        }}")
    return ('var AR = { // height / width of each image: written by scripts/clips.py from _source/clips.json\n        ' + ar + '\n    };\n\n'
            '    // shot: { img, cam:[scale, fx, fy], cur:[x,y] | null, click:true, cap, ms } — scripts/clips.py\n'
            '    var CLIPS = {\n' + ',\n'.join(clips) + '\n    };\n    ')


src = open(JS).read()
a, b = src.index('var AR = '), src.index('var ORDER')
out = src[:a] + block() + src[b:]
if out != src:
    open(JS, 'w').write(out)
print('clips.js:', len(CLIPS), 'clips,', sum(len(c[3]) for c in CLIPS), 'shots')
