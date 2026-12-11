/* Serverless: AWS Lambda when it pays off. */
function lambda(x, y, s = 1, o = {}) {
  cloud(x, y, s, { p: o.p, fill: o.fill || C.amberSoft });
  if ((o.p ?? 1) > .4) text('λ', x, y + 22 * s, { font: F.title(64 * s, 800), align: 'center', p: clamp(((o.p ?? 1) - .4) / .6) });
  if (o.label) text(o.label, x, y + 84 * s, { font: F.hand(32 * s), align: 'center', c: C.ink2, p: clamp(((o.p ?? 1) - .5) / .5) });
}
boot({
  scenes: [
    { d: 5.4, draw(t) {
      lambda(640, 220, 1.6, { p: P(t, .1, .8) });
      heading('Serverless, when it pays off.', 640, 440, t, .9, { size: 70, ul: 'when it pays off.' });
      text('AWS Lambda for your Laravel app, driven by Cipi', 640, 512, { font: F.hand(42), align: 'center', c: C.ink2, p: P(t, 1.9, 2.9, E.lin) });
    } },
    { d: 9.0, draw(t) {
      const off = t > 3.6;
      server(140, 210, 220, 250, { p: P(t, .1, .6), mood: off ? 'happy' : 'wow', sweat: !off });
      for (let i = 0; i < 6; i++) {
        const a = .5 + i * .35, k = P(t, a, a + 1.0, E.inOut);
        const target = off ? [930, 250] : [250, 300];
        if (t < 3.6) alpha(1 - P(t, a + .8, a + 1.0, E.lin), () => doc(lerp(560, target[0], k) - 30, lerp(80 + (i % 3) * 120, target[1], k) - 40, 60, 76, { title: 'PDF', lines: 2 }));
      }
      if (off) {
        chip(480, 200, '/pdf/', { p: P(t, 3.7, 4.0), align: 'center', font: F.mono(22, 700), fill: C.card });
        chip(480, 300, '/exports/', { p: P(t, 3.9, 4.2), align: 'center', font: F.mono(22, 700), fill: C.card });
        arrow(380, 250, 420, 210, { p: P(t, 3.6, 3.9), bend: 0 }); arrow(380, 270, 400, 300, { p: P(t, 3.8, 4.1), bend: 0 });
        arrow(560, 200, 820, 210, { p: P(t, 4.1, 4.7) }); arrow(580, 300, 820, 250, { p: P(t, 4.3, 4.9) });
        lambda(960, 230, 1.15, { p: P(t, 3.9, 4.5), label: 'Lambda' });
        for (let i = 0; i < 4; i++) cell(860 + i * 52, 390, 40, 40, { p: P(t, 5.2 + i * .15, 5.5 + i * .15), fill: C.amberSoft });
        text('one function per request', 960, 470, { font: F.hand(30), align: 'center', p: P(t, 5.6, 6.2, E.lin) });
        text('the rest stays on the server', 250, 520, { font: F.hand(30), align: 'center', p: P(t, 6.0, 6.6, E.lin) });
      }
      caption(off ? 'Offload mode: heavy routes run on Lambda.' : 'A burst of PDFs and exports…', t, .8, 9.0, { hl: off ? 'Offload mode:' : undefined });
    } },
    { d: 9.0, draw(t) {
      for (let i = 0; i < 3; i++) person(110, 140 + i * 130, .5, { p: P(t, .1 + i * .15, .5 + i * .15), hair: ['short', 'long', 'curly'][i], shirt: [C.amber, C.pink, C.cyan][i] });
      arrow(170, 280, 300, 280, { p: P(t, .6, 1.0) });
      cloud(420, 270, 1.2, { p: P(t, .7, 1.2), label: 'CloudFront', font: F.title(24, 800) });
      arrow(540, 250, 700, 200, { p: P(t, 1.4, 1.9) });
      lambda(820, 190, 1.0, { p: P(t, 1.6, 2.2), label: 'your Laravel app' });
      arrow(530, 320, 700, 420, { p: P(t, 2.2, 2.7) });
      chip(790, 440, 'S3 · static files', { p: P(t, 2.5, 2.9), align: 'center', font: F.mono(20, 700), fill: C.card });
      server(1010, 300, 190, 220, { p: P(t, 3.0, 3.5), mood: 'happy', label: 'fallback' });
      stroke(SH.quad([560, 300], [800, 560], [1000, 440]), { dash: [8, 10], w: 2.6, c: C.muted, p: P(t, 4.4, 5.2) });
      text('failback: one command', 860, 600, { font: F.hand(32), align: 'center', p: P(t, 5.0, 5.7, E.lin) });
      caption('Primary mode: the whole app on Lambda, the server as fallback.', t, .8, 9.0, { hl: 'Primary mode:', size: 30 });
    } },
    { d: 8.4, draw(t) {
      const yml = ['serverless:', '  mode: offload', '  web:', '    memory: 1024', '    concurrency: 20', '  offload:', '    routes: [/pdf/, /exports/]'];
      shape(SH.rect(70, 110, 470, 330, 14, 6), { fill: C.term, p: P(t, .1, .5), w: 3.4, dx: 8, dy: 8 });
      text('cipi.yml', 100, 150, { font: F.mono(18, 700), c: C.termDim, p: P(t, .4, .6, E.lin) });
      yml.forEach((l, i) => text(l, 100, 200 + i * 34, { font: F.mono(22), c: l.trim().endsWith(':') ? C.limeB : '#F2F4F1', p: P(t, .5 + i * .25, .8 + i * .25, E.lin) }));
      chip(700, 300, 'sudo cipi deploy shop', { p: P(t, 2.6, 3.0), align: 'center', font: F.mono(20, 700), fill: C.lime });
      arrow(850, 280, 1010, 200, { p: P(t, 3.2, 3.7) }); arrow(850, 320, 990, 400, { p: P(t, 3.4, 3.9) });
      lambda(1120, 170, .9, { p: P(t, 3.6, 4.1) });
      server(1000, 340, 170, 200, { p: P(t, 3.8, 4.2), mood: 'happy' });
      chip(1120, 275, 'release 42', { p: P(t, 4.4, 4.8), align: 'center', size: 20, fill: C.limeSoft });
      chip(1085, 590, 'release 42', { p: P(t, 4.6, 5.0), align: 'center', size: 20, fill: C.limeSoft });
      text('rollback moves both, too', 300, 500, { font: F.hand(34), align: 'center', p: P(t, 5.4, 6.1, E.lin), c: C.ink2 });
      caption('One deploy moves the server and Lambda together.', t, .8, 8.4, { y: 670 });
    } },
    { d: 8.0, draw(t) {
      server(120, 200, 220, 250, { p: P(t, .1, .5), mood: 'happy', label: 'your EC2 server' });
      const svc = [['RDS', 'database'], ['ElastiCache', 'cache'], ['SQS', 'queues'], ['SES', 'e-mail'], ['S3', 'files']];
      svc.forEach(([n, d], i) => {
        const y = 120 + i * 92, on = P(t, 1.4 + i * .5, 1.8 + i * .5, E.inOut);
        toggle(470, y, on, { p: P(t, .4 + i * .15, .8 + i * .15) });
        text(n, 530, y + 10, { font: F.title(30, 800), p: P(t, .5 + i * .15, .9 + i * .15, E.lin) });
        text(d, 760, y + 8, { font: F.hand(32), c: C.ink2, p: P(t, .6 + i * .15, 1.0 + i * .15, E.lin) });
        if (on > .5) { check(900, y, .7, { p: P(t, 1.8 + i * .5, 2.1 + i * .5) }); stroke(SH.quad([340, 320], [390, y], [430, y]), { dash: [6, 8], w: 2.2, c: C.limeInk, p: P(t, 1.8 + i * .5, 2.2 + i * .5) }); }
      });
      cloud(1100, 300, 1.0, { p: P(t, 4.4, 4.9), label: 'AWS', font: F.title(30, 800) });
      caption('Turn on AWS databases, queues, mail and storage per app.', t, .8, 8.0, { size: 30 });
    } },
    { d: 6.2, draw(t) { endCard(t, 'Your server, plus the cloud.', 'Laravel on AWS Lambda · offload or primary · one deploy', { ul: 'plus the cloud.' }); } },
  ],
});
