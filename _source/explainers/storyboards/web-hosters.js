/* Solutions: web hosters and hosting providers. */
boot({
  scenes: [
    { d: 5.8, draw(t) {
      building(140, 150, 300, 380, { p: P(t, .1, .7), sign: 'YourHost' });
      text('For web hosters', 860, 300, { font: F.title(62, 800), align: 'center', p: P(t, 1.0, 1.6) });
      underline(660, 325, 400, { p: P(t, 1.6, 2.2), w: 6 });
      text('sell Laravel & PHP hosting on servers you control', 860, 395, { font: F.hand(38), align: 'center', c: C.ink2, p: P(t, 2.0, 3.0, E.lin) });
    } },
    { d: 9.6, draw(t) {
      person(110, 250, .8, { p: P(t, .1, .5), hair: 'long', shirt: C.pink });
      chip(110, 400, 'order paid', { p: P(t, .5, .9), align: 'center', size: 20, fill: C.card, icon: 'check' });
      arrow(190, 260, 290, 260, { p: P(t, .9, 1.3) });
      shape(SH.rect(300, 190, 180, 140, 14, 5), { fill: C.blueSoft, p: P(t, 1.0, 1.4) });
      text('WHMCS', 390, 270, { font: F.title(30, 800), align: 'center', p: P(t, 1.2, 1.6, E.lin) });
      arrow(490, 260, 600, 260, { p: P(t, 1.8, 2.2) });
      chip(690, 200, 'POST /api/apps', { p: P(t, 2.0, 2.4), align: 'center', font: F.mono(19, 700), fill: C.card });
      arrow(780, 260, 870, 260, { p: P(t, 2.6, 3.0) });
      server(890, 150, 210, 240, { p: P(t, 2.8, 3.3), mood: 'grin' });
      cell(1110, 180, 140, 100, { p: P(t, 3.6, 4.0), name: 'client42', fill: C.limeSoft, size: 22, status: 'live' });
      lock(1180, 350, .7, { p: P(t, 4.4, 4.8) });
      text('Let’s Encrypt', 1180, 420, { font: F.hand(30), align: 'center', p: P(t, 4.6, 5.2, E.lin) });
      ['user', 'database', 'PHP pool', 'vhost'].forEach((s, i) => chip(250 + i * 190, 500, s, { p: P(t, 5.2 + i * .25, 5.6 + i * .25), align: 'center', size: 22, fill: C.limeSoft, icon: 'check' }));
      caption('An order in WHMCS becomes an isolated app, with SSL.', t, 1.0, 9.6, { y: 640 });
    } },
    { d: 8.2, draw(t) {
      const life = [['suspend', 'the site goes offline', C.amberSoft], ['change package', 'new limits', C.blueSoft], ['unsuspend', 'back online', C.limeSoft], ['terminate', 'app removed', C.redSoft]];
      life.forEach(([n, d, f], i) => {
        const x = 170 + i * 310;
        cell(x - 130, 170, 260, 170, { p: P(t, .2 + i * .4, .7 + i * .4), name: n, type: d, fill: f, size: 30, tsize: 30 });
        if (i) arrow(x - 170, 255, x - 140, 255, { p: P(t, .5 + i * .4, .8 + i * .4), bend: 0 });
      });
      text('every lifecycle step calls the Cipi API', 640, 450, { font: F.hand(38), align: 'center', p: P(t, 2.4, 3.2, E.lin) });
      caption('Suspend, upgrade and terminate from your billing panel.', t, 1.0, 8.2);
    } },
    { d: 8.4, draw(t) {
      priceTag(280, 200, 'per server', '$0', { p: P(t, .2, .6), fill: C.lime });
      priceTag(280, 380, 'per account', '$0', { p: P(t, .5, .9), fill: C.lime });
      text('MIT licensed', 280, 520, { font: F.hand(36), align: 'center', p: P(t, 1.2, 1.8, E.lin) });
      shape(SH.rect(620, 130, 560, 330, 16, 6), { fill: C.term, p: P(t, 1.6, 2.0), w: 3.4, dx: 8, dy: 8 });
      const code = ["$cipi = Cipi::connect($url, $token);", '', '$cipi->apps()->create([', "  'user'   => 'client42',", "  'domain' => 'client42.com',", ']);', "$cipi->ssl()->install('client42');"];
      code.forEach((l, i) => text(l, 650, 190 + i * 36, { font: F.mono(19), c: i === 0 ? C.limeB : '#F2F4F1', p: P(t, 2.0 + i * .3, 2.3 + i * .3, E.lin) }));
      text('REST API · PHP SDK · CLI client', 900, 510, { font: F.hand(36), align: 'center', p: P(t, 4.2, 5.0, E.lin) });
      caption('No per-account fees to pass on. Build your own panel on the API.', t, 1.0, 8.4, { y: 640, size: 28 });
    } },
    { d: 5.6, draw(t) { endCard(t, 'Your brand. Your servers. Our engine.', 'WHMCS module · REST API · scoped tokens', { ul: 'Our engine.', size: 50 }); } },
  ],
});
