/* Cipi — "the real panel, in motion".
 * Short clips played over real screenshots of cipi/gui: a camera pans and zooms,
 * a cursor clicks, the next real screen follows.
 *
 *   <div data-clips></div>                       every clip, with a chapter list
 *   <div data-clips="deploy,env"></div>          a subset
 *   <div data-clips="deploy" data-single></div>  one clip, no chapter list (docs)
 *
 * Coordinates are fractions of each screenshot (x of width, y of height). The images are whole pages of the
 * panel, in light (<name>-light.webp) and dark; the image sizes and the clips below are written by
 * scripts/clips.py from where things are in them (cipi-sh/gui: dev/screenshots.py --clips).
 */
(function () {
    'use strict';

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var IMG = '/img/gui/';
    // Each image in the site's theme: img/gui/<name>-light.webp, or <name>.webp in the dark.
    function dark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
    function src(name) { return IMG + name + (dark() ? '' : '-light') + '.webp'; }
    var AR = { // height / width of each image: written by scripts/clips.py from _source/clips.json
        'clip-app-deploy': 1.6667,
        'clip-app-domains': 0.6715,
        'clip-app-env': 1.2278,
        'clip-app-env-dirty': 1.2278,
        'clip-app-marketplace': 0.9514,
        'clip-app-metrics': 1.1382,
        'clip-apps': 0.7639,
        'clip-brevo': 0.625,
        'clip-brevo-dns': 0.625,
        'clip-brevo-env': 0.625,
        'clip-brevo-log': 0.625,
        'clip-create-app': 1.0417,
        'clip-create-app-database': 1.0417,
        'clip-dashboard': 0.6375,
        'clip-databases': 0.6528,
        'clip-databases-none': 0.625,
        'clip-job-credentials': 1.0417,
        'clip-job-deploy': 0.6944,
        'clip-marketplace': 1.0417,
        'clip-marketplace-form': 1.0417,
        'clip-marketplace-result': 1.0417,
        'clip-metrics-hover': 0.7639,
        'clip-notifications': 1.3681,
        'clip-notifications-add': 0.8333,
        'clip-notifications-dirty': 1.3681,
        'clip-notifications-events': 0.8333,
        'clip-server-metrics': 1.8361,
        'clip-server-overview': 1.2861,
        'clip-team': 0.6625,
        'clip-team-invite': 1.0417
    };

    // shot: { img, cam:[scale, fx, fy], cur:[x,y] | null, click:true, cap, ms } — scripts/clips.py
    var CLIPS = {
        create: {
            title: "Create an app", sub: "Type, domain, repository: an isolated app in seconds",
            shots: [
                { img: 'clip-apps', cam: [1, .5, 0], cur: [.589, .42], cap: "Every app of every server, in one list.", ms: 1600 },
                { img: 'clip-apps', cam: [1.6, .941, .096], cur: [.941, .096], click: true, cap: "New app.", ms: 1500 },
                { img: 'clip-create-app', cam: [1.25, .389, .225], cur: [.389, .225], click: true, cap: "Pick the type: Laravel, Symfony, WordPress, Node, Rust, Go, custom PHP or one from the marketplace.", ms: 2200 },
                { img: 'clip-create-app', cam: [1.35, .388, .46], cur: [.388, .46], click: true, cap: "Name, domain and Git repository. The form only offers what the server has installed.", ms: 2400 },
                { img: 'clip-create-app', cam: [1.25, .659, .928], cur: [.659, .928], click: true, cap: "Create.", ms: 1500 },
                { img: 'clip-job-credentials', cam: [1.35, .51, .242], cur: [.51, .242], cap: "The job checks that the deploy key can read the repository.", ms: 2400 },
                { img: 'clip-job-credentials', cam: [1.3, .738, .324], cur: [.738, .324], click: true, cap: "One-time credentials, with copy buttons. Never stored by the panel.", ms: 2600 }
            ]
        },
        marketplace: {
            title: "Install from the marketplace", sub: "26 ready-made applications, configured",
            shots: [
                { img: 'clip-marketplace', cam: [1.25, .611, .51], cur: [.611, .51], click: true, cap: "New app, then Marketplace: 26 open source applications.", ms: 2200 },
                { img: 'clip-marketplace', cam: [1.35, .609, .602], cur: [.609, .602], cap: "Each one says what it is for.", ms: 1900 },
                { img: 'clip-marketplace-form', cam: [1.35, .391, .572], cur: [.391, .572], click: true, cap: "Choose one: its licence, and what it needs on this server.", ms: 2500 },
                { img: 'clip-marketplace-form', cam: [1.35, .612, .833], cur: [.612, .833], click: true, cap: "A name, a domain, the administrator.", ms: 2200 },
                { img: 'clip-marketplace-form', cam: [1.25, .674, .929], cur: [.674, .929], click: true, cap: "Install.", ms: 1500 },
                { img: 'clip-marketplace-result', cam: [1.1, .738, .374], cur: [.738, .374], cap: "The job ends with the address and the administrator…", ms: 2200 },
                { img: 'clip-marketplace-result', cam: [1.2, .738, .427], cur: [.738, .427], click: true, cap: "…and the password, once. The panel does not keep it.", ms: 2600 },
                { img: 'clip-app-marketplace', cam: [1.2, .427, .78], cur: [.427, .78], cap: "Later, in the app's Overview: a new password, or the current release.", ms: 2800 }
            ]
        },
        deploy: {
            title: "Deploy and audit", sub: "Zero-downtime release, a log for every deploy",
            shots: [
                { img: 'clip-app-deploy', cam: [1, .5, 0], cur: [.419, .142], cap: "The Deploy tab of an app.", ms: 1500 },
                { img: 'clip-app-deploy', cam: [1.7, .419, .142], cur: [.419, .142], click: true, cap: "Deploy now.", ms: 1600 },
                { img: 'clip-job-deploy', cam: [1.2, .5, .45], cur: null, cap: "Deployer builds the new release next to the live one…", ms: 2200 },
                { img: 'clip-job-deploy', cam: [1.5, .5, .592], cur: [.5, .592], cap: "…and swaps it in atomically. No downtime.", ms: 2200 },
                { img: 'clip-app-deploy', cam: [1.6, .952, .584], cur: [.952, .584], cap: "Every deploy lands in a hash-chained audit: who, from where, how long.", ms: 2800 },
                { img: 'clip-app-deploy', cam: [1.3, .669, .77], cur: [.669, .77], cap: "The pipeline is plain options: migrate, optimize, asset build, DB snapshot.", ms: 2600 }
            ]
        },
        env: {
            title: "Edit the environment", sub: ".env with masked secrets and change tracking",
            shots: [
                { img: 'clip-app-env', cam: [1, .5, 0], cur: [.773, .336], cap: "The app's .env, key by key.", ms: 1600 },
                { img: 'clip-app-env', cam: [1.6, .922, .237], cur: [.922, .237], cap: "Secrets stay masked until you ask.", ms: 2000 },
                { img: 'clip-app-env-dirty', cam: [1.6, .773, .336], cur: [.773, .336], click: true, cap: "Change a value: the panel tracks unsaved changes.", ms: 2200 },
                { img: 'clip-app-env-dirty', cam: [1.6, .93, .96], cur: [.93, .96], click: true, cap: "Save. It applies on the next deploy or config:cache.", ms: 2200 }
            ]
        },
        domains: {
            title: "Domains and HTTPS", sub: "Aliases, Let's Encrypt, www or apex",
            shots: [
                { img: 'clip-app-domains', cam: [1, .5, 0], cur: [.762, .361], cap: "Primary domain and aliases, served by one vhost.", ms: 1800 },
                { img: 'clip-app-domains', cam: [1.6, .762, .361], cur: [.762, .361], click: true, cap: "Issue or renew the certificate for every hostname.", ms: 2400 },
                { img: 'clip-app-domains', cam: [1.5, .594, .927], cur: [.594, .927], click: true, cap: "Make www or the apex canonical, with a 301.", ms: 2400 }
            ]
        },
        databases: {
            title: "Databases", sub: "MariaDB and PostgreSQL across servers",
            shots: [
                { img: 'clip-databases', cam: [1, .5, 0], cur: [.933, .753], cap: "Every database on every server, with its engine and size.", ms: 2000 },
                { img: 'clip-databases', cam: [1.6, .933, .753], cur: [.933, .753], click: true, cap: "Back up, restore (also a dump from your computer), rotate the password.", ms: 2600 },
                { img: 'clip-databases', cam: [1.6, .928, .113], cur: [.928, .113], click: true, cap: "New database, linked to an app.", ms: 2000 }
            ]
        },
        elsewhere: {
            title: "A database elsewhere", sub: "A managed one, or another server",
            shots: [
                { img: 'clip-databases-none', cam: [1.2, .599, .354], cur: [.599, .354], cap: "A server without a database server says so.", ms: 2200 },
                { img: 'clip-create-app-database', cam: [1.35, .5, .642], cur: [.5, .642], click: true, cap: "New app asks where the data goes: here, in a SQLite file, or elsewhere.", ms: 2600 },
                { img: 'clip-create-app-database', cam: [1.4, .443, .77], cur: [.443, .77], click: true, cap: "Elsewhere: its address, its name and its login.", ms: 2200 },
                { img: 'clip-create-app-database', cam: [1.4, .644, .822], cur: [.644, .822], cap: "The server tries the connection before it creates the app. The panel does not keep the password.", ms: 3000 }
            ]
        },
        brevo: {
            title: "Email through Brevo", sub: "Domains, DNS records, the log",
            shots: [
                { img: 'clip-brevo', cam: [1.3, .669, .53], cur: [.669, .53], cap: "The sending domains, and whether each one is authenticated.", ms: 2200 },
                { img: 'clip-brevo-dns', cam: [1.4, .5, .474], cur: [.5, .474], cap: "The records it needs, published on Cloudflare in one click.", ms: 2500 },
                { img: 'clip-brevo-env', cam: [1.4, .5, .474], cur: [.5, .474], cap: "The SMTP lines for the .env of an app.", ms: 2200 },
                { img: 'clip-brevo-log', cam: [1.4, .669, .719], cur: [.669, .719], cap: "And the log: what was delivered, and what came back.", ms: 2600 }
            ]
        },
        server: {
            title: "Server health", sub: "Fleet dashboard, services, metrics",
            shots: [
                { img: 'clip-dashboard', cam: [1, .5, 0], cur: [.93, .599], cap: "Every server at a glance: CPU, memory, disk, services.", ms: 2000 },
                { img: 'clip-dashboard', cam: [1.6, .93, .599], cur: [.93, .599], click: true, cap: "Open one.", ms: 1600 },
                { img: 'clip-server-overview', cam: [1.3, .669, .328], cur: [.669, .328], cap: "Resources, alerts from the monitor and health checks.", ms: 2400 },
                { img: 'clip-server-overview', cam: [1.5, .945, .665], cur: [.945, .665], click: true, cap: "Services with restart, PHP-FPM pools, and a tab for everything else.", ms: 2600 },
                { img: 'clip-server-metrics', cam: [1.15, .512, .211], cur: [.512, .211], cap: "And the Metrics tab: 30 days of history, refreshed live.", ms: 2400 }
            ]
        },
        metrics: {
            title: "Metrics & uptime", sub: "30 days of history, live charts",
            shots: [
                { img: 'clip-server-metrics', cam: [1, .5, 0], cur: [.512, .211], cap: "Every minute: CPU, memory, load, network. Kept on the server.", ms: 2200 },
                { img: 'clip-server-metrics', cam: [1.7, .871, .084], cur: [.871, .084], click: true, cap: "From the last hour to 30 days.", ms: 1900 },
                { img: 'clip-server-metrics', cam: [1.3, .512, .211], cur: [.512, .211], cap: "Deploys and incidents marked on every chart.", ms: 2400 },
                { img: 'clip-metrics-hover', cam: [1.7, .584, .575], cur: [.584, .575], cap: "Hover: the time, the average and the peak.", ms: 2300 },
                { img: 'clip-app-metrics', cam: [1.4, .512, .333], cur: [.512, .333], cap: "Per app: requests and 5xx, response time, PHP-FPM, queue workers.", ms: 2600 },
                { img: 'clip-server-metrics', cam: [1.25, .512, .549], cur: [.512, .549], cap: "30 days of uptime per app, every event in one timeline.", ms: 2600 },
                { img: 'clip-server-metrics', cam: [1.3, .608, .78], cur: [.608, .78], cap: "Retention, probe and heartbeat, from here or the CLI.", ms: 2200 }
            ]
        },
        notifications: {
            title: "Notifications", sub: "Email, Slack, Telegram, webhooks…",
            shots: [
                { img: 'clip-notifications', cam: [1, .5, 0], cur: [.672, .249], cap: "Every channel of the server: where it sends, what it receives.", ms: 2000 },
                { img: 'clip-notifications', cam: [1.6, .672, .249], cur: [.672, .249], cap: "Each channel takes everything, or only some events.", ms: 2400 },
                { img: 'clip-notifications', cam: [1.6, .876, .249], cur: [.876, .249], click: true, cap: "Test it. A refused test says why.", ms: 2000 },
                { img: 'clip-notifications', cam: [1.6, .918, .119], cur: [.918, .119], click: true, cap: "Add a channel.", ms: 1500 },
                { img: 'clip-notifications-add', cam: [1.25, .611, .383], cur: [.611, .383], click: true, cap: "Pick the type: only its fields are asked.", ms: 2200 },
                { img: 'clip-notifications-add', cam: [1.35, .5, .673], cur: [.5, .673], click: true, cap: "Secrets go to the server and never come back.", ms: 2200 },
                { img: 'clip-notifications-events', cam: [1.35, .395, .55], cur: [.395, .55], click: true, cap: "What it receives: everything, or only some events.", ms: 2200 },
                { img: 'clip-notifications-events', cam: [1.4, .392, .593], cur: [.392, .593], click: true, cap: "Urgent: failures and security, for the phone. Deploys for the team chat.", ms: 2400 },
                { img: 'clip-notifications-dirty', cam: [1.5, .381, .589], cur: [.381, .589], click: true, cap: "Choose which events notify, by category.", ms: 2200 },
                { img: 'clip-notifications-dirty', cam: [1.6, .935, .52], cur: [.935, .52], click: true, cap: "One save for every change.", ms: 1900 }
            ]
        },
        team: {
            title: "Invite a teammate", sub: "Roles and per-app permissions",
            shots: [
                { img: 'clip-team', cam: [1, .5, 0], cur: [.589, .433], cap: "Admins see everything. Users see what they are given.", ms: 1800 },
                { img: 'clip-team-invite', cam: [1.4, .35, .209], cur: [.35, .209], click: true, cap: "Pick a role.", ms: 1800 },
                { img: 'clip-team-invite', cam: [1.5, .467, .649], cur: [.467, .649], click: true, cap: "Grant per server, or per app: deploy, edit, environment, logs…", ms: 2600 },
                { img: 'clip-team-invite', cam: [1.4, .742, .929], cur: [.742, .929], click: true, cap: "Create the invite link. It works once and expires in seven days.", ms: 2400 }
            ]
        }
    };
    var ORDER = ['create', 'marketplace', 'deploy', 'env', 'domains', 'databases', 'server', 'metrics', 'notifications', 'team'];

    var CURSOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 8-6.2 1.6L9.8 19 5 3z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';

    function Player(root) {
        var names = (root.getAttribute('data-clips') || '').split(',').map(function (s) { return s.trim(); }).filter(function (n) { return CLIPS[n]; });
        if (!names.length) names = ORDER.slice();
        this.names = names;
        this.single = root.hasAttribute('data-single') || names.length === 1;
        this.root = root;
        this.token = 0;
        root.classList.add('clips');
        if (this.single) root.classList.add('clips--single');

        var list = '';
        if (!this.single) {
            list = '<ol class="clips-list" role="tablist" aria-label="Panel clips">' + names.map(function (n, i) {
                var c = CLIPS[n];
                return '<li><button type="button" role="tab" data-clip="' + n + '"><b>' + c.title + '</b><small>' + c.sub + '</small><i class="clips-prog"></i></button></li>';
            }).join('') + '</ol>';
        }
        root.innerHTML = list +
            '<figure class="clips-player"><div class="clips-chrome"><span class="term-dots"><i></i><i></i><i></i></span><span class="clips-url">panel.example.com</span><button type="button" class="clips-pp" aria-label="Pause">❚❚</button></div>' +
            '<div class="clips-stage"><img class="clips-img a" alt="" decoding="async"><img class="clips-img b" alt="" decoding="async"><div class="clips-cursor">' + CURSOR + '</div></div>' +
            '<figcaption class="clips-cap" aria-live="polite"></figcaption></figure>';

        this.stage = root.querySelector('.clips-stage');
        this.imgs = [root.querySelector('.clips-img.a'), root.querySelector('.clips-img.b')];
        this.front = 0;
        this.cursor = root.querySelector('.clips-cursor');
        this.cap = root.querySelector('.clips-cap');
        this.pp = root.querySelector('.clips-pp');
        var self = this;
        root.querySelectorAll('[data-clip]').forEach(function (b) {
            b.addEventListener('click', function () { self.play(b.getAttribute('data-clip'), true); });
        });
        this.pp.addEventListener('click', function () {
            if (self.paused) { self.paused = false; self.pp.textContent = '❚❚'; self.pp.setAttribute('aria-label', 'Pause'); self.play(self.current, true); }
            else { self.paused = true; self.token++; self.pp.textContent = '▶'; self.pp.setAttribute('aria-label', 'Play'); }
        });
        // preload
        var seen = {};
        names.forEach(function (n) { CLIPS[n].shots.forEach(function (s) { if (!seen[s.img]) { seen[s.img] = 1; var im = new Image(); im.src = src(s.img); } }); });
        this.current = names[0];
        this.render(CLIPS[names[0]].shots[0], true);
        this.mark(names[0]);
        // the site's theme changes: the same shot, in the other theme
        if (window.MutationObserver) new MutationObserver(function () { if (self.shot) self.render(self.shot, true); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    Player.prototype.mark = function (name) {
        this.root.querySelectorAll('[data-clip]').forEach(function (b) {
            var on = b.getAttribute('data-clip') === name;
            b.setAttribute('aria-selected', String(on));
            var p = b.querySelector('.clips-prog'); p.style.transition = 'none'; p.style.width = '0';
        });
    };

    Player.prototype.geom = function (shot) {
        var W = this.stage.clientWidth, H = this.stage.clientHeight;
        var s = shot.cam[0], iw = W * s, ih = iw * AR[shot.img];
        var tx = W / 2 - shot.cam[1] * iw, ty = H / 2 - shot.cam[2] * ih;
        tx = Math.min(0, Math.max(W - iw, tx));
        ty = Math.min(0, Math.max(Math.min(0, H - ih), ty));
        return { s: s, tx: tx, ty: ty, iw: iw, ih: ih };
    };

    Player.prototype.render = function (shot, instant) {
        var g = this.geom(shot);
        var url = src(shot.img);
        var img = this.imgs[this.front];
        if (img.getAttribute('src') !== url) {
            // cross-fade to the other layer
            var back = this.imgs[1 - this.front];
            back.style.transition = 'none';
            back.src = url;
            back.style.transform = 'translate(' + g.tx + 'px,' + g.ty + 'px) scale(' + g.s + ')';
            back.offsetWidth;
            back.style.transition = '';
            back.classList.add('on'); img.classList.remove('on');
            this.front = 1 - this.front;
        } else {
            if (instant) img.style.transition = 'none';
            img.style.transform = 'translate(' + g.tx + 'px,' + g.ty + 'px) scale(' + g.s + ')';
            if (instant) { img.offsetWidth; img.style.transition = ''; }
            img.classList.add('on');
        }
        if (shot.cur) {
            this.cursor.style.opacity = '1';
            if (instant) this.cursor.style.transition = 'none';
            this.cursor.style.transform = 'translate(' + (g.tx + shot.cur[0] * g.iw) + 'px,' + (g.ty + shot.cur[1] * g.ih) + 'px)';
            if (instant) { this.cursor.offsetWidth; this.cursor.style.transition = ''; }
        } else this.cursor.style.opacity = '0';
        this.cap.textContent = shot.cap;
        this.shot = shot;
    };

    Player.prototype.wait = function (ms, tk) {
        var self = this;
        return new Promise(function (res, rej) { setTimeout(function () { tk === self.token ? res() : rej('stop'); }, ms); });
    };

    Player.prototype.play = async function (name, user) {
        var tk = ++this.token, self = this;
        if (user) { this.paused = false; this.pp.textContent = '❚❚'; }
        this.current = name;
        this.mark(name);
        var btn = this.root.querySelector('[data-clip="' + name + '"]');
        var prog = btn && btn.querySelector('.clips-prog');
        var shots = CLIPS[name].shots;
        var total = shots.reduce(function (a, s) { return a + s.ms; }, 0);
        if (prog) { prog.offsetWidth; prog.style.transition = 'width ' + total + 'ms linear'; prog.style.width = '100%'; }
        try {
            this.render(shots[0], true);
            for (var i = 0; i < shots.length; i++) {
                if (i) this.render(shots[i]);
                if (shots[i].click) {
                    await this.wait(900, tk);
                    this.cursor.classList.remove('click'); this.cursor.offsetWidth; this.cursor.classList.add('click');
                    await this.wait(Math.max(300, shots[i].ms - 900), tk);
                } else await this.wait(shots[i].ms, tk);
            }
            await this.wait(600, tk);
            var next = this.names[(this.names.indexOf(name) + 1) % this.names.length];
            this.play(next);
        } catch (e) { /* stopped */ }
    };

    Player.prototype.stop = function () { this.token++; };

    function init(el) {
        if (el._clips) return;
        var p = new Player(el);
        el._clips = p;
        window.addEventListener('resize', function () { if (p.shot) p.render(p.shot, true); });
        if (reduce) { p.paused = true; p.pp.textContent = '▶'; return; }
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (es) {
                es.forEach(function (e) {
                    if (e.isIntersecting && !p.running && !p.paused) { p.running = true; p.play(p.current); }
                    else if (!e.isIntersecting && p.running) { p.running = false; p.stop(); }
                });
            }, { threshold: 0.35 }).observe(el);
        } else p.play(p.current);
    }

    document.querySelectorAll('[data-clips]').forEach(init);
    window.CipiClips = { init: init };
})();
