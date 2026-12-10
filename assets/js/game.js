/* Cipi — Zero Downtime (/game): a deploy-and-defend arcade.
   Pushes land on your apps: deploy them before they go stale. Attacks fly at your server: drop them
   before they land. Keep the error budget above zero. No dependencies, no network, no scores kept:
   the only thing this page stores is whether the sound is on (localStorage). */
(function () {
    'use strict';

    var root = document.getElementById('zero-downtime');
    if (!root || !document.createElement('canvas').getContext) return;

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var DEBUG = location.hash === '#zd-debug';
    var TOUCH = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches;

    // ------------------------------------------------------------------ data

    var APPS = [
        { name: 'shop', kind: 'Laravel' }, { name: 'blog', kind: 'WordPress' }, { name: 'api', kind: 'Octane' },
        { name: 'admin', kind: 'Filament' }, { name: 'crm', kind: 'Symfony' }, { name: 'docs', kind: 'Static' },
        { name: 'pay', kind: 'Laravel Go' }, { name: 'search', kind: 'Laravel Rust' }, { name: 'www', kind: 'PHP' }
    ];
    var ORDER = [4, 1, 7, 3, 5, 0, 2, 6, 8]; // grid slot of each app, centre first

    var COMMITS = ['fix typo', 'wip', 'final-final-v2', 'revert "revert"', 'works on my machine', 'add tests (finally)',
        'bump deps', 'hotfix: prod', 'remove dd()', 'N+1 begone', 'chore: pint', 'feat: dark mode', 'please work',
        'yolo', 'fix the fix', 'upgrade to PHP 8.6', 'cache all the things', 'trust me', 'small change, huge diff',
        'fix: timezones (again)', 'feat: AI', 'update .env.example', 'add missing index', 'fix CORS (maybe)', 'lgtm',
        'rename everything', 'php artisan optimize', 'it compiles', 'remove console.log', 'feat: checkout v2'];

    var FOES = {
        probe: { name: 'Bot probe', labels: ['/wp-login.php', '/.env', '/phpmyadmin', '/.git/config', '/xmlrpc.php', '/vendor/phpunit'], color: '#F0B35A', speed: 50, hp: 1, r: 8, pts: 10 },
        sqli: { name: 'SQL injection', labels: ["' OR 1=1--", 'UNION SELECT *', "'; DROP TABLE users;--", "admin'--"], color: '#F4776B', speed: 64, hp: 1, r: 8, pts: 15 },
        ssh: { name: 'SSH brute force', labels: ['root:root', 'root:123456', 'admin:admin', 'ubuntu:ubuntu', 'root:hunter2', 'pi:raspberry'], color: '#67D4E4', speed: 78, hp: 1, r: 6, pts: 5 },
        xss: { name: 'XSS', labels: ['<script>', '<img onerror>', 'javascript:', '<svg onload>'], color: '#E879F9', speed: 60, hp: 1, r: 8, pts: 15 },
        miner: { name: 'Cryptominer', labels: ['xmrig'], color: '#FB923C', speed: 28, hp: 4, r: 14, pts: 50 },
        cve: { name: 'Zero-day', labels: ['CVE'], color: '#FF4D4D', speed: 108, hp: 2, r: 9, pts: 40 },
        ddos: { name: 'HTTP flood', labels: ['GET /'], color: '#8FA396', speed: 88, hp: 1, r: 4, pts: 3, load: 9 },
        syn: { name: 'SYN flood', labels: ['SYN'], color: '#38BDF8', speed: 104, hp: 1, r: 3.5, pts: 2, load: 8 },
        slowloris: { name: 'Slowloris', labels: ['Slowloris'], color: '#FACC15', speed: 24, hp: 3, r: 12, pts: 35, load: 120 },
        boss: { name: 'Botnet', labels: ['BOTNET C2'], color: '#FF4D4D', speed: 15, hp: 30, r: 34, pts: 1000 }
    };

    var ABILITIES = [
        { id: 'crowdsec', key: 'Q', name: 'CrowdSec', cmd: 'cipi crowdsec enable', cost: 2, dur: 8, tip: 'Bans attackers on its own for 8 s' },
        { id: 'basicauth', key: 'W', name: 'Basic auth', cmd: 'cipi basicauth enable', cost: 2, dur: 6, tip: 'Every app answers 401 for 6 s' },
        { id: 'zt', key: 'E', name: 'Zero Trust', cmd: 'cipi zt lockdown', cost: 4, dur: 0, tip: 'Drops every attack on screen' },
        { id: 'rollback', key: 'R', name: 'Rollback', cmd: 'cipi deploy --rollback', cost: 1, dur: 0, tip: 'Restores every pwned app' }
    ];

    var EVENTS = {
        friday: { title: 'Friday, 17:00', sub: 'Pushes everywhere, deploys pay double. What could go wrong?', dur: 12 },
        hn: { title: 'Front page of Hacker News', sub: 'A flood of GET / is coming: drop it before it lands', dur: 10 },
        env: { title: '.env leaked on GitHub', sub: 'Every attacker is going for the same app', dur: 11 },
        dependabot: { title: 'Dependabot opened 9 PRs', sub: 'Every app has a push waiting', dur: 4 },
        composer: { title: 'composer update', sub: 'Half of Packagist is downloading: deploys are slow', dur: 10 }
    };

    var CAUSES = {
        probe: ['bots found /wp-login.php', 'CrowdSec reads those patterns and bans them for you.'],
        sqli: ['unescaped input', 'query bindings, and fewer raw queries.'],
        ssh: ['password logins on port 22', 'SSH keys, and port 22 behind Zero Trust.'],
        xss: ['{!! $html !!}', '{{ $html }}.'],
        miner: ['a cryptominer on the box', 'a nightly malware scan (cipi scan enable).'],
        cve: ['a zero-day', 'patch day was yesterday.'],
        ddos: ['the front page of Hacker News', 'Cloudflare in front of the origin.'],
        dos: ['a DoS: nobody got in, the apps just stopped answering', 'Cloudflare in front, the page cache, and per-app limits.'],
        boss: ['a botnet', 'more coffee.'],
        missed: ['pushes waited too long', 'let the Agent deploy on push.']
    };

    // ------------------------------------------------------------------ helpers

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
    function hash() { var s = ''; for (var i = 0; i < 7; i++) s += '0123456789abcdef'[Math.floor(Math.random() * 16)]; return s; }
    function ip() { return pick(['192.0.2.', '198.51.100.', '203.0.113.']) + Math.floor(rnd(2, 254)); } // RFC 5737: documentation ranges
    function hexA(hex, a) {
        var n = parseInt(hex.slice(1), 16);
        return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
    }
    function lerpColor(p) { // 1 → lime, .5 → amber, 0 → red
        return p > .5 ? '#A3E635' : p > .25 ? '#F0B35A' : '#F4776B';
    }

    var muted = false;
    try { muted = localStorage.getItem('cipi-zd-sound') === 'off'; } catch (e) {}

    // ------------------------------------------------------------------ sound (tiny WebAudio synth, no files)

    var AC = null, lastBlip = 0;
    function audio() {
        if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
        if (AC.state === 'suspended') AC.resume();
        return AC;
    }
    function tone(f, d, type, vol, f2, delay) {
        if (muted || run.auto) return;
        var a = audio(); if (!a) return;
        var t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
        o.type = type || 'square';
        o.frequency.setValueAtTime(f, t);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol || 0.04, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(a.destination);
        o.start(t); o.stop(t + d + 0.03);
    }
    function noise(d, vol) {
        if (muted || run.auto) return;
        var a = audio(); if (!a) return;
        var b = a.createBuffer(1, Math.floor(a.sampleRate * d), a.sampleRate), ch = b.getChannelData(0);
        for (var i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
        var s = a.createBufferSource(), g = a.createGain(), fl = a.createBiquadFilter();
        fl.type = 'lowpass'; fl.frequency.value = 900;
        g.gain.value = vol || 0.1;
        s.buffer = b; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start();
    }
    var SFX = {
        drop: function () { var n = performance.now(); if (n - lastBlip < 35) return; lastBlip = n; tone(rnd(820, 980), 0.06, 'square', 0.025, 420); },
        deploy: function () { tone(330, 0.08, 'triangle', 0.04, 660); },
        live: function () { tone(660, 0.08, 'triangle', 0.05); tone(990, 0.14, 'triangle', 0.05, null, 0.07); },
        breach: function () { noise(0.4, 0.14); tone(120, 0.45, 'sawtooth', 0.06, 50); },
        miss: function () { tone(240, 0.3, 'sawtooth', 0.035, 150); },
        power: function () { tone(220, 0.35, 'sine', 0.07, 880); tone(440, 0.35, 'triangle', 0.03, 1320, 0.05); },
        nuke: function () { noise(0.6, 0.12); tone(80, 0.7, 'sine', 0.12, 640); },
        deny: function () { tone(140, 0.12, 'square', 0.03); },
        pick: function () { tone(1200, 0.06, 'sine', 0.05, 1800); tone(1800, 0.08, 'sine', 0.04, null, 0.05); },
        wave: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.12, 'triangle', 0.045, null, i * 0.08); }); },
        over: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.22, 'sawtooth', 0.04, null, i * 0.16); }); },
        boss: function () { tone(70, 0.9, 'sawtooth', 0.06, 55); tone(105, 0.9, 'square', 0.03, 80, 0.1); }
    };

    // ------------------------------------------------------------------ DOM

    function el(tag, cls, html) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html != null) e.innerHTML = html;
        return e;
    }
    var ICON = {
        pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg>',
        play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
        sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>',
        mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" fill="currentColor" stroke="none"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
        fs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
        coffee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9h12v6a4 4 0 01-4 4H8a4 4 0 01-4-4z"/><path d="M16 11h1.5a2.5 2.5 0 010 5H16M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3"/></svg>',
        mark: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="28" height="28" fill="#F2F4F1"/><rect x="34" y="2" width="28" height="28" fill="#84CC16"/><rect x="2" y="34" width="28" height="28" fill="#F2F4F1"/><rect x="34" y="34" width="28" height="28" fill="#F2F4F1"/><path d="M40 9l7 7-7 7" fill="none" stroke="#14201A" stroke-width="4"/><rect x="49" y="20" width="8" height="4" fill="#14201A"/></svg>',
        share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>'
    };

    root.innerHTML = '';
    root.classList.add('zd', 'zd--title');

    var bar = el('div', 'zd-bar',
        '<span class="zd-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="zd-path">on-call@vps-01: ~/zero-downtime</span>' +
        '<span class="zd-bar-act">' +
        '<button class="zd-ic" type="button" data-act="pause" aria-label="Pause" title="Pause (P)">' + ICON.pause + '</button>' +
        '<button class="zd-ic" type="button" data-act="mute" aria-label="Sound" title="Sound (M)"></button>' +
        '<button class="zd-ic" type="button" data-act="fs" aria-label="Full screen" title="Full screen">' + ICON.fs + '</button>' +
        '</span>');
    var hudBox = el('div', 'zd-hud',
        '<div class="zd-stat"><small>Score</small><b data-hud="score">0</b></div>' +
        '<div class="zd-stat"><small>Deploys</small><b data-hud="deploys">0</b></div>' +
        '<div class="zd-stat"><small>Breaches</small><b data-hud="breaches">0</b></div>' +
        '<div class="zd-stat"><small>Wave</small><b data-hud="wave">–</b></div>' +
        '<div class="zd-stat zd-combo"><small>Combo</small><b data-hud="combo">x1</b></div>' +
        '<div class="zd-budget"><small>Error budget <b data-hud="budgetTxt">100%</b></small><span class="zd-meter"><i data-hud="budget"></i></span></div>' +
        '<div class="zd-stat zd-coffee" title="Coffee: deploys brew it, defenses drink it"><small>Coffee</small><b>' + ICON.coffee + '<span data-hud="coffee">2</span></b><span class="zd-cmeter"><i data-hud="cfill"></i></span></div>');
    var main = el('div', 'zd-main');
    var stage = el('div', 'zd-stage');
    var cv = el('canvas');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Zero Downtime: a grid of apps on your server, pushes waiting to be deployed and attacks flying in from the edges.');
    var eventBox = el('div', 'zd-event');
    eventBox.hidden = true;
    var toasts = el('div', 'zd-toasts');
    var ovTitle = el('div', 'zd-ov zd-ov--title');
    var ovPause = el('div', 'zd-ov zd-ov--pause');
    var ovOver = el('div', 'zd-ov zd-ov--over');
    ovPause.hidden = ovOver.hidden = true;
    stage.append(cv, eventBox, toasts, ovTitle, ovPause, ovOver);
    var logBox = el('div', 'zd-log', '<div class="zd-log-h">tail -f /var/log/cipi.log</div>');
    var logList = el('ol');
    logBox.appendChild(logList);
    main.append(stage, logBox);
    var abBox = el('div', 'zd-abs');
    var abBtns = ABILITIES.map(function (a, i) {
        var b = el('button', 'zd-ab',
            '<kbd>' + a.key + '</kbd><span class="zd-ab-n"><b>' + a.name + '</b><code>' + a.cmd + '</code></span>' +
            '<span class="zd-ab-c" aria-label="' + a.cost + ' coffee">' + new Array(a.cost + 1).join('<i></i>') + '</span><span class="zd-ab-p" aria-hidden="true"></span>');
        b.type = 'button';
        b.title = a.tip + ' · costs ' + a.cost + ' coffee · key ' + a.key;
        b.setAttribute('aria-label', a.name + ': ' + a.tip + ', costs ' + a.cost + ' coffee, key ' + a.key);
        b.addEventListener('click', function () { useAbility(i); });
        abBox.appendChild(b);
        return b;
    });
    var live = el('p', 'zd-sr');
    live.setAttribute('aria-live', 'polite');
    root.append(bar, hudBox, main, abBox, live);

    var hudEl = {};
    root.querySelectorAll('[data-hud]').forEach(function (n) { hudEl[n.getAttribute('data-hud')] = n; });
    var hudCache = {};
    function hud(k, v) {
        if (hudCache[k] === v) return;
        hudCache[k] = v;
        if (k === 'budget') { hudEl.budget.style.width = v + '%'; hudEl.budget.parentNode.setAttribute('data-level', v > 50 ? 'ok' : v > 25 ? 'warn' : 'crit'); }
        else if (k === 'cfill') hudEl.cfill.style.width = v + '%';
        else if (hudEl[k]) hudEl[k].textContent = v;
    }
    function setMuteIcon() {
        var b = bar.querySelector('[data-act="mute"]');
        b.innerHTML = muted ? ICON.mute : ICON.sound;
        b.setAttribute('aria-pressed', muted ? 'true' : 'false');
        b.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
    }
    setMuteIcon();

    var logged = 0, logWindow = 0;
    function log(html, cls, force) {
        var now = performance.now();
        if (now - logWindow > 1000) { logWindow = now; logged = 0; }
        if (!force && ++logged > 5) return; // floods (DDoS, CrowdSec) stay readable
        var li = el('li', cls || '', '<span class="zd-t">' + clock() + '</span> ' + html);
        logList.appendChild(li);
        while (logList.children.length > 80) logList.removeChild(logList.firstChild);
        logBox.scrollTop = logBox.scrollHeight;
    }
    function clock() { // the shift starts at 03:00, like every good incident
        var s = Math.floor(10800 + (run ? run.t : 0));
        var h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, x = s % 60;
        return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x;
    }
    function say(t) { live.textContent = t; }
    function toast(html, cls) {
        var t = el('div', 'zd-toast ' + (cls || ''), html);
        toasts.appendChild(t);
        setTimeout(function () { t.classList.add('out'); }, 2600);
        setTimeout(function () { t.remove(); }, 3100);
    }

    // ------------------------------------------------------------------ layout

    var ctx = cv.getContext('2d');
    var W = 800, H = 500, M = 500, U = 1, CS = 90, GAP = 14, GX = 0, GY = 0, CX = 0, CY = 0, dpr = 1;
    var bgLayer = document.createElement('canvas');
    var cells = ORDER.map(function (slot, n) { return { slot: slot, app: APPS[n], order: n, x: 0, y: 0 }; })
        .sort(function (a, b) { return a.slot - b.slot; });

    function layout() {
        var r = stage.getBoundingClientRect();
        W = Math.max(280, r.width); H = Math.max(280, r.height);
        dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        M = Math.min(W, H);
        U = clamp(M / 520, 0.62, 1.3);
        CS = clamp(M * 0.17, 54, 104);
        GAP = CS * 0.16;
        var g = CS * 3 + GAP * 2;
        CX = W / 2; CY = H / 2 + CS * 0.08;
        GX = CX - g / 2; GY = CY - g / 2;
        cells.forEach(function (c) {
            c.x = GX + (c.slot % 3) * (CS + GAP) + CS / 2;
            c.y = GY + Math.floor(c.slot / 3) * (CS + GAP) + CS / 2;
        });
        drawBackgroundLayer();
    }

    function drawBackgroundLayer() {
        bgLayer.width = cv.width; bgLayer.height = cv.height;
        var b = bgLayer.getContext('2d');
        b.setTransform(dpr, 0, 0, dpr, 0, 0);
        var g = b.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * 0.75);
        g.addColorStop(0, '#111A15'); g.addColorStop(1, '#080C0A');
        b.fillStyle = g; b.fillRect(0, 0, W, H);
        b.fillStyle = 'rgba(163,230,53,.07)';
        for (var x = 14; x < W; x += 28) for (var y = 14; y < H; y += 28) b.fillRect(x, y, 1.2, 1.2);
        b.strokeStyle = 'rgba(163,230,53,.07)';
        b.setLineDash([3, 7]);
        [1.15, 1.75, 2.5].forEach(function (k) {
            b.beginPath(); b.arc(CX, CY, CS * 1.5 * k + GAP, 0, Math.PI * 2); b.stroke();
        });
        b.setLineDash([]);
        // the server: a frame around the apps
        var p = CS * 0.3, gw = CS * 3 + GAP * 2;
        rr(b, GX - p, GY - p - CS * 0.2, gw + p * 2, gw + p * 2 + CS * 0.2, CS * 0.16);
        b.fillStyle = 'rgba(13,19,16,.92)'; b.fill();
        b.strokeStyle = 'rgba(163,230,53,.22)'; b.lineWidth = 1.2; b.stroke();
        b.fillStyle = '#7A8B80';
        b.font = '600 ' + Math.round(10 * U + 1) + 'px "JetBrains Mono", ui-monospace, monospace';
        b.textBaseline = 'middle';
        b.fillText('vps-01 · ubuntu 26.04 · cipi', GX - p + CS * 0.18, GY - p + CS * 0.02);
        ['#F4776B', '#F0B35A', '#A3E635'].forEach(function (c, i) {
            b.fillStyle = c;
            b.beginPath(); b.arc(GX + gw + p - CS * 0.18 - i * 10, GY - p + CS * 0.02, 2.6, 0, Math.PI * 2); b.fill();
        });
    }

    function rr(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r);
        c.closePath();
    }

    // ------------------------------------------------------------------ run state

    var state = 'title'; // title | play | pause | over
    var run = null;

    function cfg(w) {
        return {
            apps: Math.min(9, 3 + w),
            commitEvery: Math.max(0.5, 2.3 * Math.pow(0.9, w - 1)),
            commitTimeout: Math.max(3.4, 7.5 - 0.42 * (w - 1)),
            foeEvery: Math.max(0.24, 1.75 * Math.pow(0.84, w - 1)),
            speed: Math.min(2.1, 1 + 0.08 * (w - 1)),
            len: 30
        };
    }

    function newRun(auto) {
        cells.forEach(function (c) {
            c.active = false; c.state = 'idle'; c.born = 0; c.commit = null; c.prog = 0; c.flash = 0; c.hit = 0; c.target = false;
            c.load = 0; c.over = 0;
        });
        return {
            auto: !!auto, t: 0, wave: 0, waveT: 0, phase: 'break', breakT: 1.8, c: cfg(1),
            score: 0, deploys: 0, blocks: 0, breaches: 0, missed: 0, combo: 0, maxCombo: 0,
            budget: 100, coffee: 2, nextCommit: 1.2, nextFoe: 2.2, waveBreaches: 0, waveMissed: 0,
            foes: [], parts: [], drops: [], texts: [], rings: [], zaps: [], banner: null,
            active: {}, cool: {}, event: null, eventAt: -1, boss: null, bossDone: false, spawnHold: 0,
            turretT: 0, shake: 0, flash: 0, causes: {}, hintDeploy: true, hintDrop: true, sudo: false, aiT: 0
        };
    }

    function activeCells() { return cells.filter(function (c) { return c.active; }); }

    function startWave() {
        var R = run;
        R.wave++;
        R.waveT = 0; R.phase = 'wave'; R.waveBreaches = 0; R.waveMissed = 0;
        R.c = cfg(R.wave);
        R.boss = null; R.bossDone = false;
        var fresh = [];
        cells.forEach(function (c) {
            if (!c.active && c.app && c.order < R.c.apps) { c.active = true; c.born = 0; fresh.push(c.app.name); }
        });
        var boss = R.wave % 5 === 0;
        R.c.len = boss ? 999 : 30;
        R.eventAt = !boss && R.wave >= 2 && Math.random() < 0.75 ? rnd(7, 16) : -1;
        var tag = 'v1.' + (R.wave - 1) + '.0';
        R.banner = { title: boss ? 'Wave ' + R.wave + ' · Boss' : 'Wave ' + R.wave, sub: boss ? 'A botnet is coming for your server' : 'release ' + tag + (fresh.length && R.wave > 1 ? ' · new app: ' + fresh.join(', ') : ''), t: 0, dur: 2.6 };
        if (!R.auto) {
            if (R.wave === 1) {
                log('<span class="d">$</span> cipi app list · <b>' + fresh.length + '</b> apps online', 'd', true);
            } else {
                fresh.forEach(function (n) {
                    var c = cells.filter(function (x) { return x.app.name === n; })[0];
                    log('<span class="d">$</span> sudo cipi app create ' + n + ' <span class="d"># ' + c.app.kind + '</span>', '', true);
                });
            }
            log('<span class="w">» wave ' + R.wave + '</span> ' + (boss ? '<span class="e">botnet inbound</span>' : 'release ' + tag), 'w', true);
            say('Wave ' + R.wave + (boss ? ', boss wave' : ''));
            SFX.wave();
            if (boss) setTimeout(SFX.boss, 600);
        }
    }

    function endWave() {
        var R = run;
        R.phase = 'break'; R.breakT = 0;
        endEvent();
        cells.forEach(function (c) { if (c.state === 'pending') { c.state = 'idle'; c.commit = null; } });
        R.foes.forEach(function (f) { burst(f.x, f.y, FOES[f.type].color, 4); });
        R.foes = [];
        R.budget = Math.min(100, R.budget + 8);
        var clean = R.waveBreaches === 0 && R.waveMissed === 0;
        if (clean) {
            var bonus = 200 * R.wave;
            R.score += bonus;
            R.banner = { title: 'Clean release', sub: '+' + fmt(bonus) + ' · no breaches, no stale pushes', t: 0, dur: 2.4 };
        } else {
            R.banner = { title: 'Wave ' + R.wave + ' shipped', sub: '+8% error budget', t: 0, dur: 2.2 };
        }
        if (!R.auto) {
            log('<span class="o">✓</span> wave ' + R.wave + ' shipped' + (clean ? ' · <span class="o">clean release +' + fmt(200 * R.wave) + '</span>' : ''), 'o', true);
            SFX.wave();
        }
        if (R.auto && R.wave >= 3) { run = newRun(true); }
    }

    // ------------------------------------------------------------------ spawns

    function spawnCommit(c) {
        var R = run;
        c.state = 'pending';
        c.commit = { hash: hash(), msg: pick(COMMITS), t0: R.t, timeout: R.c.commitTimeout * (R.event && R.event.id === 'friday' ? 1.1 : 1) };
        if (!R.auto) log('<span class="c">↳ push</span> <b>' + c.app.name + '</b> <span class="h">' + c.commit.hash + '</span> <span class="d">"' + esc(c.commit.msg) + '"</span>');
    }

    function edgePoint() {
        var per = 2 * (W + H), d = Math.random() * per, m = 18;
        if (d < W) return [d, -m];
        if (d < W + H) return [W + m, d - W];
        if (d < 2 * W + H) return [d - W - H, H + m];
        return [-m, d - 2 * W - H];
    }

    function chooseTarget() {
        var R = run, list = activeCells();
        if (R.event && R.event.id === 'env' && R.event.target) return R.event.target;
        var ok = list.filter(function (c) { return c.state !== 'breached' && c.state !== 'restoring'; });
        return pick(ok.length ? ok : list);
    }

    function spawnFoe(type, at, target) {
        var R = run, d = FOES[type], p = at || edgePoint(), tg = target || chooseTarget();
        if (!tg) return null;
        var label = pick(d.labels);
        if (type === 'cve') label = 'CVE-2026-' + Math.floor(rnd(1000, 9999));
        var hp = d.hp + (type === 'boss' ? 10 * (Math.floor(R.wave / 5) - 1) : 0);
        var f = {
            type: type, x: p[0], y: p[1], tg: tg, hp: hp, max: hp, r: d.r * U, label: label,
            sp: d.speed * U * R.c.speed * rnd(0.9, 1.1), age: 0, ph: Math.random() * 6.3, dx: 0, dy: 0, hurt: 0,
            ip: ip(), lw: 0, emit: 1.5, ai: rnd(0.35, 1.1)
        };
        ctx.font = fontMono(10);
        f.lw = ctx.measureText(label).width;
        R.foes.push(f);
        return f;
    }

    function spawnWaveFoe(force) {
        var R = run, w = R.wave;
        var pool = [['probe', 5], ['sqli', 4]];
        if (w >= 2) pool.push(['ssh', 2.4], ['syn', 1.6]);
        if (w >= 3) pool.push(['xss', 3], ['miner', 1], ['slowloris', 1], ['httpflood', 0.9]);
        if (w >= 4) pool.push(['cve', 1 + w * 0.1]);
        var tot = pool.reduce(function (s, p) { return s + p[1]; }, 0), r = Math.random() * tot, type = 'probe';
        for (var i = 0; i < pool.length; i++) { r -= pool[i][1]; if (r <= 0) { type = pool[i][0]; break; } }
        if (force) type = force;
        if (type === 'syn') { // a SYN flood: a fast stream of half-open connections at one app
            var sa = edgePoint(), st = chooseTarget(), sn = Math.floor(rnd(9, 14) + w * 0.4);
            for (var j = 0; j < sn; j++) {
                var sf = spawnFoe('syn', [sa[0] + rnd(-40, 40), sa[1] + rnd(-40, 40)], st);
                if (sf) { sf.delay = j * 0.07; sf.quiet = j > 0; }
            }
            if (!R.auto) log('<span class="c">[kernel]</span> TCP: possible SYN flooding on port 443. Sending cookies.');
            return;
        }
        if (type === 'httpflood') { // a DDoS: GET / from three sides at once
            for (var e = 0; e < 3; e++) {
                var ha = edgePoint(), ht = chooseTarget(), hn = Math.floor(rnd(5, 8));
                for (var q = 0; q < hn; q++) {
                    var hf = spawnFoe('ddos', [ha[0] + rnd(-35, 35), ha[1] + rnd(-35, 35)], ht);
                    if (hf) hf.delay = q * 0.12;
                }
            }
            if (!R.auto) log('<span class="w">[nginx]</span> request rate ×40 from a botnet · <span class="d">HTTP flood</span>');
            return;
        }
        if (type === 'ssh') { // brute force comes in swarms, from one place
            var at = edgePoint(), tg = chooseTarget(), n = Math.floor(rnd(4, 7));
            for (var k = 0; k < n; k++) {
                var f = spawnFoe('ssh', [at[0] + rnd(-30, 30), at[1] + rnd(-30, 30)], tg);
                if (f) { f.sp *= rnd(0.85, 1.15); if (k) f.quiet = true; }
            }
            if (!R.auto) log('<span class="c">[sshd]</span> failed password for root from ' + ip() + ' <span class="d">×' + n + '</span>');
            return;
        }
        spawnFoe(type);
        if (w >= 4 && Math.random() < Math.min(0.45, 0.08 * w)) spawnFoe(type === 'miner' || type === 'slowloris' ? 'probe' : type); // later waves come in pairs
    }

    // ------------------------------------------------------------------ events

    function startEvent(id) {
        var R = run, E = EVENTS[id];
        R.event = { id: id, t: 0, dur: E.dur };
        if (id === 'env') {
            var list = activeCells().filter(function (c) { return c.state !== 'breached'; });
            R.event.target = pick(list.length ? list : activeCells());
            R.event.target.target = true;
        }
        if (id === 'dependabot') activeCells().forEach(function (c) { if (c.state === 'idle') spawnCommit(c); });
        if (R.auto) return;
        eventBox.innerHTML = '<b>' + esc(E.title) + (id === 'env' ? ' · ' + R.event.target.app.name : '') + '</b><span>' + esc(E.sub) + '</span><i></i>';
        eventBox.hidden = false;
        eventBox.classList.remove('in'); void eventBox.offsetWidth; eventBox.classList.add('in');
        log('<span class="w">[event]</span> ' + esc(E.title) + (id === 'env' ? ' (' + R.event.target.app.name + ')' : ''), 'w', true);
        say(E.title + '. ' + E.sub);
        tone(880, 0.1, 'square', 0.04); tone(660, 0.1, 'square', 0.04, null, 0.12); tone(880, 0.1, 'square', 0.04, null, 0.24);
    }
    function endEvent() {
        var R = run;
        if (!R.event) return;
        if (R.event.target) R.event.target.target = false;
        R.event = null;
        eventBox.hidden = true;
    }
    function ev(id) { return run.event && run.event.id === id; }

    // ------------------------------------------------------------------ actions

    function cellAction(c) {
        var R = run;
        if (!c || !c.active || c.born < 1) return;
        if (c.over > 0 && c.state !== 'breached') {
            c.hit = 0.3;
            if (!R.auto && performance.now() - (c.nopeAt || 0) > 900) { c.nopeAt = performance.now(); log('<span class="d">$</span> sudo cipi deploy ' + c.app.name + ' <span class="w">· 503: the app is overloaded, wait or drop the flood</span>'); SFX.deny(); }
            return;
        }
        if (c.state === 'pending') {
            c.state = 'deploying'; c.prog = 0;
            c.dur = R.active.octane > 0 ? 0.08 : 0.7 * (ev('composer') ? 2.6 : 1);
            c.waited = R.t - c.commit.t0;
            R.hintDeploy = false;
            if (!R.auto) { log('<span class="d">$</span> sudo cipi deploy ' + c.app.name); SFX.deploy(); }
        } else if (c.state === 'breached') {
            c.state = 'restoring'; c.prog = 0; c.dur = 1.1;
            if (!R.auto) { log('<span class="d">$</span> sudo cipi deploy ' + c.app.name + ' --rollback'); SFX.deploy(); }
        } else if (c.state === 'idle' && !R.auto) {
            c.hit = 0.25;
            if (performance.now() - (c.nopeAt || 0) > 1500) { c.nopeAt = performance.now(); log('<span class="d">$</span> sudo cipi deploy ' + c.app.name + ' <span class="d">· Already up to date.</span>'); }
        }
    }

    function deployDone(c) {
        var R = run;
        R.deploys++; R.combo++;
        R.maxCombo = Math.max(R.maxCombo, R.combo);
        var mult = multiplier(), fresh = 1 - clamp(c.waited / c.commit.timeout, 0, 1);
        var pts = Math.round((100 + 50 * fresh) * mult * (ev('friday') ? 2 : 1));
        R.score += pts;
        R.coffee = Math.min(9, R.coffee + 0.5);
        c.state = 'idle'; c.flash = 1; c.commit = null;
        burst(c.x, c.y, '#A3E635', reduce ? 6 : 14, true);
        floatText(c.x, c.y - CS * 0.62, '+' + pts, '#A3E635', 1);
        if (!R.auto) {
            log('<span class="o">✓</span> <b>' + c.app.name + '</b> live · release ' + releaseId() + ' <span class="d">· 0s downtime</span>', 'o');
            SFX.live();
            if (R.combo > 0 && R.combo % 4 === 0 && mult > 1) floatText(CX, GY - CS * 0.7, 'COMBO x' + mult, '#F0B35A', 1.3);
        }
    }

    function releaseId() {
        var d = new Date();
        function p(n) { return (n < 10 ? '0' : '') + n; }
        return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + clock().replace(/:/g, '');
    }

    function multiplier() { return Math.min(4, 1 + 0.5 * Math.floor(run.combo / 4)); }

    function missDeploy(c) {
        var R = run;
        c.state = 'idle'; c.commit = null; c.hit = 0.5;
        R.missed++; R.waveMissed++; R.combo = 0;
        R.budget -= 6; R.score = Math.max(0, R.score - 50);
        R.causes.missed = (R.causes.missed || 0) + 1;
        floatText(c.x, c.y - CS * 0.62, 'stale push −6%', '#F0B35A', 0.9);
        if (!R.auto) { log('<span class="w">[pager]</span> a push waited too long on <b>' + c.app.name + '</b> · the PM noticed', 'w', true); SFX.miss(); }
    }

    function breach(c, f) {
        var R = run, type = f.type;
        if (c.state === 'breached' || c.state === 'restoring') {
            R.budget -= 2;
            floatText(c.x, c.y, '−2%', '#F4776B', 0.8);
            return;
        }
        c.state = 'breached'; c.commit = null; c.prog = 0;
        R.breaches++; R.waveBreaches++; R.combo = 0;
        R.budget -= 12; R.score = Math.max(0, R.score - 150);
        R.causes[type] = (R.causes[type] || 0) + 1;
        R.shake = 12; R.flash = 0.35;
        burst(c.x, c.y, '#F4776B', reduce ? 8 : 22);
        floatText(c.x, c.y - CS * 0.62, 'BREACH −12%', '#F4776B', 1.1);
        if (!R.auto) {
            log('<span class="e">[!!] BREACH</span> on <b>' + c.app.name + '</b>: ' + esc(f.label) + ' <span class="d">· error budget −12%</span>', 'e', true);
            SFX.breach();
        }
    }

    function overload(c, f) { // DoS: nobody gets in, the app just stops answering
        var R = run, d = FOES[f.type];
        burst(f.x, f.y, d.color, f.type === 'slowloris' ? 10 : 2);
        R.budget -= f.type === 'slowloris' ? 3 : 0.3;
        R.shake = Math.max(R.shake, f.type === 'slowloris' ? 6 : 2);
        if (c.state === 'breached' || c.state === 'restoring') return;
        c.load = Math.min(100, c.load + d.load);
        if (f.type === 'slowloris' && !R.auto) log('<span class="w">[nginx]</span> <b>' + c.app.name + '</b>: 512 connections held open, one byte at a time <span class="d">(Slowloris)</span>', 'w');
        if (c.load >= 100 && c.over <= 0) {
            c.over = 5; c.hit = 0.4;
            R.combo = 0;
            R.causes.dos = (R.causes.dos || 0) + 1;
            floatText(c.x, c.y - CS * 0.62, '503 · overloaded', '#F0B35A', 1.1);
            if (!R.auto) {
                log('<span class="w">[!] 503</span> on <b>' + c.app.name + '</b>: upstream overloaded by ' + d.name + ' <span class="d">· down until it drains</span>', 'w', true);
                tone(180, 0.3, 'square', 0.04, 90);
            }
        }
    }

    function hitFoe(f, how) {
        var R = run;
        if (f.dead) return;
        f.hp--; f.hurt = 0.15;
        R.hintDrop = false;
        if (f.hp > 0) { burst(f.x, f.y, FOES[f.type].color, 3); if (!R.auto) SFX.drop(); return; }
        killFoe(f, how);
    }

    function killFoe(f, how) {
        var R = run, d = FOES[f.type];
        f.dead = true;
        R.blocks++;
        R.score += d.pts;
        R.coffee = Math.min(9, R.coffee + (f.type === 'ddos' || f.type === 'syn' ? 0.01 : 0.04));
        burst(f.x, f.y, d.color, f.type === 'boss' ? 60 : reduce ? 4 : 9);
        var tiny = f.type === 'ddos' || f.type === 'syn';
        if (!tiny && f.type !== 'boss') floatText(f.x, f.y - 12, how === 'basicauth' ? '401' : '+' + d.pts, how === 'basicauth' ? '#A3E635' : d.color, 0.7);
        if (f.type === 'boss') {
            R.boss = null; R.bossDone = true; R.shake = 16; R.flash = 0.5;
            ring(f.x, f.y, '#FF4D4D', M * 0.7);
            floatText(f.x, f.y, 'BOTNET DOWN +' + d.pts, '#A3E635', 1.6);
            if (!R.auto) { log('<span class="o">[crowdsec]</span> C2 server taken down · ' + fmt(d.pts) + ' pts', 'o', true); SFX.nuke(); say('Botnet taken down'); }
        }
        if (!R.auto) {
            SFX.drop();
            if (!f.quiet && f.type !== 'ddos' && f.type !== 'syn') {
                if (how === 'crowdsec') log('<span class="c">[crowdsec]</span> ban ' + f.ip + ' <span class="d">(' + d.name.toLowerCase() + ', 4h)</span>');
                else if (how === 'basicauth') log('<span class="c">[nginx]</span> 401 ' + esc(f.label) + ' <span class="d">→ ' + f.tg.app.name + '</span>');
                else if (how !== 'zt') log('<span class="c">[ufw]</span> DROP ' + f.ip + ' → ' + f.tg.app.name + ' <span class="d">' + esc(f.label) + '</span>');
            }
        }
        // something to pick up, now and then
        var r = Math.random();
        if (f.type !== 'ddos' && f.type !== 'syn' && f.type !== 'boss') {
            if (r < 0.07) drop('coffee', f.x, f.y);
            else if (r < 0.095) drop('ssl', f.x, f.y);
            else if (r < 0.115) drop('octane', f.x, f.y);
        } else if (f.type === 'boss') { drop('coffee', f.x - 24, f.y); drop('ssl', f.x + 24, f.y); }
    }

    function drop(kind, x, y) {
        run.drops.push({ kind: kind, x: clamp(x, 24, W - 24), y: clamp(y, 24, H - 24), t: 0, life: 5.5 });
    }

    function pickDrop(d) {
        var R = run;
        d.dead = true;
        if (d.kind === 'coffee') { R.coffee = Math.min(9, R.coffee + 1); floatText(d.x, d.y - 14, '+1 coffee', '#F0B35A', 0.9); if (!R.auto) log('<span class="w">☕</span> fresh coffee'); }
        if (d.kind === 'ssl') { R.budget = Math.min(100, R.budget + 8); floatText(d.x, d.y - 14, '+8% budget', '#A3E635', 0.9); if (!R.auto) log('<span class="o">[certbot]</span> certificates renewed · <span class="o">+8% error budget</span>'); }
        if (d.kind === 'octane') { R.active.octane = 8; floatText(d.x, d.y - 14, 'Octane: instant deploys', '#67D4E4', 1.1); if (!R.auto) log('<span class="c">[octane]</span> workers warm · deploys are instant for 8s'); }
        ring(d.x, d.y, '#F0B35A', 40);
        if (!R.auto) SFX.pick();
    }

    function useAbility(i) {
        var R = run, a = ABILITIES[i];
        if (state !== 'play' || !R) return;
        if (R.cool[a.id] > 0 || R.active[a.id] > 0) return;
        if (a.id === 'rollback' && !activeCells().some(function (c) { return c.state === 'breached' || c.state === 'restoring'; })) {
            deny(i, 'nothing to roll back'); return;
        }
        if (R.coffee < a.cost) { deny(i, 'not enough coffee (' + a.cost + ' needed)'); return; }
        R.coffee -= a.cost;
        R.cool[a.id] = 0.8;
        log('<span class="d">$</span> sudo ' + a.cmd, 'c', true);
        if (a.dur) R.active[a.id] = a.dur;
        if (a.id === 'crowdsec') { SFX.power(); ring(CX, CY, '#67D4E4', M * 0.6); }
        if (a.id === 'basicauth') { SFX.power(); ring(CX, CY, '#A3E635', CS * 2.6); }
        if (a.id === 'zt') {
            var n = 0;
            R.foes.forEach(function (f) {
                if (f.type === 'boss') { f.hp = Math.max(1, f.hp - 8); f.hurt = 0.3; return; }
                n++; killFoe(f, 'zt');
            });
            R.foes = R.foes.filter(function (f) { return !f.dead; });
            R.spawnHold = 2.5; R.flash = 0.45; R.shake = 8;
            cells.forEach(function (c) { c.load = 0; c.over = 0; });
            ring(CX, CY, '#A3E635', Math.max(W, H));
            SFX.nuke();
            log('<span class="o">[zt]</span> lockdown: origin ports closed · ' + n + ' connections dropped', 'o', true);
        }
        if (a.id === 'rollback') {
            activeCells().forEach(function (c) {
                if (c.state === 'breached' || c.state === 'restoring') {
                    c.state = 'idle'; c.flash = 0.8; burst(c.x, c.y, '#67D4E4', 10, true);
                    log('<span class="o">✓</span> <b>' + c.app.name + '</b> rolled back to the last good release', 'o', true);
                }
            });
            SFX.power();
        }
        abBtns[i].classList.add('fire');
        setTimeout(function () { abBtns[i].classList.remove('fire'); }, 300);
    }

    function deny(i, why) {
        SFX.deny();
        abBtns[i].classList.remove('nope'); void abBtns[i].offsetWidth; abBtns[i].classList.add('nope');
        log('<span class="d">' + esc(ABILITIES[i].name) + ':</span> ' + why, 'd', true);
    }

    // ------------------------------------------------------------------ effects

    function burst(x, y, color, n, square) {
        var R = run;
        if (R.parts.length > 420) return;
        for (var i = 0; i < n; i++) {
            var a = Math.random() * Math.PI * 2, s = rnd(40, square ? 190 : 150) * U;
            R.parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.35, 0.8), t: 0, c: color, s: rnd(2, square ? 6 : 4) * U });
        }
    }
    function ring(x, y, color, r) { run.rings.push({ x: x, y: y, c: color, r: r, t: 0, life: 0.6 }); }
    function floatText(x, y, s, color, life) { run.texts.push({ x: x, y: y, s: s, c: color, t: 0, life: life || 0.8 }); }

    // ------------------------------------------------------------------ update

    function update(dt) {
        var R = run;
        R.t += dt;
        Object.keys(R.active).forEach(function (k) { if (R.active[k] > 0) R.active[k] -= dt; });
        Object.keys(R.cool).forEach(function (k) { if (R.cool[k] > 0) R.cool[k] -= dt; });
        if (R.spawnHold > 0) R.spawnHold -= dt;
        R.shake = Math.max(0, R.shake - dt * 40);
        R.flash = Math.max(0, R.flash - dt);
        if (R.banner) { R.banner.t += dt; if (R.banner.t > R.banner.dur) R.banner = null; }

        if (R.phase === 'break') {
            R.breakT += dt;
            if (R.breakT > 3) startWave();
        } else if (R.phase === 'wave') {
            R.waveT += dt;
            var boss = R.wave % 5 === 0;
            // pushes
            R.nextCommit -= dt * (ev('friday') ? 2.2 : 1);
            if (R.nextCommit <= 0) {
                var idle = activeCells().filter(function (c) { return c.state === 'idle' && c.born >= 1; });
                if (idle.length) { spawnCommit(pick(idle)); R.nextCommit = R.c.commitEvery * rnd(0.75, 1.25); }
                else R.nextCommit = 0.3;
            }
            // attacks
            if (R.spawnHold <= 0) {
                R.nextFoe -= dt * (ev('env') ? 1.5 : 1) * (boss ? 0.55 : 1);
                if (R.nextFoe <= 0) { spawnWaveFoe(); R.nextFoe = R.c.foeEvery * rnd(0.6, 1.4); }
                if (ev('hn') && Math.random() < dt * 9) spawnFoe('ddos');
            }
            // boss
            if (boss && !R.boss && !R.bossDone && R.waveT > 2.5) {
                var at = edgePoint();
                R.boss = spawnFoe('boss', at, cells[4]);
                if (!R.auto) log('<span class="e">[!!] botnet C2 detected</span> at ' + ip() + ' · it is spawning floods', 'e', true);
            }
            if (boss && R.bossDone && !R.boss) { R.bossGrace = (R.bossGrace || 0) + dt; if (R.bossGrace > 2) { R.bossGrace = 0; endWave(); } }
            // random events
            if (R.eventAt > 0 && R.waveT >= R.eventAt && !R.event) { R.eventAt = -1; startEvent(pick(Object.keys(EVENTS))); }
            if (R.event) {
                R.event.t += dt;
                if (!R.auto) eventBox.style.setProperty('--p', (1 - R.event.t / R.event.dur).toFixed(3));
                if (R.event.t >= R.event.dur) endEvent();
            }
            if (!boss && R.waveT >= R.c.len) endWave();
        }

        updateCells(dt);
        updateFoes(dt);
        updateFx(dt);
        if (R.auto) autopilot(dt);

        if (R.auto) R.budget = Math.max(R.budget, 60);
        if (!R.auto && R.budget <= 0 && state === 'play') gameOver();
    }

    function updateCells(dt) {
        var R = run;
        cells.forEach(function (c) {
            if (!c.active) return;
            if (c.born < 1) c.born = Math.min(1, c.born + dt * 1.8);
            if (c.flash > 0) c.flash -= dt * 1.6;
            if (c.hit > 0) c.hit -= dt;
            if (c.state === 'pending' && R.t - c.commit.t0 >= c.commit.timeout) missDeploy(c);
            if (c.state === 'deploying' || c.state === 'restoring') {
                c.prog += dt / c.dur;
                if (c.prog >= 1) {
                    if (c.state === 'deploying') deployDone(c);
                    else { c.state = 'idle'; c.flash = 0.8; if (!R.auto) { log('<span class="o">✓</span> <b>' + c.app.name + '</b> rolled back to the last good release', 'o'); SFX.live(); } }
                }
            }
            if (c.state === 'breached' || c.state === 'restoring') R.budget -= dt * 1.6; // downtime burns the budget
            if (c.over > 0) {
                c.over -= dt;
                R.budget -= dt * 1.2;
                if (c.over <= 0) { c.load = 45; if (!R.auto) log('<span class="o">✓</span> <b>' + c.app.name + '</b> answering again', 'o'); }
            } else if (c.load > 0) c.load = Math.max(0, c.load - dt * 14);
        });
    }

    function updateFoes(dt) {
        var R = run, shield = R.active.basicauth > 0, turret = R.active.crowdsec > 0;
        R.foes.forEach(function (f) {
            if (f.delay > 0) { f.delay -= dt; return; }
            f.age += dt; f.ph += dt * 6;
            if (f.hurt > 0) f.hurt -= dt;
            var tx = f.tg.x, ty = f.tg.y;
            var dx = tx - f.x, dy = ty - f.y, dist = Math.sqrt(dx * dx + dy * dy) || 1;
            f.dx = dx / dist; f.dy = dy / dist;
            f.x += f.dx * f.sp * dt; f.y += f.dy * f.sp * dt;
            if (f.type === 'xss') { var w = Math.cos(f.ph * 0.9) * 55 * U * dt; f.x += -f.dy * w; f.y += f.dx * w; }
            if (f.type === 'boss') {
                f.emit -= dt;
                if (f.emit <= 0) {
                    f.emit = Math.max(0.35, 0.8 - R.wave * 0.02);
                    for (var k = 0; k < 2; k++) spawnFoe('ddos', [f.x + rnd(-20, 20), f.y + rnd(-20, 20)]);
                }
                if (dist < CS * 1.9) {
                    f.dead = true; R.boss = null; R.bossDone = true;
                    var near = activeCells().sort(function (a, b) { return Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y); }).slice(0, 3);
                    near.forEach(function (c) { breach(c, f); });
                    R.budget -= 14;
                    ring(f.x, f.y, '#FF4D4D', M);
                    if (!R.auto) log('<span class="e">[!!] the botnet reached the origin</span>', 'e', true);
                }
                return;
            }
            if (dist < CS * 0.5 + f.r * 0.4) {
                f.dead = true;
                if (shield && f.tg.state !== 'breached') { R.hintDrop = false; killFoe(f, 'basicauth'); return; }
                if (FOES[f.type].load) { overload(f.tg, f); return; }
                breach(f.tg, f);
            }
        });
        if (turret) {
            R.turretT -= dt;
            if (R.turretT <= 0) {
                var best = null, bd = 1e9;
                R.foes.forEach(function (f) {
                    if (f.dead || f.delay > 0) return;
                    var d = Math.hypot(f.x - f.tg.x, f.y - f.tg.y) - (f.type === 'boss' ? CS * 1.9 : 0);
                    if (d < bd) { bd = d; best = f; }
                });
                if (best) {
                    var sx = CX, sy = GY - CS * 0.42;
                    R.zaps.push({ x1: sx, y1: sy, x2: best.x, y2: best.y, t: 0, life: 0.16 });
                    hitFoe(best, 'crowdsec');
                }
                R.turretT = 0.26;
            }
        }
        R.foes = R.foes.filter(function (f) { return !f.dead; });
    }

    function updateFx(dt) {
        var R = run;
        R.parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; });
        R.parts = R.parts.filter(function (p) { return p.t < p.life; });
        R.rings.forEach(function (r) { r.t += dt; });
        R.rings = R.rings.filter(function (r) { return r.t < r.life; });
        R.texts.forEach(function (t) { t.t += dt; t.y -= dt * 26; });
        R.texts = R.texts.filter(function (t) { return t.t < t.life; });
        R.zaps.forEach(function (z) { z.t += dt; });
        R.zaps = R.zaps.filter(function (z) { return z.t < z.life; });
        R.drops.forEach(function (d) { d.t += dt; d.y -= dt * 4; if (R.auto && d.t > 0.8) pickDrop(d); });
        R.drops = R.drops.filter(function (d) { return !d.dead && d.t < d.life; });
    }

    function autopilot(dt) { // the attract mode behind the title screen plays itself
        var R = run;
        cells.forEach(function (c) {
            if (c.state === 'pending' && R.t - c.commit.t0 > 0.9 + (c.slot % 3) * 0.4) cellAction(c);
            if (c.state === 'breached') cellAction(c);
        });
        R.foes.forEach(function (f) {
            if (!(f.delay > 0) && f.age > f.ai && Math.hypot(f.x - f.tg.x, f.y - f.tg.y) < CS * 2.4) { f.ai = f.age + 0.25; hitFoe(f, 'click'); }
        });
    }

    // ------------------------------------------------------------------ draw

    function fontMono(px, w) { return (w || 600) + ' ' + Math.round(px * U * 10) / 10 + 'px "JetBrains Mono", ui-monospace, Menlo, monospace'; }
    function fontSans(px, w) { return (w || 800) + ' ' + Math.round(px * U * 10) / 10 + 'px "Schibsted Grotesk", ui-sans-serif, system-ui, sans-serif'; }

    function draw() {
        var R = run;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.drawImage(bgLayer, 0, 0, W, H);
        ctx.save();
        if (R.shake > 0 && !reduce) ctx.translate(rnd(-1, 1) * R.shake * 0.5, rnd(-1, 1) * R.shake * 0.5);

        // scanline
        var sy = (R.t * 40) % (H + 80) - 40;
        var sg = ctx.createLinearGradient(0, sy - 40, 0, sy + 40);
        sg.addColorStop(0, 'rgba(163,230,53,0)'); sg.addColorStop(0.5, 'rgba(163,230,53,.025)'); sg.addColorStop(1, 'rgba(163,230,53,0)');
        ctx.fillStyle = sg; ctx.fillRect(0, sy - 40, W, 80);

        // wave progress
        if (R.phase === 'wave' && R.wave % 5 !== 0) {
            ctx.fillStyle = 'rgba(163,230,53,.12)'; ctx.fillRect(0, 0, W, 3);
            ctx.fillStyle = '#84CC16'; ctx.fillRect(0, 0, W * clamp(R.waveT / R.c.len, 0, 1), 3);
        }
        ctx.font = fontMono(10, 500); ctx.fillStyle = '#5E7066'; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
        if (R.wave) ctx.fillText('wave ' + R.wave + ' · v1.' + (R.wave - 1) + '.0' + (R.phase === 'wave' && R.wave % 5 !== 0 ? ' · ' + Math.max(0, Math.ceil(R.c.len - R.waveT)) + 's' : ''), 12, 12);
        if (R.active.octane > 0) { ctx.fillStyle = '#67D4E4'; ctx.textAlign = 'right'; ctx.fillText('octane ' + Math.ceil(R.active.octane) + 's', W - 12, 12); }
        if (R.active.basicauth > 0) { ctx.fillStyle = '#A3E635'; ctx.textAlign = 'left'; ctx.fillText('basic auth ' + Math.ceil(R.active.basicauth) + 's', 12, R.active.crowdsec > 0 ? 44 : 28); }

        // defenses
        if (R.active.crowdsec > 0) {
            var a = R.t * 3.2, rr0 = Math.hypot(W, H);
            ctx.save();
            ctx.globalAlpha = 0.12 * clamp(R.active.crowdsec, 0, 1);
            ctx.fillStyle = '#67D4E4';
            ctx.beginPath(); ctx.moveTo(CX, CY); ctx.arc(CX, CY, rr0, a, a + 0.5); ctx.closePath(); ctx.fill();
            ctx.restore();
            ctx.fillStyle = '#67D4E4'; ctx.font = fontMono(10, 700); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
            ctx.fillText('crowdsec ' + Math.ceil(R.active.crowdsec) + 's', 12, 28);
        }

        cells.forEach(drawCell);

        if (R.active.basicauth > 0) {
            var al = clamp(R.active.basicauth, 0, 1);
            activeCells().forEach(function (c) {
                if (c.state === 'breached') return;
                ctx.strokeStyle = 'rgba(163,230,53,' + (0.55 * al) + ')';
                ctx.lineWidth = 2;
                rr(ctx, c.x - CS / 2 - 6, c.y - CS / 2 - 6, CS + 12, CS + 12, CS * 0.2);
                ctx.setLineDash([6, 5]); ctx.lineDashOffset = -R.t * 30; ctx.stroke(); ctx.setLineDash([]);
            });
        }

        R.drops.forEach(drawDrop);
        R.foes.forEach(drawFoe);

        R.zaps.forEach(function (z) {
            ctx.strokeStyle = 'rgba(103,212,228,' + (1 - z.t / z.life) + ')';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(z.x1, z.y1);
            for (var i = 1; i < 6; i++) {
                var k = i / 6;
                ctx.lineTo(z.x1 + (z.x2 - z.x1) * k + rnd(-7, 7), z.y1 + (z.y2 - z.y1) * k + rnd(-7, 7));
            }
            ctx.lineTo(z.x2, z.y2); ctx.stroke();
        });

        R.parts.forEach(function (p) {
            ctx.globalAlpha = 1 - p.t / p.life;
            ctx.fillStyle = p.c;
            ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
        });
        ctx.globalAlpha = 1;
        R.rings.forEach(function (r) {
            var k = r.t / r.life;
            ctx.strokeStyle = hexA(r.c, (1 - k) * 0.8);
            ctx.lineWidth = 3 * (1 - k) + 0.5;
            ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (0.15 + k * 0.85), 0, Math.PI * 2); ctx.stroke();
        });
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        R.texts.forEach(function (t) {
            ctx.globalAlpha = 1 - Math.pow(t.t / t.life, 2);
            ctx.font = fontMono(t.s.length > 8 ? 11 : 13, 800);
            ctx.fillStyle = '#0B110E'; ctx.fillText(t.s, t.x + 1, t.y + 1);
            ctx.fillStyle = t.c; ctx.fillText(t.s, t.x, t.y);
        });
        ctx.globalAlpha = 1;

        drawHints();
        drawBanner();
        ctx.restore();

        if (R.flash > 0) {
            ctx.fillStyle = 'rgba(244,119,107,' + (R.flash * 0.35) + ')';
            ctx.fillRect(0, 0, W, H);
        }
        if (R.budget < 25 && !R.auto && state === 'play') { // low budget: red vignette that pulses
            var v = ctx.createRadialGradient(CX, CY, M * 0.35, CX, CY, Math.max(W, H) * 0.75);
            v.addColorStop(0, 'rgba(244,119,107,0)');
            v.addColorStop(1, 'rgba(244,119,107,' + (0.12 + 0.08 * Math.sin(R.t * 6)) + ')');
            ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
        }
    }

    function drawCell(c) {
        var R = run, s = CS, x = c.x - s / 2, y = c.y - s / 2, r = s * 0.13;
        if (!c.active) {
            ctx.strokeStyle = 'rgba(163,230,53,.1)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1;
            rr(ctx, x + 2, y + 2, s - 4, s - 4, r); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(122,139,128,.35)'; ctx.font = fontMono(9, 500); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('free slot', c.x, c.y);
            return;
        }
        ctx.save();
        if (c.born < 1) {
            var k = 1 - Math.pow(1 - c.born, 3);
            ctx.translate(c.x, c.y); ctx.scale(k, k); ctx.translate(-c.x, -c.y);
            ctx.globalAlpha = k;
        }
        if (c.hit > 0) ctx.translate(Math.sin(c.hit * 60) * 3, 0);
        var st = c.state, broken = st === 'breached' || st === 'restoring', over = c.over > 0 && !broken;
        var fill = broken ? '#2A1212' : over ? '#2A2110' : st === 'pending' ? '#1A2416' : '#141C17';
        var stroke = broken ? '#F4776B' : over ? '#F0B35A' : st === 'pending' ? '#A3E635' : 'rgba(163,230,53,.3)';
        if (broken && st === 'breached' && !reduce) { // glitch
            for (var g = 0; g < 3; g++) {
                ctx.fillStyle = Math.random() < 0.5 ? 'rgba(244,119,107,.25)' : 'rgba(103,212,228,.18)';
                ctx.fillRect(x + rnd(-6, 6), y + rnd(0, s), s, rnd(2, 6));
            }
        }
        rr(ctx, x, y, s, s, r);
        ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = st === 'pending' ? 1.6 : 1.2; ctx.strokeStyle = stroke; ctx.stroke();
        if (c.flash > 0) { ctx.fillStyle = 'rgba(163,230,53,' + (c.flash * 0.45) + ')'; ctx.fill(); }
        if (over) { // hazard stripes while it answers 503
            ctx.save(); rr(ctx, x, y, s, s, r); ctx.clip();
            ctx.strokeStyle = 'rgba(240,179,90,.13)'; ctx.lineWidth = s * 0.07;
            var off = (R.t * 18) % (s * 0.25);
            for (var sx = -s; sx < s * 2; sx += s * 0.25) { ctx.beginPath(); ctx.moveTo(x + sx + off, y + s); ctx.lineTo(x + sx + off + s, y); ctx.stroke(); }
            ctx.restore();
        }
        if (c.load > 1 && !broken) { // CPU load, along the left edge
            var lh = (s - r * 2) * clamp(c.load / 100, 0, 1);
            ctx.fillStyle = c.load > 75 ? '#F4776B' : c.load > 45 ? '#F0B35A' : 'rgba(163,230,53,.6)';
            ctx.fillRect(x + 2.5, y + s - r - lh, 3, lh);
        }

        // the brand's lime cell, top-right: lit when the app is healthy
        var kq = s * 0.2;
        ctx.fillStyle = broken ? '#F4776B' : over ? '#F0B35A' : st === 'pending' ? '#A3E635' : 'rgba(132,204,22,.85)';
        ctx.fillRect(x + s - kq - s * 0.1, y + s * 0.1, kq, kq);
        ctx.fillStyle = '#0D1310'; ctx.font = fontMono(9.5, 800); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(c.slot + 1), x + s - kq / 2 - s * 0.1, y + s * 0.1 + kq / 2 + 0.5);

        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = broken ? '#F9B4AC' : '#E6EDE7';
        ctx.font = fontMono(s > 80 ? 13 : 11.5, 700);
        ctx.fillText(c.app.name, x + s * 0.1, y + s * 0.3);
        ctx.fillStyle = broken ? '#B97C75' : '#6F8176';
        ctx.font = fontMono(s > 80 ? 9 : 8, 500);
        ctx.fillText(c.app.kind, x + s * 0.1, y + s * 0.46);

        var by = y + s * 0.66, bw = s * 0.8, bx = x + s * 0.1;
        if (over && st !== 'deploying') {
            ctx.fillStyle = '#F0B35A'; ctx.font = fontMono(11, 800);
            ctx.fillText('503', bx, by + s * 0.08);
            ctx.fillStyle = '#B9935A'; ctx.font = fontMono(8, 500);
            ctx.fillText(st === 'pending' ? 'push waiting' : 'overloaded', bx, by + s * 0.22);
            if (st === 'pending') {
                var lf = 1 - (R.t - c.commit.t0) / c.commit.timeout;
                ctx.fillStyle = lerpColor(lf); ctx.fillRect(bx, by + s * 0.27, bw * clamp(lf, 0, 1), 2);
            }
        } else if (st === 'pending') {
            var left = 1 - (R.t - c.commit.t0) / c.commit.timeout, col = lerpColor(left);
            ctx.fillStyle = col; ctx.font = fontMono(9.5, 700);
            ctx.fillText('↑ ' + c.commit.hash, bx, by + s * 0.08);
            ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(bx, by + s * 0.17, bw, 3);
            ctx.fillStyle = col; ctx.fillRect(bx, by + s * 0.17, bw * clamp(left, 0, 1), 3);
            // a pulsing halo, faster as the push goes stale
            var pulse = 0.5 + 0.5 * Math.sin(R.t * (left < 0.35 ? 16 : 7));
            ctx.strokeStyle = hexA(col, 0.25 + 0.35 * pulse);
            ctx.lineWidth = 2;
            rr(ctx, x - 4, y - 4, s + 8, s + 8, r + 3); ctx.stroke();
        } else if (st === 'deploying' || st === 'restoring') {
            var p = clamp(c.prog, 0, 1);
            var lbl = st === 'restoring' ? 'rollback' : p < 0.4 ? 'build' : p < 0.75 ? 'migrate' : 'swap ⇄';
            ctx.fillStyle = st === 'restoring' ? '#67D4E4' : '#A3E635'; ctx.font = fontMono(9, 700);
            ctx.fillText(lbl, bx, by + s * 0.08);
            ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(bx, by + s * 0.17, bw, 3);
            ctx.fillStyle = st === 'restoring' ? '#67D4E4' : '#A3E635'; ctx.fillRect(bx, by + s * 0.17, bw * p, 3);
        } else if (st === 'breached') {
            ctx.fillStyle = '#F4776B'; ctx.font = fontMono(11, 800);
            ctx.fillText('PWNED', bx, by + s * 0.08);
            ctx.fillStyle = '#B97C75'; ctx.font = fontMono(8, 500);
            ctx.fillText('click: rollback', bx, by + s * 0.22);
        } else {
            ctx.fillStyle = '#3F5247'; ctx.font = fontMono(8.5, 500);
            ctx.fillText('● up', bx, by + s * 0.12);
        }
        if (c.target) { // .env leaked: crosshair on the app everyone is going for
            ctx.strokeStyle = 'rgba(244,119,107,' + (0.5 + 0.4 * Math.sin(R.t * 8)) + ')'; ctx.lineWidth = 1.5;
            var e = s * 0.62;
            ctx.beginPath(); ctx.arc(c.x, c.y, e, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(c.x - e - 6, c.y); ctx.lineTo(c.x - e + 8, c.y); ctx.moveTo(c.x + e - 8, c.y); ctx.lineTo(c.x + e + 6, c.y);
            ctx.moveTo(c.x, c.y - e - 6); ctx.lineTo(c.x, c.y - e + 8); ctx.moveTo(c.x, c.y + e - 8); ctx.lineTo(c.x, c.y + e + 6);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawFoe(f) {
        if (f.delay > 0) return;
        var d = FOES[f.type], col = d.color;
        if (f.type === 'boss') return drawBoss(f);
        var tl = (f.type === 'ddos' ? 10 : 22) * U;
        var g = ctx.createLinearGradient(f.x - f.dx * tl, f.y - f.dy * tl, f.x, f.y);
        g.addColorStop(0, hexA(col, 0)); g.addColorStop(1, hexA(col, 0.55));
        ctx.strokeStyle = g; ctx.lineWidth = f.r * 0.9;
        ctx.beginPath(); ctx.moveTo(f.x - f.dx * tl, f.y - f.dy * tl); ctx.lineTo(f.x, f.y); ctx.stroke();
        ctx.fillStyle = hexA(col, 0.18);
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 1.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = f.hurt > 0 ? '#FFFFFF' : col;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0B110E';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 0.42, 0, Math.PI * 2); ctx.fill();
        if (f.max > 1) {
            for (var i = 0; i < f.max; i++) {
                ctx.fillStyle = i < f.hp ? col : 'rgba(255,255,255,.15)';
                ctx.fillRect(f.x - f.max * 3.5 + i * 7, f.y + f.r + 4, 5, 3);
            }
        }
        if (f.type === 'ddos' || f.quiet) return;
        var lw = f.lw + 10, ly = f.y - f.r - 13 * U;
        ctx.fillStyle = 'rgba(8,12,10,.82)';
        rr(ctx, f.x - lw / 2, ly - 8 * U, lw, 16 * U, 4); ctx.fill();
        ctx.strokeStyle = hexA(col, 0.45); ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = col; ctx.font = fontMono(10, 600); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(f.label, f.x, ly + 0.5);
    }

    function drawBoss(f) {
        var R = run, r = f.r, rot = R.t * 0.6;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.fillStyle = 'rgba(255,77,77,.12)';
        ctx.beginPath(); ctx.arc(0, 0, r * 1.7 + Math.sin(R.t * 4) * 4, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(rot);
        ctx.beginPath();
        for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
        ctx.closePath();
        ctx.fillStyle = f.hurt > 0 ? '#5A1E1E' : '#2A0E0E'; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#FF4D4D'; ctx.stroke();
        ctx.rotate(-rot * 2.4);
        ctx.strokeStyle = 'rgba(255,77,77,.5)'; ctx.lineWidth = 1;
        ctx.strokeRect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9);
        ctx.restore();
        ctx.fillStyle = '#FFB4AC'; ctx.font = fontMono(10, 800); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('BOTNET', f.x, f.y - 5 * U); ctx.fillText('C2', f.x, f.y + 8 * U);
        var bw = r * 2.4;
        ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(f.x - bw / 2, f.y + r + 10, bw, 5);
        ctx.fillStyle = '#FF4D4D'; ctx.fillRect(f.x - bw / 2, f.y + r + 10, bw * f.hp / f.max, 5);
    }

    function drawDrop(d) {
        var a = d.t > d.life - 1 ? (Math.sin(d.t * 20) > 0 ? 1 : 0.3) : 1, col = d.kind === 'coffee' ? '#F0B35A' : d.kind === 'ssl' ? '#A3E635' : '#67D4E4';
        var r = 14 * U, x = d.x, y = d.y + Math.sin(d.t * 4) * 2;
        ctx.globalAlpha = a;
        ctx.fillStyle = hexA(col, 0.16);
        ctx.beginPath(); ctx.arc(x, y, r * 1.5 + Math.sin(d.t * 6) * 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0D1310'; ctx.strokeStyle = col; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.6;
        var s = r * 0.55;
        if (d.kind === 'coffee') {
            ctx.beginPath(); ctx.moveTo(x - s, y - s * 0.3); ctx.lineTo(x + s * 0.6, y - s * 0.3); ctx.lineTo(x + s * 0.45, y + s * 0.8); ctx.lineTo(x - s * 0.85, y + s * 0.8); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.arc(x + s * 0.75, y + s * 0.2, s * 0.32, -1.4, 1.4); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x - s * 0.3, y - s * 0.6); ctx.lineTo(x - s * 0.2, y - s); ctx.moveTo(x + s * 0.1, y - s * 0.6); ctx.lineTo(x + s * 0.2, y - s); ctx.stroke();
        } else if (d.kind === 'ssl') {
            ctx.fillRect(x - s * 0.75, y - s * 0.1, s * 1.5, s * 1.05);
            ctx.beginPath(); ctx.arc(x, y - s * 0.15, s * 0.5, Math.PI, 0); ctx.stroke();
        } else {
            ctx.beginPath(); ctx.moveTo(x + s * 0.2, y - s); ctx.lineTo(x - s * 0.55, y + s * 0.15); ctx.lineTo(x - s * 0.02, y + s * 0.15); ctx.lineTo(x - s * 0.25, y + s); ctx.lineTo(x + s * 0.6, y - s * 0.2); ctx.lineTo(x + s * 0.05, y - s * 0.2); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = col; ctx.font = fontMono(8.5, 700); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(d.kind === 'coffee' ? 'coffee' : d.kind === 'ssl' ? 'ssl renew' : 'octane', x, y + r + 4);
        ctx.globalAlpha = 1;
    }

    function bubble(x, y, text) {
        ctx.font = fontMono(10.5, 700);
        var w = ctx.measureText(text).width + 16, h = 22 * U;
        x = clamp(x, w / 2 + 6, W - w / 2 - 6);
        var b = Math.sin(run.t * 5) * 2;
        ctx.fillStyle = '#A3E635';
        rr(ctx, x - w / 2, y - h + b, w, h, 6); ctx.fill();
        ctx.fillStyle = '#0D1310'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y - h / 2 + b + 0.5);
    }

    function drawHints() { // the first push and the first attack of a shift get a word of help
        var R = run;
        if (R.auto || state !== 'play') return;
        if (R.hintDeploy && R.wave <= 2) {
            var c = cells.filter(function (x) { return x.state === 'pending'; })[0];
            if (c) bubble(c.x, c.y - CS * 0.62, TOUCH ? 'push landed · tap to deploy' : 'push landed · click or press ' + (c.slot + 1));
        }
        if (R.hintDrop && R.wave <= 2) {
            var f = R.foes.filter(function (x) { return x.type !== 'ddos'; })[0];
            if (f && f.x > 0 && f.x < W && f.y > 0 && f.y < H) bubble(f.x, f.y - f.r - 30 * U, TOUCH ? 'attack · tap it to drop it' : 'attack · click it to drop it');
        }
    }

    function drawBanner() {
        var B = run.banner;
        if (!B || run.auto) return;
        var a = Math.min(1, B.t * 4, (B.dur - B.t) * 3);
        ctx.globalAlpha = clamp(a, 0, 1);
        var y = (GY + CS * 3 + GAP * 2 + CS * 0.3 + H) / 2; // between the server and the bottom edge
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = fontSans(30, 800);
        var tw = ctx.measureText(B.title).width;
        ctx.fillStyle = 'rgba(8,12,10,.8)';
        ctx.font = fontMono(11, 500);
        var sw = ctx.measureText(B.sub).width;
        var bw = Math.max(tw, sw) + 36;
        rr(ctx, CX - bw / 2, y - 30 * U, bw, 58 * U, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(163,230,53,.35)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.font = fontSans(26, 800); ctx.fillStyle = '#F2F4F1';
        ctx.fillText(B.title, CX, y - 8 * U);
        ctx.font = fontMono(11, 500); ctx.fillStyle = '#A3E635';
        ctx.fillText(B.sub, CX, y + 15 * U);
        ctx.globalAlpha = 1;
    }

    // ------------------------------------------------------------------ HUD

    function syncHud() {
        var R = run;
        if (R.auto) return;
        hud('score', fmt(R.score));
        hud('deploys', String(R.deploys));
        hud('breaches', String(R.breaches));
        hud('wave', R.wave ? String(R.wave) : '–');
        hud('combo', 'x' + multiplier());
        var b = Math.max(0, Math.round(R.budget));
        hud('budget', b); hud('budgetTxt', b + '%');
        hud('coffee', String(Math.floor(R.coffee)));
        hud('cfill', Math.round((R.coffee % 1) * 100));
        root.classList.toggle('zd--hot', multiplier() >= 2);
        var pwned = cells.some(function (c) { return c.active && (c.state === 'breached' || c.state === 'restoring'); });
        ABILITIES.forEach(function (a, i) {
            var on = R.active[a.id] > 0, ok = R.coffee >= a.cost && !on && !(R.cool[a.id] > 0) && (a.id !== 'rollback' || pwned);
            var k = (on ? 'on' : ok ? 'ok' : 'no') + (on ? Math.round(R.active[a.id] / a.dur * 40) : '');
            if (abBtns[i]._k === k) return;
            abBtns[i]._k = k;
            abBtns[i].classList.toggle('on', on);
            abBtns[i].classList.toggle('ready', ok);
            abBtns[i].style.setProperty('--p', on ? (R.active[a.id] / a.dur).toFixed(3) : '0');
        });
    }

    // ------------------------------------------------------------------ screens

    ovTitle.innerHTML =
        '<div class="zd-card">' +
        '<div class="zd-logo">' + ICON.mark + '<span>Zero<br>Downtime</span></div>' +
        '<p class="zd-tag">Pushes land on your apps. Attacks fly at your server. Deploy every push, drop every attack, and keep the error budget above zero.</p>' +
        '<div class="zd-go"><button class="zd-btn" type="button" data-act="start">' + ICON.play + 'Start your on-call shift</button><span class="zd-key"><kbd>Space</kbd></span></div>' +
        '<ul class="zd-how">' +
        '<li><b>Deploy</b> when a push lands: <span class="zd-kb">click the app, or press its number <kbd>1</kbd>–<kbd>9</kbd></span><span class="zd-touch">tap the app</span>.</li>' +
        '<li><b>Drop</b> attacks before they reach an app: <span class="zd-kb">click</span><span class="zd-touch">tap</span> them.</li>' +
        '<li><b>Defend</b> with <span class="zd-kb"><kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd></span><span class="zd-touch">the four buttons below</span>: they cost coffee, deploys brew it.</li>' +
        '</ul></div>';
    ovPause.innerHTML =
        '<div class="zd-card zd-card--sm"><p class="zd-kick">Paused</p><h3>Coffee break</h3>' +
        '<p class="zd-tag">The servers wait for you. Attackers, oddly, too.</p>' +
        '<div class="zd-go"><button class="zd-btn" type="button" data-act="resume">' + ICON.play + 'Back to the shift</button><button class="zd-btn zd-btn--ghost" type="button" data-act="quit">End shift</button></div></div>';

    function show(name) {
        ovTitle.hidden = name !== 'title';
        ovPause.hidden = name !== 'pause';
        ovOver.hidden = name !== 'over';
        root.classList.toggle('zd--title', name === 'title');
        root.classList.toggle('zd--playing', name === null);
    }

    function start() {
        audio();
        logList.innerHTML = '';
        run = newRun(false);
        hudCache = {};
        state = 'play';
        show(null);
        eventBox.hidden = true;
        log('<span class="d">$</span> ssh on-call@vps-01', 'd', true);
        log('Welcome to Ubuntu 26.04 LTS · <span class="o">cipi</span> is up', 'd', true);
        log('<span class="d">$</span> tail -f /var/log/cipi.log', 'd', true);
        say(TOUCH ? 'Shift started. Tap apps with a push to deploy them, tap attacks to drop them.' : 'Shift started. Deploy pushes with the number keys, click attacks to drop them.');
        var bx = root.getBoundingClientRect();
        if (!root.classList.contains('zd--fs') && (bx.top < 0 || bx.bottom > window.innerHeight)) {
            window.scrollTo({ top: window.scrollY + bx.top - Math.max(8, (window.innerHeight - bx.height) / 2), behavior: reduce ? 'auto' : 'smooth' });
        }
        try { stage.focus({ preventScroll: true }); } catch (e) {}
    }

    function pause() {
        if (state !== 'play') return;
        state = 'pause';
        show('pause');
        say('Paused');
    }
    function resume() {
        if (state !== 'pause') return;
        state = 'play';
        show(null);
        last = performance.now();
    }

    function gameOver() {
        var R = run;
        state = 'over';
        endEvent();
        SFX.over();
        log('<span class="e">[!!] error budget exhausted · SLA breached</span>', 'e', true);
        var top = null, n = 0;
        Object.keys(R.causes).forEach(function (k) { if (R.causes[k] > n) { n = R.causes[k]; top = k; } });
        var cause = CAUSES[top || 'missed'];
        var mins = Math.floor(R.t / 60), secs = Math.floor(R.t % 60);
        ovOver.innerHTML =
            '<div class="zd-card zd-card--over">' +
            '<p class="zd-kick">Incident #' + Math.floor(rnd(1000, 9999)) + ' · blameless postmortem</p>' +
            '<h3>SLA breached in wave ' + R.wave + '</h3>' +
            '<p class="zd-final"><small>Final score</small><b>' + fmt(R.score) + '</b></p>' +
            '<dl class="zd-stats">' +
            '<div><dt>Deploys</dt><dd>' + R.deploys + '</dd></div>' +
            '<div><dt>Breaches</dt><dd>' + R.breaches + '</dd></div>' +
            '<div><dt>Attacks dropped</dt><dd>' + R.blocks + '</dd></div>' +
            '<div><dt>Stale pushes</dt><dd>' + R.missed + '</dd></div>' +
            '<div><dt>Best combo</dt><dd>' + R.maxCombo + '</dd></div>' +
            '<div><dt>Shift</dt><dd>' + mins + ':' + (secs < 10 ? '0' : '') + secs + '</dd></div>' +
            '</dl>' +
            '<p class="zd-cause"><b>Root cause:</b> ' + esc(cause[0]) + '. <b>Action item:</b> ' + esc(cause[1]) + '</p>' +
            '<div class="zd-go"><button class="zd-btn" type="button" data-act="start">' + ICON.play + 'New shift</button>' +
            '<button class="zd-btn zd-btn--ghost" type="button" data-act="share">' + ICON.share + '<span>Share</span></button><span class="zd-key"><kbd>Space</kbd></span></div>' +
            '</div>';
        show('over');
        say('SLA breached in wave ' + R.wave + '. Final score ' + fmt(R.score) + ', ' + R.deploys + ' deploys, ' + R.breaches + ' breaches.');
        root.classList.remove('zd--hot');
    }

    function share(btn) {
        var R = run;
        var text = 'I shipped ' + R.deploys + ' deploys and lasted ' + R.wave + ' waves of attacks in Zero Downtime: ' + fmt(R.score) + ' points. Can you keep production up longer?';
        var url = 'https://cipi.sh/game';
        if (navigator.share) { navigator.share({ title: 'Zero Downtime', text: text, url: url }).catch(function () {}); return; }
        var done = function () { var s = btn.querySelector('span'); if (s) { s.textContent = 'Copied'; setTimeout(function () { s.textContent = 'Share'; }, 1600); } };
        if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(done, function () {});
    }

    root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act]');
        if (!b) return;
        var act = b.getAttribute('data-act');
        if (act === 'start') start();
        if (act === 'resume') resume();
        if (act === 'quit') { state = 'play'; gameOver(); }
        if (act === 'pause') { if (state === 'play') pause(); else if (state === 'pause') resume(); }
        if (act === 'share') share(b);
        if (act === 'mute') toggleMute();
        if (act === 'fs') fullscreen();
    });

    function toggleMute() {
        muted = !muted;
        try { localStorage.setItem('cipi-zd-sound', muted ? 'off' : 'on'); } catch (e) {}
        setMuteIcon();
        if (!muted) tone(660, 0.08, 'triangle', 0.04);
    }

    function fullscreen() {
        var d = document;
        if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
        var f = root.requestFullscreen || root.webkitRequestFullscreen;
        if (f) f.call(root);
        else root.classList.toggle('zd--fs'); // iOS Safari: fill the viewport instead
    }
    document.addEventListener('fullscreenchange', function () { root.classList.toggle('zd--fs', document.fullscreenElement === root); setTimeout(layout, 60); });
    document.addEventListener('webkitfullscreenchange', function () { setTimeout(layout, 60); });

    // ------------------------------------------------------------------ input

    stage.tabIndex = -1;
    cv.addEventListener('pointerdown', function (e) {
        if (state !== 'play') return;
        e.preventDefault();
        var b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
        var R = run, touch = e.pointerType === 'touch', slack = touch ? 18 : 10;
        for (var i = 0; i < R.drops.length; i++) {
            var d = R.drops[i];
            if (Math.hypot(d.x - x, d.y - y) < 20 * U + slack) { pickDrop(d); return; }
        }
        var best = null, bd = 1e9;
        R.foes.forEach(function (f) {
            if (f.delay > 0) return;
            var dd = Math.hypot(f.x - x, f.y - y);
            if (dd < f.r + slack + 8 && dd < bd) { bd = dd; best = f; }
        });
        if (best) { hitFoe(best, 'click'); return; }
        for (var k = 0; k < cells.length; k++) {
            var c = cells[k];
            if (Math.abs(c.x - x) < CS / 2 + 4 && Math.abs(c.y - y) < CS / 2 + 4) { cellAction(c); return; }
        }
    });

    var inView = false, konami = [], KONAMI = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65];
    document.addEventListener('keydown', function (e) {
        var t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
        if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
        if (document.querySelector('dialog[open]')) return; // the site's search dialog
        var k = e.key;
        if (state === 'play') {
            konami.push(e.keyCode); konami = konami.slice(-10);
            if (konami.join() === KONAMI.join() && !run.sudo) {
                run.sudo = true; run.coffee = 9;
                log('<span class="e">on-call is not in the sudoers file. This incident will be reported.</span>', 'e', true);
                log('<span class="o">…just kidding. 9 coffees, on the house.</span>', 'o', true);
                toast('<b>sudo</b> 9 coffees, on the house', 'ok');
                SFX.power();
            }
            if (/^[1-9]$/.test(k)) { e.preventDefault(); cellAction(cells[+k - 1]); return; }
            var ai = 'qwer'.indexOf(k.toLowerCase());
            if (ai >= 0) { e.preventDefault(); useAbility(ai); return; }
            if (k === 'p' || k === 'P' || k === 'Escape' || k === ' ') { e.preventDefault(); pause(); return; }
            if (k === 'm' || k === 'M') { toggleMute(); return; }
            return;
        }
        if (!inView) return;
        if (state === 'pause' && (k === ' ' || k === 'p' || k === 'P' || k === 'Escape')) { e.preventDefault(); resume(); return; }
        if ((state === 'title' || state === 'over') && k === ' ' && (!t || t === document.body || root.contains(t))) {
            if (t && t.closest && t.closest('button') && !root.contains(t)) return;
            e.preventDefault(); start(); return;
        }
        if (k === 'm' || k === 'M') toggleMute();
    });

    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
    window.addEventListener('blur', function () { pause(); });

    // ------------------------------------------------------------------ loop

    var last = performance.now(), raf = 0;
    function frame(now) {
        raf = 0;
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (state === 'play' || state === 'title') update(dt);
        if (state === 'over') { // let the last effects play out
            var R = run; R.t += dt;
            updateFx(dt); R.shake = Math.max(0, R.shake - dt * 40); R.flash = Math.max(0, R.flash - dt);
        }
        draw();
        syncHud();
        if (inView && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    run = newRun(true);
    layout();
    log('<span class="d">$</span> ssh on-call@vps-01', 'd', true);
    log('Welcome to Ubuntu 26.04 LTS · <span class="o">cipi</span> is up', 'd', true);
    log('<span class="d"># ' + (TOUCH ? 'tap' : 'press Space or click') + ' "Start your on-call shift" when you are ready</span>', 'd', true);
    if ('ResizeObserver' in window) new ResizeObserver(function () { layout(); if (!raf) draw(); }).observe(stage);
    else window.addEventListener('resize', layout);
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) {
            inView = en[0].isIntersecting;
            if (!inView && state === 'play') pause();
            kick();
        }, { threshold: 0.25 }).observe(root);
    } else { inView = true; kick(); }
    document.addEventListener('visibilitychange', kick);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); });
    draw();

    if (DEBUG) { // #zd-debug: a handle for automated tests
        window.__zd = {
            get state() { return state; }, get run() { return run; }, cells: cells, start: start,
            act: cellAction, ability: useAbility, gameOver: gameOver, layout: layout, spawn: spawnWaveFoe
        };
    }
})();
