/* The web panel: a tour of real screens, with hand-drawn notes. */
const SHOTS = [ // whole pages of the panel (cipi-sh/gui: dev/screenshots.py --clips); the point is where the camera goes
  ['/img/gui/clip-dashboard-light.webp', 'every server at a glance', [350, 326]],
  ['/img/gui/clip-apps-light.webp', 'every app of every server', [589, 360]],
  ['/img/gui/clip-app-deploy-light.webp', 'deploy, roll back, read the log', [419, 276]],
  ['/img/gui/clip-app-metrics-light.webp', 'metrics and uptime per app', [512, 417]],
  ['/img/gui/clip-server-firewall-light.webp', 'firewall, bans and CrowdSec', [668, 371]],
  ['/img/gui/clip-notifications-light.webp', 'alerts on Slack, Telegram, e-mail', [671, 379]],
];
boot({
  scenes: [
    { d: 4.8, draw(t) { titleCard(t, 'Web panel', 'Prefer a browser? Add the panel.', { sub: 'optional · self-hosted · free · many servers, one login', ul: 'Add the panel.', size: 66 }); } },
    ...SHOTS.map(([img, note, [cx, cy]], i) => ({ d: 4.6, draw(t) {
      browser(70, 60, 1000, 560, { noPop: i > 0, p: i ? 1 : P(t, .1, .6), url: 'panel.example.com', img, bar: 40, zoom: lerp(1, 1.12, P(t, .6, 4.4, E.inOut)), zx: cx / 1000, zy: cy / 560 });
      const k = P(t, 1.0, 1.6);
      bubble(880, 470, 380, 110, { p: k, tail: [1000, 440], text: note.split(' ').length > 4 ? [note.split(' ').slice(0, 3).join(' '), note.split(' ').slice(3).join(' ')] : note, size: 34 });
      const mx = lerp(1150, cx + 70, P(t, .2, 1.4, E.inOut)), my = lerp(650, cy + 60, P(t, .2, 1.4, E.inOut));
      cursor(mx, my, { click: t > 1.4 && t < 1.9 ? (t - 1.4) / .5 : null });
      text(`${i + 1} / ${SHOTS.length}`, 1200, 60, { font: F.mono(18, 700), align: 'right', c: C.muted });
    } })),
    { d: 6.4, draw(t) {
      heading('One command adds it.', 640, 230, t, .1, { size: 60 });
      chip(640, 330, 'sudo cipi gui panel.example.com', { p: P(t, .6, 1.0), align: 'center', font: F.mono(26, 700), fill: C.lime, h: 60 });
      ['roles & SSO', 'passkeys & 2FA', '28 connectors', 'MIT · $0'].forEach((s, i) => chip(250 + i * 260, 460, s, { p: P(t, 1.4 + i * .25, 1.8 + i * .25), align: 'center', size: 22, fill: C.card, icon: 'check' }));
      wordmark(560, 580, .7, { p: P(t, 2.6, 3.4, E.lin) });
    } },
  ],
}, SHOTS.map((s) => s[0]));
