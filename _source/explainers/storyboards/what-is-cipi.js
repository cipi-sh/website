/* What is Cipi? The main explainer (home page). */
boot({
  scenes: [
    { d: 5.6, draw(t) {
      cipiMark(640, 250, 2.4, { p: P(t, .2, 1.3, E.lin) });
      heading('Meet Cipi.', 640, 440, t, 1.0, { size: 92 });
      text('the self-hosted deploy platform for Laravel & PHP', 640, 510, { font: F.hand(44), align: 'center', c: C.ink2, p: P(t, 1.9, 3.0, E.lin) });
      sparkle(470, 200, 1, { p: P(t, 1.4, 1.8) }); sparkle(820, 320, .8, { p: P(t, 1.6, 2.0) }); sparkle(860, 170, .6, { p: P(t, 1.8, 2.2) });
    } },
    { d: 7.2, draw(t) {
      person(330, 280, 1.25, { p: P(t, .1, .8), laptop: true, hair: 'short', shirt: C.lime, mood: t > 3.8 ? 'worried' : 'happy' });
      bubble(390, 110, 270, 84, { p: P(t, .8, 1.3), tail: [370, 228], text: 'My app is ready!', size: 36 });
      server(800, 210, 220, 250, { p: P(t, 2.2, 2.9), mood: 'sad', leds: false, label: 'a fresh Ubuntu VPS' });
      arrow(480, 390, 770, 350, { p: P(t, 3.2, 4.0), dash: [10, 10], bend: -.18 });
      text('?', 640, 330, { font: F.hand(72), align: 'center', p: P(t, 3.8, 4.2), mode: 'fade' });
      caption('You built the app. Now it needs a home.', t, 1.2, 7.2);
    } },
    { d: 8.0, draw(t) {
      const lines = [
        { c: 'wget -O - https://cipi.sh/setup.sh | bash', p: 'root@vps:~#' },
        { o: 'nginx · PHP 8.6 · MariaDB · Valkey · Supervisor', ok: 1 },
        { o: 'Firewall · Fail2ban · Let’s Encrypt · Deployer', ok: 1 },
        { o: 'SSH: key only, root login off', ok: 1 },
        { o: 'Cipi ready in 9m 41s', ok: 1, col: C.limeB },
      ];
      const ch = typed(t, .9, 34) + (t > 2.6 ? (t - 2.6) * 60 : 0);
      terminal(50, 110, 680, 360, { p: P(t, .1, .6), lines, chars: ch, title: 'ssh root@203.0.113.10', size: 18 });
      const done = t > 4.6;
      server(880, 170, 220, 250, { p: P(t, .3, .9), mood: done ? 'happy' : 'flat' });
      const chips = [['nginx', 860, 120], ['PHP 8.6', 1110, 140], ['MariaDB', 830, 490], ['Valkey', 1170, 290], ['Fail2ban', 1080, 495], ['Supervisor', 1180, 390]];
      chips.forEach(([l, x, y], i) => chip(x, y, l, { p: P(t, 2.7 + i * .28, 3.2 + i * .28), align: 'center', size: 20, fill: i % 2 ? C.limeSoft : C.card }));
      burst(990, 290, 140, P(t, 4.6, 5.3, E.lin), C.lime, 12);
      caption('One command turns it into a production server.', t, 1.2, 8.0, { hl: 'production server.' });
    } },
    { d: 8.4, draw(t) {
      const bx = 250, by = 92, bw = 780, bh = 420;
      shape(SH.rect(bx, by, bw, bh, 26, 12), { p: P(t, .1, .9, E.lin), fill: C.card, w: 3.8, double: true, dx: 9, dy: 9 });
      text('your server', bx + 24, by - 14, { font: F.hand(34), c: C.ink2, p: P(t, .6, 1.2, E.lin) });
      const apps = [['shop', 'Laravel', C.limeSoft], ['blog', 'WordPress', C.blueSoft], ['crm', 'Symfony', C.amberSoft], ['docs', 'Node · Astro', C.cyanSoft], ['edge', 'Laravel Rust', C.pinkSoft], ['events', 'Laravel Go', C.limeSoft]];
      apps.forEach(([n, ty, f], i) => {
        const cx = bx + 36 + (i % 3) * 246, cy = by + 40 + Math.floor(i / 3) * 186;
        cell(cx, cy, 216, 156, { p: P(t, 1.0 + i * .35, 1.6 + i * .35), name: n, type: ty, fill: f, hatch: true, hatchC: C.ink, status: t > 3.4 + i * .2 ? 'live' : null });
      });
      const notes = [['own Linux user', 1050, 160], ['own PHP pool', 1050, 230], ['own database', 1050, 300], ['own Valkey', 1050, 370]];
      notes.forEach(([s, x, y], i) => { text(s, x, y, { font: F.hand(34), p: P(t, 4.4 + i * .4, 5.0 + i * .4, E.lin) }); check(x - 22, y - 10, .6, { p: P(t, 4.6 + i * .4, 4.9 + i * .4) }); });
      arrow(1040, 250, 990, 200, { p: P(t, 5.2, 5.8), bend: .3 });
      caption('Every app lives in its own isolated cell.', t, 1.4, 8.4, { hl: 'isolated cell.' });
    } },
    { d: 8.6, draw(t) {
      person(170, 250, 1.0, { p: P(t, .1, .6), laptop: true, hair: 'bun', shirt: C.blue, hairC: C.skin3 });
      chip(170, 120, 'git push', { p: P(t, .7, 1.1), align: 'center', font: F.mono(22, 700), fill: C.card });
      arrow(280, 300, 450, 300, { p: P(t, 1.2, 1.8), bend: -.15 });
      envelope(365, 245, .55, { p: P(t, 1.3, 1.7), seal: true });
      // the server with two releases
      shape(SH.rect(470, 110, 470, 400, 22, 10), { fill: C.card, w: 3.6, double: true, dx: 8, dy: 8 });
      text('shop', 494, 150, { font: F.title(30, 800) });
      const swap = P(t, 4.6, 5.2, E.inOut);
      cell(500, 200, 190, 130, { name: 'release 1', type: swap < .5 ? 'live' : 'previous', fill: swap < .5 ? C.limeSoft : C.paper2, size: 24, status: swap < .5 ? 'live' : null });
      const b2 = P(t, 1.9, 4.4, E.lin);
      cell(720, 200, 190, 130, { p: P(t, 1.8, 2.3), name: 'release 2', type: b2 < 1 ? 'building…' : 'ready', fill: swap > .5 ? C.limeSoft : C.amberSoft, size: 24, status: swap > .5 ? 'live' : (b2 < 1 ? 'build' : null) });
      if (t > 1.9 && t < 4.6) { shape(SH.rect(730, 350, 170, 16, 8, 3), { line: true, w: 2.4 }); ctx.fillStyle = C.lime; ctx.fillRect(733, 353, 164 * b2, 10); text(['clone', 'composer', 'migrate', 'build'][Math.min(3, Math.floor(b2 * 4))], 815, 395, { font: F.mono(16), align: 'center', c: C.muted }); }
      // the "current" pointer
      const px = lerp(595, 815, swap);
      text('current', px, 455, { font: F.mono(20, 700), align: 'center', c: C.limeInk });
      arrow(px, 432, px, 345, { w: 4, c: C.limeInk, bend: 0 });
      // visitors
      for (let i = 0; i < 3; i++) person(1080 + (i % 2) * 70, 170 + i * 120, .55, { p: P(t, .4 + i * .2, .9 + i * .2), hair: ['short', 'long', 'curly'][i], shirt: [C.amber, C.pink, C.cyan][i], mood: 'happy', nobody: false });
      for (let i = 0; i < 3; i++) stroke(SH.line(950, 250 + i * 60, 1040 + (i % 2) * 70, 190 + i * 120), { dash: [8, 9], w: 2.6, c: C.muted, p: P(t, .8, 1.4) });
      chip(1110, 560, 'requests dropped: 0', { p: P(t, 5.4, 5.9), align: 'center', size: 22, fill: C.lime });
      caption('Push to deploy. Zero downtime, instant rollback.', t, 1.0, 8.6, { hl: 'Zero downtime' });
    } },
    { d: 8.8, draw(t) {
      server(530, 170, 220, 250, { p: P(t, .1, .6), mood: 'grin' });
      const lab = (l, x, y, a) => text(l, x, y, { font: F.hand(34), align: 'center', p: P(t, a, a + .6, E.lin) });
      lock(290, 150, 1.0, { p: P(t, .7, 1.2) }); lab('HTTPS', 290, 240, .9);
      shield(130, 180, .75, { p: P(t, 1.1, 1.6) }); lab('firewall', 130, 285, 1.3);
      db(990, 150, .8, { p: P(t, 1.5, 2.0) }); lab('encrypted backups', 990, 255, 1.7);
      bell(1170, 170, 1.0, { p: P(t, 1.9, 2.4), ring: t > 2.4 && t < 3.8 }); lab('alerts', 1170, 250, 2.1);
      browser(80, 350, 330, 210, { p: P(t, 2.5, 3.0), img: '/img/gui/clip-apps-light.webp', bar: 28 }); lab('web panel', 245, 600, 2.8);
      robot(1040, 390, .8, { p: P(t, 3.2, 3.7), wave: true }); lab('AI assistants (MCP)', 1040, 560, 3.4);
      chip(640, 490, 'REST API · SDK · CLI', { p: P(t, 3.8, 4.2), align: 'center', font: F.mono(21, 700), fill: C.card });
      for (const [x1, y1, x2, y2] of [[520, 250, 350, 190], [520, 320, 420, 400], [770, 230, 930, 170], [770, 330, 960, 420], [640, 435, 640, 465]]) stroke(SH.line(x1, y1, x2, y2), { dash: [8, 10], w: 2.4, c: C.muted, p: P(t, 4.2, 4.8) });
      caption('HTTPS, backups, alerts, a web panel, an API and AI. Built in.', t, 1.0, 8.8, { size: 30 });
    } },
    { d: 6.4, draw(t) {
      wordmark(520, 220, 1.6, { p: P(t, .1, 1.0, E.lin) });
      heading('Laravel & PHP? Consider it deployed.', 640, 410, t, .9, { size: 56, ul: 'Consider it deployed.' });
      text('free and open source · on servers you own · cipi.sh', 640, 490, { font: F.hand(40), align: 'center', c: C.ink2, p: P(t, 2.0, 3.0, E.lin) });
      sparkle(330, 150, 1, { p: P(t, 2.4, 2.8) }); sparkle(950, 300, .8, { p: P(t, 2.6, 3.0) });
    } },
  ],
}, ['/img/gui/clip-apps-light.webp']);
