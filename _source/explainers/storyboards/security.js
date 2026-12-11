/* Security: secure by default. */
boot({
  scenes: [
    { d: 5.4, draw(t) {
      shield(640, 230, 1.5, { p: P(t, .1, .8), checkP: P(t, .8, 1.3), hatch: true });
      heading('Secure by default.', 640, 450, t, .9, { size: 80 });
      text('not an add-on, not a paid tier', 640, 520, { font: F.hand(44), align: 'center', c: C.ink2, p: P(t, 1.9, 2.9, E.lin) });
    } },
    { d: 8.2, draw(t) {
      server(860, 200, 220, 250, { p: P(t, .1, .6), mood: t > 4.8 ? 'grin' : 'happy' });
      const doors = [{ y: 158, h: 52, label: '22' }, { y: 288, h: 52, label: '80' }, { y: 418, h: 52, label: '443' }];
      bricks(540, 80, 170, 468, { p: P(t, .3, 1.4, E.lin), doors });
      text('only these', 625, 590, { font: F.hand(32), align: 'center', p: P(t, 1.6, 2.2, E.lin) });
      // the burglar walks to the wall, bounces, tries SSH three times
      const walk = P(t, 1.6, 2.6, E.inOut), bounce = t > 2.6 && t < 3.2 ? Math.sin((t - 2.6) / .6 * Math.PI) * -40 : 0;
      const tx = lerp(140, 470, walk) + bounce;
      thief(tx, 330, .95, { p: P(t, 1.2, 1.7), mood: t > 4.6 ? 'worried' : 'grin' });
      if (t > 2.6 && t < 3.4) cross(515, 370, 1.1, { p: P(t, 2.6, 2.9) });
      const tries = Math.min(3, Math.floor(clamp((t - 3.4) / .45) * 3 + (t > 3.4 ? 1 : 0)));
      for (let i = 0; i < 3; i++) text(['1st', '2nd', '3rd'][i] + ' try', 380, 120 + i * 40, { font: F.hand(30), c: C.red, p: i < tries ? 1 : 0 });
      if (t > 3.4) arrow(450, 170, 530, 182, { p: P(t, 3.4, 3.8), c: C.red, bend: -.1 });
      stamp(270, 470, 'BANNED · FAIL2BAN', { p: P(t, 4.8, 5.3), c: C.red, size: 24 });
      caption('Only 22, 80 and 443 are open. Attackers get banned.', t, 1.0, 8.2, { size: 30 });
    } },
    { d: 8.2, draw(t) {
      const names = [['shop', 'Laravel', C.limeSoft], ['blog', 'WordPress', C.blueSoft], ['crm', 'Symfony', C.amberSoft]];
      names.forEach(([n, ty, f], i) => cell(120 + i * 360, 150, 300, 230, { p: P(t, .1 + i * .25, .7 + i * .25), name: n, type: ty, fill: f, hatch: i !== 1 || t < 2, hatchC: C.ink, size: 34, tsize: 30 }));
      // the bug inside blog
      const bx = 630 + (t > 3.0 ? Math.sin((t - 3.0) * 2.4) * -110 : 0) * (t < 5.2 ? 1 : 0);
      bug(t < 5.2 ? Math.max(530, bx) : 630, 300, .8, { p: P(t, 1.4, 1.9) });
      text('a hacked plugin', 640, 130, { font: F.hand(34), align: 'center', c: C.red, p: P(t, 1.8, 2.4, E.lin) });
      if (t > 3.2) { cross(450, 265, 1, { p: P(t, 3.6, 3.9) }); burst(455, 265, 20, P(t, 3.6, 4.2, E.lin), C.red); }
      if (t > 4.3) { cross(830, 265, 1, { p: P(t, 4.6, 4.9) }); burst(825, 265, 20, P(t, 4.6, 5.2, E.lin), C.red); }
      const notes = ['own Linux user', 'own PHP-FPM pool', 'own database user', 'own Valkey'];
      notes.forEach((s, i) => { text(s, 160 + i * 270, 460, { font: F.hand(34), p: P(t, 5.0 + i * .3, 5.6 + i * .3, E.lin) }); check(140 + i * 270, 450, .6, { p: P(t, 5.0 + i * .3, 5.3 + i * .3) }); });
      caption('One app hacked? It can’t read the app next door.', t, 1.0, 8.2, { size: 30 });
    } },
    { d: 8.0, draw(t) {
      safe(400, 300, 1.25, { p: P(t, .1, .6), spin: P(t, 3.2, 4.4) * 6, label: 'AES-256 vault' });
      const fly = (i, a) => { const k = P(t, a, a + 1.0, E.inOut); return [lerp(120, 380, k), lerp(150 + i * 120, 290, k), 1 - P(t, a + .8, a + 1.0, E.lin)]; };
      const [x1, y1, a1] = fly(0, 1.0), [x2, y2, a2] = fly(1, 1.6), [x3, y3, a3] = fly(2, 2.2);
      alpha(a1, () => key(x1, y1, .9, { p: P(t, .4, .8) }));
      alpha(a2, () => doc(x2 - 40, y2 - 50, 80, 100, { p: P(t, .6, 1.0), title: '.env', lines: 3 }));
      alpha(a3, () => chip(x3, y3, 'API token', { p: P(t, .8, 1.2), align: 'center', font: F.mono(18, 700), fill: C.amberSoft }));
      folder(720, 240, 150, 110, { p: P(t, 4.2, 4.6), label: 'backup' });
      lock(800, 380, .7, { p: P(t, 4.8, 5.2) });
      arrow(890, 300, 1010, 300, { p: P(t, 5.2, 5.7) });
      cloud(1110, 300, .9, { p: P(t, 5.5, 6.0), label: 'S3 · SFTP', font: F.title(24, 800) });
      text('encrypted before it leaves', 950, 440, { font: F.hand(34), align: 'center', p: P(t, 5.9, 6.6, E.lin) });
      caption('Secrets encrypted at rest. Backups encrypted before they leave.', t, 1.0, 8.0, { size: 30 });
    } },
    { d: 7.4, draw(t) {
      moon(1080, 130, 1, { p: P(t, .1, .6) });
      for (const [x, y, d] of [[900, 90, .4], [1180, 230, .6], [980, 220, .8], [820, 160, 1.0]]) sparkle(x, y, .5, { p: P(t, d, d + .4), c: C.amber });
      server(520, 200, 240, 270, { p: P(t, .2, .7), mood: t < 5 ? 'sleep' : 'happy' });
      const patches = [['PHP 8.6.2', 560, 260, -.2], ['nginx', 700, 360, .25], ['OpenSSL', 590, 420, .1]];
      patches.forEach(([l, x, y, r], i) => { const k = P(t, 1.6 + i * .7, 2.2 + i * .7); pop(x, y, E.back(k), () => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.translate(-x, -y); shape(SH.rect(x - 62, y - 20, 124, 40, 12, 3), { fill: C.amberSoft, w: 2.6, dx: 0, dy: 0 }); text(l, x, y + 8, { font: F.mono(17, 700), align: 'center' }); ctx.restore(); }, 0); });
      text('patched overnight', 300, 300, { font: F.hand(40), align: 'center', p: P(t, 3.6, 4.4, E.lin) });
      doc(150, 360, 200, 150, { p: P(t, 4.8, 5.3), title: 'CVE report', lines: 4 });
      caption('PHP and the whole stack, patched every night.', t, 1.0, 7.4);
    } },
    { d: 8.6, draw(t) {
      server(140, 200, 200, 240, { p: P(t, .1, .6), mood: 'happy' });
      bricks(350, 150, 70, 300, { p: P(t, .3, 1.0, E.lin), doors: [{ y: 254, h: 52, label: '', closed: t > 1.6 }] });
      text('ports closed', 385, 490, { font: F.hand(32), align: 'center', p: P(t, 1.6, 2.2, E.lin) });
      // tunnel to Cloudflare
      stroke(SH.bez([340, 220], [520, 90], [660, 80], [760, 150]), { p: P(t, 2.0, 2.8, E.lin), w: 16, c: C.amberSoft, amp: .6 });
      stroke(SH.bez([340, 220], [520, 90], [660, 80], [760, 150]), { p: P(t, 2.0, 2.8, E.lin), w: 3.2 });
      cloud(890, 150, 1.15, { p: P(t, 2.6, 3.1), label: 'Cloudflare', font: F.title(22, 800) });
      text('tunnel', 560, 105, { font: F.hand(32), p: P(t, 2.6, 3.0, E.lin) });
      person(1150, 130, .55, { p: P(t, 3.1, 3.5), hair: 'long', shirt: C.pink });
      arrow(1110, 160, 1000, 160, { p: P(t, 3.3, 3.8) });
      text('visitors', 1150, 240, { font: F.hand(30), align: 'center', p: P(t, 3.5, 4.0, E.lin) });
      // the mesh for the team
      const nodes = [[760, 420], [900, 360], [1040, 430], [900, 520]];
      nodes.forEach(([x, y], i) => laptop(x, y + 30, .5, { p: P(t, 4.2 + i * .2, 4.6 + i * .2) }));
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) stroke(SH.line(nodes[i][0], nodes[i][1], nodes[j][0], nodes[j][1]), { dash: [6, 8], w: 2.2, c: C.limeInk, p: P(t, 5.0, 5.6) });
      stroke(SH.quad([340, 360], [520, 470], [720, 440]), { dash: [6, 8], w: 2.6, c: C.limeInk, p: P(t, 5.2, 5.8) });
      text('Tailscale · NetBird mesh', 900, 610, { font: F.hand(32), align: 'center', p: P(t, 5.4, 6.0, E.lin) });
      caption('Zero Trust: no inbound port left open.', t, 1.0, 8.6, { y: 650 });
    } },
    { d: 8.8, draw(t) {
      ledger(60, 110, [
        { t: 'deploy #131', s: 'marco · webhook', u: 'sha256 3f9c…a1' },
        { t: 'deploy #132', s: 'CI · tests green', u: 'prev 3f9c…a1' },
        { t: 'deploy #133', s: 'MCP · giulia', u: 'prev 8b20…e4', fill: C.limeSoft },
      ], { p: P(t, .2, 2.0, E.lin), bw: 330, bh: 120, gap: 60 });
      text('hash-chained: who, what, from where', 640, 290, { font: F.hand(36), align: 'center', p: P(t, 2.0, 2.8, E.lin) });
      doc(110, 330, 300, 230, { p: P(t, 2.8, 3.3), title: 'sudo cipi compliance', lines: 0 });
      ['ssh', 'firewall', 'tls', 'backups', 'audit log'].forEach((s, i) => { check(140, 395 + i * 32, .5, { p: P(t, 3.3 + i * .2, 3.5 + i * .2) }); text(s, 162, 404 + i * 32, { font: F.mono(17), p: P(t, 3.3 + i * .2, 3.5 + i * .2, E.lin) }); });
      stamp(560, 410, 'ISO 27001', { p: P(t, 4.6, 5.0), rot: -.12 });
      stamp(790, 470, 'SOC 2', { p: P(t, 5.0, 5.4), rot: .08 });
      stamp(1010, 400, 'NIS2', { p: P(t, 5.4, 5.8), rot: -.06 });
      text('evidence for your audit', 800, 560, { font: F.hand(34), align: 'center', p: P(t, 5.8, 6.5, E.lin) });
      caption('Every change on the record. Evidence for your auditor.', t, 1.0, 8.8, { y: 652, size: 30 });
    } },
    { d: 6.0, draw(t) { endCard(t, 'Security is the default.', 'isolation · encryption · patching · audit', { ul: 'the default.' }); } },
  ],
});
