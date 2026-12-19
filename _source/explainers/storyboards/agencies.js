/* Solutions: agencies. */
boot({
  scenes: [
    { d: 5.8, draw(t) {
      person(260, 280, .95, { p: P(t, .1, .5), hair: 'bun', shirt: C.pink, hairC: C.skin3 });
      person(400, 260, 1.05, { p: P(t, .3, .7), hair: 'short', shirt: C.lime, glasses: true });
      person(540, 285, .95, { p: P(t, .5, .9), hair: 'curly', shirt: C.cyan, skin: C.skin2 });
      text('For agencies', 900, 320, { font: F.title(66, 800), align: 'center', p: P(t, 1.0, 1.6) });
      underline(720, 345, 360, { p: P(t, 1.6, 2.2), w: 6 });
      text('many clients · many people · one platform', 900, 410, { font: F.hand(38), align: 'center', c: C.ink2, p: P(t, 2.0, 2.9, E.lin) });
    } },
    { d: 8.8, draw(t) {
      const clients = [['Acme', C.red], ['Bloom', C.blue], ['Corte', C.amber], ['Dolce', C.pink]];
      clients.forEach(([n, c], i) => { house(120, 110 + i * 140, .7, { p: P(t, .1 + i * .2, .5 + i * .2), roof: c }); text(n, 200, 125 + i * 140, { font: F.hand(32), p: P(t, .3 + i * .2, .7 + i * .2, E.lin) }); });
      shape(SH.rect(420, 90, 700, 440, 24, 10), { fill: C.card, p: P(t, .6, 1.3, E.lin), w: 3.6, double: true, dx: 8, dy: 8 });
      text('one server', 444, 76, { font: F.hand(32), c: C.ink2, p: P(t, 1.0, 1.5, E.lin) });
      const fills = [C.redSoft, C.blueSoft, C.amberSoft, C.pinkSoft];
      ['acme', 'bloom', 'corte', 'dolce'].forEach((n, i) => cell(450 + (i % 2) * 335, 120 + Math.floor(i / 2) * 200, 305, 175, { p: P(t, 1.4 + i * .35, 1.9 + i * .35), name: n, type: ['Laravel', 'WordPress', 'Symfony', 'WooCommerce'][i], fill: fills[i], hatch: true, hatchC: C.ink, status: 'live', lockP: P(t, 3.4 + i * .2, 3.8 + i * .2) }));
      clients.forEach((_, i) => stroke(SH.line(250, 120 + i * 140, 440, 200 + Math.floor(i / 2) * 200), { dash: [7, 9], w: 2.2, c: C.muted, p: P(t, 2.8, 3.4) }));
      caption('Many clients on one server, each walled off.', t, 1.0, 8.8, { y: 640 });
    } },
    { d: 9.0, draw(t) {
      const ppl = [['bun', C.pink, 'Admin', 'everything', C.lime], ['short', C.lime, 'Developer', 'deploy · logs · env', C.limeSoft], ['curly', C.cyan, 'Client', 'view only', C.card]];
      ppl.forEach(([h, sh, role, can, f], i) => {
        const x = 200 + i * 300;
        person(x, 200, .85, { p: P(t, .1 + i * .3, .5 + i * .3), hair: h, shirt: sh });
        chip(x, 340, role, { p: P(t, .8 + i * .3, 1.2 + i * .3), align: 'center', size: 24, fill: f });
        text(can, x, 395, { font: F.hand(32), align: 'center', p: P(t, 1.2 + i * .3, 1.8 + i * .3, E.lin) });
      });
      phone(1080, 220, 1.0, { p: P(t, 2.6, 3.0), code: '482 917', label: '2FA' });
      chip(1080, 360, 'passkeys', { p: P(t, 3.0, 3.4), align: 'center', size: 20, fill: C.card });
      ['Google Workspace', 'Entra ID', 'Okta', 'any OIDC'].forEach((s, i) => chip(230 + i * 250, 500, s, { p: P(t, 3.6 + i * .25, 4.0 + i * .25), align: 'center', size: 20, fill: C.card }));
      text('single sign-on', 640, 465, { font: F.hand(32), align: 'center', p: P(t, 3.4, 4.0, E.lin) });
      caption('A level per server, abilities per app. Invite, don’t share passwords.', t, 1.0, 9.0, { y: 640, size: 28 });
    } },
    { d: 8.4, draw(t) {
      browser(70, 90, 720, 450, { p: P(t, .1, .6), url: 'panel.agency.dev', img: '/img/gui/clip-apps-light.webp', scroll: P(t, 1.5, 5.0, E.inOut) * .5 });
      bell(950, 170, 1.0, { p: P(t, 1.2, 1.6), ring: t > 1.8 && t < 3.6 });
      ['Slack', 'Telegram', 'e-mail', 'webhook'].forEach((s, i) => chip(1010, 290 + i * 60, s, { p: P(t, 2.0 + i * .25, 2.4 + i * .25), align: 'center', size: 22, fill: i % 2 ? C.card : C.limeSoft }));
      caption('Every server in one free panel. Alerts where your team lives.', t, 1.0, 8.4, { y: 640, size: 30 });
    } },
    { d: 5.6, draw(t) { endCard(t, 'More clients. Same calm.', 'isolation · roles · SSO · alerts · no per-site fees', { ul: 'Same calm.' }); } },
  ],
}, ['/img/gui/clip-apps-light.webp']);
