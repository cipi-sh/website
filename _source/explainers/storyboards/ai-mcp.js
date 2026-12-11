/* MCP: AI assistants on production, with guardrails. */
boot({
  scenes: [
    { d: 5.6, draw(t) {
      person(470, 210, 1.1, { p: P(t, .1, .6), hair: 'long', shirt: C.lime, hairC: C.skin3, look: 1 });
      robot(810, 200, 1.0, { p: P(t, .4, .9), wave: true });
      sparkle(640, 150, .9, { p: P(t, 1.0, 1.4) });
      heading('Ask production. Get real answers.', 640, 500, t, 1.0, { size: 58, ul: 'Get real answers.' });
    } },
    { d: 9.4, draw(t) {
      person(150, 270, 1.0, { p: P(t, .1, .5), hair: 'long', shirt: C.lime, hairC: C.skin3, look: 1, talk: t > .5 && t < 1.6 });
      bubble(60, 80, 320, 90, { p: P(t, .4, .9), tail: [160, 220], text: 'Why did checkout break?', size: 32 });
      const go = P(t, 1.6, 2.8, E.inOut), back = P(t, 5.2, 6.2, E.inOut);
      const rx = lerp(lerp(420, 760, go), 430, back);
      robot(rx, 260, .85, { p: P(t, .2, .7), talk: t > 6.2 });
      // the gate with a token
      shape(SH.rect(870, 150, 30, 300, 8, 3), { fill: C.paper2, p: P(t, .5, 1.0) });
      key(885, 130, .6, { p: P(t, 1.0, 1.4), rot: -.4 });
      text('token', 885, 480, { font: F.hand(30), align: 'center', p: P(t, 1.2, 1.7, E.lin) });
      server(980, 190, 210, 240, { p: P(t, .3, .8), mood: 'flat' });
      ['logs level=error', 'deploy_status', 'migrate:status'].forEach((s, i) => chip(700, 120 + i * 50, s, { p: P(t, 3.0 + i * .5, 3.4 + i * .5), align: 'center', font: F.mono(18, 700), fill: C.limeSoft }));
      bubble(560, 430, 560, 120, { p: P(t, 6.3, 6.8), tail: [470, 410], text: ['A migration is pending:', 'orders.vat_rate is missing. Run it?'], size: 30 });
      caption('Your assistant reads the real logs, schema and deploys.', t, 1.0, 9.4, { y: 660, size: 30 });
    } },
    { d: 8.4, draw(t) {
      robot(200, 260, .9, { p: P(t, .1, .5), talk: t < 2 });
      bubble(290, 90, 360, 80, { p: P(t, .3, .8), tail: [250, 180], text: 'DROP TABLE orders;', font: F.mono(26, 700), size: 26 });
      stopSign(500, 330, 1.1, { p: P(t, 1.4, 1.9) });
      text('destructive SQL and Artisan: blocked', 500, 460, { font: F.hand(32), align: 'center', p: P(t, 2.0, 2.7, E.lin) });
      // a redacted .env
      shape(SH.rect(760, 110, 430, 300, 14, 6), { fill: C.card, p: P(t, 2.8, 3.3), w: 3.2 });
      text('.env, as the AI sees it', 790, 152, { font: F.mono(18, 700), p: P(t, 3.0, 3.4, E.lin) });
      const keys = ['DB_PASSWORD', 'STRIPE_SECRET', 'APP_KEY', 'AWS_SECRET'];
      keys.forEach((k, i) => {
        text(k + '=', 790, 205 + i * 48, { font: F.mono(20), p: P(t, 3.2 + i * .2, 3.5 + i * .2, E.lin) });
        const w = 120 + (i % 2) * 40, kk = P(t, 4.0 + i * .25, 4.4 + i * .25, E.lin);
        if (kk > 0) { ctx.fillStyle = C.ink; ctx.fillRect(790 + measure(k + '=', F.mono(20)) + 6, 188 + i * 48, w * kk, 22); }
      });
      text('secrets redacted before they leave the server', 975, 470, { font: F.hand(30), align: 'center', p: P(t, 5.0, 5.8, E.lin) });
      caption('Guardrails run on your server, not in the prompt.', t, 1.0, 8.4, { size: 32 });
    } },
    { d: 8.6, draw(t) {
      person(130, 250, .9, { p: P(t, .1, .5), hair: 'bun', shirt: C.blue, hairC: C.ink2, talk: t < 1.6 });
      bubble(40, 60, 360, 90, { p: P(t, .3, .8), tail: [140, 200], text: ['Tests are green.', 'Deploy main, Giulia approved.'], size: 28 });
      robot(470, 270, .8, { p: P(t, .4, .9) });
      arrow(540, 270, 650, 270, { p: P(t, 1.6, 2.0) });
      server(670, 170, 200, 230, { p: P(t, .6, 1.1), mood: t > 3.0 ? 'grin' : 'happy' });
      chip(770, 450, 'release 134 · live', { p: P(t, 2.6, 3.0), align: 'center', size: 20, fill: C.limeSoft, icon: 'dot' });
      // the audit book
      const bk = SH.rect(930, 160, 300, 260, 10, 4);
      shape(bk, { fill: C.amberSoft, p: P(t, 3.0, 3.5), w: 3.4, dx: 7, dy: 7 });
      stroke([[1080, 166], [1080, 414]], { w: 2.6, p: P(t, 3.3, 3.7) });
      text('audit ledger', 1080, 150, { font: F.hand(32), align: 'center', p: P(t, 3.3, 3.8, E.lin) });
      ['deploy #134', 'via MCP', 'giulia@acme.app', '10:42 · 1m38s'].forEach((s, i) => text(s, 950, 210 + i * 46, { font: i ? F.hand(28) : F.mono(16, 700), p: P(t, 3.8 + i * .35, 4.2 + i * .35, E.lin) }));
      check(1150, 300, 1.2, { p: P(t, 5.4, 5.8) });
      caption('Every action lands in the audit ledger, with who asked.', t, 1.0, 8.6, { size: 30 });
    } },
    { d: 7.0, draw(t) {
      heading('Two MCP servers. On your own servers.', 640, 190, t, .1, { size: 54, ul: 'On your own servers.' });
      cell(170, 260, 420, 210, { p: P(t, .8, 1.3), name: 'App MCP', type: 'inside one Laravel app', fill: C.limeSoft, size: 34, tsize: 32 });
      cell(690, 260, 420, 210, { p: P(t, 1.1, 1.6), name: 'Server MCP', type: 'the whole server', fill: C.cyanSoft, size: 34, tsize: 32 });
      ['Claude Code', 'Cursor', 'VS Code', 'any MCP client'].forEach((s, i) => chip(250 + i * 260, 560, s, { p: P(t, 2.0 + i * .25, 2.4 + i * .25), align: 'center', size: 22, fill: C.card }));
    } },
    { d: 5.6, draw(t) { endCard(t, 'AI on production, with guardrails.', 'free · self-hosted · every call audited', { ul: 'with guardrails.' }); } },
  ],
});
