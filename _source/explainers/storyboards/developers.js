/* Solutions: developers and freelancers. */
boot({
  scenes: [
    { d: 5.8, draw(t) {
      table(140, 470, 380);
      person(330, 300, 1.15, { p: P(t, .1, .6), laptop: true, hair: 'curly', shirt: C.lime, hairC: C.ink });
      plant(470, 436, .9);
      bubble(430, 110, 320, 90, { p: P(t, .8, 1.3), tail: [380, 230], text: 'I just want to ship.', size: 36 });
      text('For developers', 880, 300, { font: F.title(56, 800), align: 'center', p: P(t, 1.4, 2.0) });
      text('& freelancers', 880, 365, { font: F.title(56, 800), align: 'center', p: P(t, 1.7, 2.3), c: C.limeInk });
      underline(720, 390, 320, { p: P(t, 2.2, 2.8), w: 6 });
    } },
    { d: 8.4, draw(t) {
      clock(220, 280, 110, { p: P(t, .1, .5), angle: P(t, .8, 5.4, E.lin) * Math.PI * 2 * .25 + .1 });
      text('~15 minutes', 220, 450, { font: F.title(40, 800), align: 'center', p: P(t, .6, 1.2) });
      const steps = [['1', 'install', 'wget -O - https://cipi.sh/setup.sh | bash'], ['2', 'create the app', 'sudo cipi app create'], ['3', 'deploy + HTTPS', 'sudo cipi deploy shop']];
      steps.forEach(([n, l, c], i) => {
        const y = 150 + i * 140, k = P(t, 1.0 + i * 1.3, 1.5 + i * 1.3);
        pop(460, y, E.back(k), () => { const b = SH.ellipse(460, y, 26, 26); fill(b, C.ink, { dx: 0, dy: 0 }); text(n, 460, y + 9, { font: F.title(26, 800), align: 'center', c: C.paper }); });
        text(l, 510, y + 10, { font: F.title(32, 800), p: k });
        chip(510, y + 56, c, { p: P(t, 1.3 + i * 1.3, 1.8 + i * 1.3), font: F.mono(18, 700), fill: C.card });
        check(1160, y + 20, 1.1, { p: P(t, 2.0 + i * 1.3, 2.3 + i * 1.3) });
      });
      caption('From a fresh VPS to a live app on HTTPS.', t, 1.0, 8.4);
    } },
    { d: 8.0, draw(t) {
      priceTag(260, 230, 'Laravel Forge', '$12–39/mo', { w: 300, p: P(t, .2, .6), crossP: P(t, 2.2, 2.6) });
      priceTag(260, 400, 'Ploi', '€8–30/mo', { w: 300, p: P(t, .5, .9), crossP: P(t, 2.5, 2.9) });
      priceTag(760, 310, 'Cipi', '$0', { p: P(t, 1.0, 1.5), w: 320, ps: 44, fill: C.lime, pc: C.ink });
      text('MIT licensed · no per-server fee', 780, 450, { font: F.hand(38), align: 'center', p: P(t, 3.0, 3.8, E.lin) });
      for (let i = 0; i < 5; i++) { const k = ((T * .5 + i * .2) % 1); alpha(Math.sin(k * Math.PI), () => coin(1040 + i * 30, 150 + k * 120, .6)); }
      caption('Keep the server. Drop the panel bill.', t, 1.0, 8.0, { hl: 'Drop the panel bill.' });
    } },
    { d: 8.4, draw(t) {
      person(220, 270, 1.0, { p: P(t, .1, .5), laptop: true, hair: 'curly', shirt: C.lime, mood: 'grin' });
      robot(470, 260, .75, { p: P(t, .4, .9), wave: t > 4 });
      chip(220, 110, 'git push', { p: P(t, .8, 1.2), align: 'center', font: F.mono(22, 700), fill: C.card });
      arrow(300, 120, 760, 150, { p: P(t, 1.2, 1.9), bend: -.12 });
      browser(780, 110, 420, 270, { p: P(t, 1.6, 2.1), url: 'shop.example.com', img: '/img/gui/clip-app-deploy-light.webp' });
      chip(990, 420, 'live in ~1 minute', { p: P(t, 2.4, 2.8), align: 'center', size: 22, fill: C.lime });
      bubble(520, 430, 400, 90, { p: P(t, 3.6, 4.1), tail: [480, 400], text: 'Prod is healthy. 0 errors today.', size: 30 });
      caption('Push to deploy. Ask your AI how production is doing.', t, 1.0, 8.4, { y: 650, size: 30 });
    } },
    { d: 5.6, draw(t) { endCard(t, 'Write code. Ship it. Done.', 'from a $5 VPS to a fleet, with no subscription', { ul: 'Ship it.' }); } },
  ],
}, ['/img/gui/clip-app-deploy-light.webp']);
