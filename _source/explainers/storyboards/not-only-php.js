/* Runtimes: Laravel first, not only PHP (Laravel Rust, Laravel Go). */
boot({
  scenes: [
    { d: 5.0, draw(t) { titleCard(t, 'Runtimes', 'Laravel first. Not only PHP.', { sub: 'WordPress · Symfony · any PHP · Node · Laravel Rust · Laravel Go', ul: 'Not only PHP.' }); } },
    { d: 8.4, draw(t) {
      cell(440, 190, 400, 260, { p: P(t, .1, .6), name: 'Laravel', type: 'the full treatment', fill: C.limeSoft, size: 48, tsize: 36, hatch: true, hatchC: C.ink });
      const orbit = [['queues', 300, 150], ['Horizon', 980, 170], ['scheduler', 270, 330], ['Reverb', 1010, 330], ['Octane · FrankenPHP', 640, 120], ['zero-downtime deploys', 360, 520], ['cipi.yml', 930, 500]];
      orbit.forEach(([l, x, y], i) => chip(x, y, l, { p: P(t, 1.0 + i * .35, 1.4 + i * .35), align: 'center', size: 22, fill: i % 2 ? C.card : C.limeSoft, icon: 'check' }));
      caption('Laravel gets everything, ready before the first deploy.', t, .8, 8.4, { size: 30 });
    } },
    { d: 8.6, draw(t) {
      const apps = [['WordPress', 'page cache · WP-CLI', C.blueSoft], ['Symfony', 'Messenger · Doctrine', C.amberSoft], ['any PHP', 'Drupal · Craft · CMSs', C.pinkSoft]];
      apps.forEach(([n, ty, f], i) => cell(90 + i * 380, 140, 340, 200, { p: P(t, .1 + i * .3, .6 + i * .3), name: n, type: ty, fill: f, size: 38, tsize: 30, hatch: true, hatchC: C.ink }));
      text('PHP versions, side by side', 640, 430, { font: F.hand(40), align: 'center', p: P(t, 1.8, 2.5, E.lin) });
      ['8.3', '8.4', '8.5', '8.6'].forEach((v, i) => chip(430 + i * 140, 500, 'PHP ' + v, { p: P(t, 2.4 + i * .2, 2.8 + i * .2), align: 'center', font: F.mono(20, 700), fill: v === '8.6' ? C.lime : C.card }));
      caption('WordPress, Symfony and any PHP app, each in its own cell.', t, 1.0, 8.6, { size: 30, y: 650 });
    } },
    { d: 10.0, draw(t) {
      heading('Not only PHP.', 640, 110, t, .1, { size: 60 });
      // Laravel Rust and Laravel Go: compile, then blue/green
      [['Laravel Rust', 230, C.pinkSoft], ['Laravel Go', 1050, C.cyanSoft]].forEach(([n, x, f], i) => {
        chip(x, 190, n, { p: P(t, .6 + i * .3, 1.0 + i * .3), align: 'center', size: 26, fill: f });
        gear(x - 40, 300, 46, { p: P(t, 1.0 + i * .3, 1.4 + i * .3), rot: T * (i ? -1 : 1), fill: f });
        gear(x + 34, 344, 30, { p: P(t, 1.1 + i * .3, 1.5 + i * .3), rot: -T * 1.5 * (i ? -1 : 1), fill: C.amberSoft, teeth: 7 });
      });
      text('compiled on every deploy', 640, 300, { font: F.hand(36), align: 'center', p: P(t, 1.8, 2.5, E.lin) });
      // blue/green slots
      const sw = P(t, 4.8, 5.4, E.inOut);
      cell(400, 400, 210, 120, { p: P(t, 2.8, 3.2), name: 'blue', type: sw < .5 ? 'serving' : 'stopped', fill: sw < .5 ? C.blueSoft : C.paper2, size: 30, status: sw < .5 ? 'live' : null });
      cell(670, 400, 210, 120, { p: P(t, 3.0, 3.4), name: 'green', type: sw < .5 ? 'new binary' : 'serving', fill: sw > .5 ? C.limeSoft : C.amberSoft, size: 30, status: sw > .5 ? 'live' : 'build' });
      const nx = lerp(505, 775, sw);
      chip(nx, 580, 'nginx', { align: 'center', font: F.mono(20, 700), fill: C.lime, p: P(t, 3.4, 3.8) });
      arrow(nx, 558, nx, 528, { w: 4, bend: 0, p: P(t, 3.6, 4.0) });
      text('switched only once it answers', 1060, 470, { font: F.hand(32), align: 'center', p: P(t, 5.4, 6.0, E.lin) });
      chip(190, 470, 'Next.js · Nuxt · Astro', { p: P(t, 6.2, 6.6), align: 'center', size: 20, fill: C.card });
      text('Node frontends too', 190, 530, { font: F.hand(30), align: 'center', p: P(t, 6.4, 7.0, E.lin) });
      caption('Laravel for Rust and for Go, with zero downtime too.', t, 1.0, 10.0, { y: 660 });
    } },
    { d: 7.6, draw(t) {
      db(250, 250, 1.1, { p: P(t, .1, .5), label: 'MariaDB', fill: C.blueSoft });
      db(520, 250, 1.1, { p: P(t, .4, .8), label: 'PostgreSQL', fill: C.cyanSoft });
      db(790, 250, 1.1, { p: P(t, .7, 1.1), label: 'Valkey', fill: C.redSoft });
      db(1060, 250, 1.1, { p: P(t, 1.0, 1.4), label: 'Meilisearch', fill: C.amberSoft });
      text('a database and a Valkey of its own, for every app', 640, 480, { font: F.hand(38), align: 'center', p: P(t, 1.8, 2.8, E.lin) });
      caption('Pick the engine per app. No shared credentials.', t, 1.0, 7.6);
    } },
    { d: 5.6, draw(t) { endCard(t, 'One server. Every app you run.', 'Laravel first · not only PHP', { ul: 'Every app you run.' }); } },
  ],
});
