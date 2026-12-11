/* Zero-downtime deploys. */
boot({
  scenes: [
    { d: 5.0, draw(t) {
      titleCard(t, 'Deploy', 'Deploys nobody notices.', { sub: 'zero downtime · instant rollback · previews per branch', ul: 'nobody notices.' });
    } },
    { d: 8.6, draw(t) {
      person(140, 240, 1.0, { p: P(t, .1, .5), laptop: true, hair: 'curly', shirt: C.amber });
      chip(140, 100, 'git push', { p: P(t, .5, .9), align: 'center', font: F.mono(24, 700), fill: C.card });
      const k = P(t, 1.2, 2.6, E.inOut);
      envelope(lerp(300, 700, k), 260 - Math.sin(k * Math.PI) * 90, .8, { p: P(t, 1.1, 1.4), seal: true });
      text('signed webhook', 520, 130, { font: F.hand(34), align: 'center', p: P(t, 1.6, 2.2, E.lin) });
      server(760, 170, 220, 250, { p: P(t, .2, .7), mood: t > 3.2 ? 'grin' : 'happy' });
      if (t > 2.8) check(1100, 200, 1.2, { p: P(t, 2.9, 3.3) });
      text('signature checked', 1110, 265, { font: F.hand(30), align: 'center', p: P(t, 3.1, 3.7, E.lin) });
      ['GitHub', 'GitLab', 'Bitbucket', 'Gitea', 'Forgejo', 'Azure DevOps'].forEach((s, i) => chip(120 + i * 175, 520, s, { p: P(t, 4.0 + i * .2, 4.4 + i * .2), align: 'center', size: 20, fill: i % 2 ? C.card : C.limeSoft }));
      caption('git push sends a signed webhook. The server deploys.', t, 1.0, 8.6, { y: 640 });
    } },
    { d: 10.0, draw(t) {
      folder(110, 140, 280, 190, { p: P(t, .1, .5), label: 'releases/41' });
      const b = P(t, 1.2, 4.8, E.lin), swap = P(t, 5.4, 6.0, E.inOut);
      folder(470, 140, 280, 190, { p: P(t, .8, 1.2), label: 'releases/42', fill: b < 1 ? C.paper2 : C.limeSoft });
      ['clone', 'composer install', 'migrate', 'npm run build'].forEach((s, i) => { const k = clamp(b * 4 - i); if (k > 0) { check(500, 375 + i * 38, .5, { p: k }); text(s, 522, 384 + i * 38, { font: F.mono(18), p: k, c: C.ink }); } });
      const px = lerp(250, 610, swap);
      chip(px, 60, 'current →', { align: 'center', font: F.mono(20, 700), fill: C.lime, p: P(t, .3, .7) });
      arrow(px, 82, px, 132, { w: 4, bend: 0, p: P(t, .4, .8) });
      for (let i = 0; i < 3; i++) person(1010 + (i % 2) * 90, 150 + i * 130, .55, { p: P(t, .3 + i * .2, .8 + i * .2), hair: ['short', 'long', 'bun'][i], shirt: [C.pink, C.cyan, C.lime][i] });
      for (let i = 0; i < 3; i++) stroke(SH.line(lerp(400, 760, swap), 240, 960 + (i % 2) * 90, 180 + i * 130), { dash: [8, 9], w: 2.4, c: C.muted, p: P(t, .8, 1.4) });
      text('visitors stay on 41 while 42 builds', 640, 580, { font: F.hand(34), align: 'center', p: P(t, 2.2, 3.0, E.lin), alpha: 1 - P(t, 5.2, 5.5, E.lin) });
      chip(640, 580, 'switched in one step · requests dropped: 0', { p: P(t, 6.2, 6.7), align: 'center', size: 22, fill: C.lime });
      caption('The new release is built beside the live one, then swapped.', t, 1.0, 10.0, { y: 662, size: 30 });
    } },
    { d: 8.0, draw(t) {
      cell(110, 160, 260, 170, { p: P(t, .1, .5), name: 'release 43', type: 'just deployed', fill: C.amberSoft, size: 30 });
      arrow(380, 245, 520, 245, { p: P(t, .8, 1.2) });
      chip(640, 245, 'GET /up', { p: P(t, 1.0, 1.4), align: 'center', font: F.mono(24, 700), fill: C.card });
      arrow(760, 245, 880, 245, { p: P(t, 1.5, 1.9) });
      text('500', 960, 262, { font: F.title(56, 800), align: 'center', c: C.red, p: P(t, 1.9, 2.3, E.lin) });
      cross(1060, 245, 1.2, { p: P(t, 2.2, 2.6) });
      stroke(SH.quad([960, 330], [640, 560], [250, 360]), { p: P(t, 3.0, 4.0), w: 4, c: C.limeInk });
      arrow(300, 410, 250, 360, { p: P(t, 3.9, 4.1), c: C.limeInk, bend: 0 });
      cell(110, 380, 260, 150, { p: P(t, 3.6, 4.1), name: 'release 42', type: 'live again', fill: C.limeSoft, size: 30, status: 'live' });
      text('automatic rollback, in under a second', 760, 520, { font: F.hand(36), align: 'center', p: P(t, 4.4, 5.2, E.lin) });
      caption('A bad release? The health check rolls it back.', t, 1.0, 8.0);
    } },
    { d: 8.0, draw(t) {
      branch(150, 300, 1.6);
      text('main', 120, 400, { font: F.mono(22, 700), p: P(t, .2, .6, E.lin) });
      [['feature/cart', 'cart.preview.example.com'], ['fix/login', 'login.preview.example.com']].forEach(([b, u], i) => {
        const y = 140 + i * 250;
        chip(330, y + 70, b, { p: P(t, .6 + i * .8, 1.0 + i * .8), align: 'center', font: F.mono(20, 700), fill: C.card });
        arrow(460, y + 70, 560, y + 70, { p: P(t, 1.0 + i * .8, 1.4 + i * .8) });
        browser(580, y, 560, 190, { p: P(t, 1.2 + i * .8, 1.7 + i * .8), url: u, img: i ? '/img/gui/app-previews-light.webp' : '/img/gui/app-overview.webp', bar: 36 });
      });
      caption('Every branch can get its own live preview URL.', t, 1.0, 8.0, { y: 660 });
    } },
    { d: 6.0, draw(t) { endCard(t, 'Ship on a Friday. Sleep anyway.', 'Laravel · WordPress · Symfony · Node · Rust · Go', { ul: 'Sleep anyway.' }); } },
  ],
}, ['/img/gui/app-previews-light.webp', '/img/gui/app-overview.webp']);
