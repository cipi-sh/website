/* Solutions: IT admins and DevOps. */
boot({
  scenes: [
    { d: 5.8, draw(t) {
      person(330, 270, 1.15, { p: P(t, .1, .6), hair: 'short', shirt: C.blue, glasses: true, arms: 'point', pointA: -.9 });
      doc(400, 300, 110, 140, { p: P(t, .5, .9), lines: 4 });
      check(430, 360, .5, { p: P(t, 1.0, 1.3) }); check(430, 390, .5, { p: P(t, 1.2, 1.5) });
      text('For IT admins', 860, 300, { font: F.title(60, 800), align: 'center', p: P(t, 1.0, 1.6) });
      text('& DevOps teams', 860, 370, { font: F.title(60, 800), align: 'center', c: C.limeInk, p: P(t, 1.3, 1.9) });
      underline(670, 395, 380, { p: P(t, 1.9, 2.5), w: 6 });
    } },
    { d: 8.6, draw(t) {
      const srv = ['prod-eu', 'prod-us', 'staging', 'internal'];
      srv.forEach((n, i) => server(90 + i * 200, 300, 160, 190, { p: P(t, .1 + i * .2, .5 + i * .2), mood: 'happy', label: n, slots: 2 }));
      browser(930, 110, 310, 210, { p: P(t, 1.0, 1.5), img: '/img/gui/clip-dashboard-light.webp', bar: 28 });
      text('one panel, every server', 1085, 360, { font: F.hand(30), align: 'center', p: P(t, 1.4, 2.0, E.lin) });
      srv.forEach((_, i) => stroke(SH.quad([170 + i * 200, 290], [600, 120], [920, 210]), { dash: [7, 9], w: 2.2, c: C.muted, p: P(t, 1.8, 2.6) }));
      lock(1000, 470, .8, { p: P(t, 3.0, 3.4) }); text('SSO + 2FA', 1080, 480, { font: F.title(26, 800), p: P(t, 3.2, 3.6, E.lin) });
      shield(1000, 580, .45, { p: P(t, 3.6, 4.0) }); text('Zero Trust', 1080, 590, { font: F.title(26, 800), p: P(t, 3.8, 4.2, E.lin) });
      caption('A fleet you control, behind your own identity provider.', t, 1.0, 8.6, { x: 470, y: 600, size: 28 });
    } },
    { d: 9.0, draw(t) {
      terminal(60, 100, 560, 400, { p: P(t, .1, .5), size: 18, title: 'cipi@prod-eu', chars: typed(t, .6, 40) + (t > 1.6 ? (t - 1.6) * 90 : 0), lines: [
        { c: 'sudo cipi compliance' },
        { o: 'ssh            pass', ok: 1 }, { o: 'firewall       pass', ok: 1 }, { o: 'tls            pass', ok: 1 },
        { o: 'patching       pass', ok: 1 }, { o: 'backups        pass', ok: 1 }, { o: 'admin_audit    pass', ok: 1 }, { o: 'retention      pass', ok: 1 },
        { o: '23 controls · 0 fail', col: C.limeB },
      ] });
      stamp(860, 180, 'ISO 27001:2022', { p: P(t, 3.6, 4.0), rot: -.1 });
      stamp(1010, 300, 'SOC 2', { p: P(t, 4.0, 4.4), rot: .08 });
      stamp(840, 400, 'NIS2 Art. 21', { p: P(t, 4.4, 4.8), rot: -.05 });
      doc(1040, 380, 170, 200, { p: P(t, 5.0, 5.4), title: 'SBOM', lines: 6 });
      text('evidence bundle', 900, 560, { font: F.hand(34), align: 'center', p: P(t, 5.4, 6.0, E.lin) });
      caption('Evidence your auditor accepts, in one command.', t, 1.0, 9.0, { y: 652 });
    } },
    { d: 8.0, draw(t) {
      server(520, 160, 240, 280, { p: P(t, .1, .5), mood: 'happy' });
      arrow(780, 260, 1000, 200, { p: P(t, 1.0, 1.6), dash: [8, 8] });
      cross(900, 210, 1.3, { p: P(t, 1.8, 2.2) });
      text('no telemetry', 1080, 180, { font: F.title(32, 800), p: P(t, 2.0, 2.5, E.lin) });
      text('no phone-home', 1080, 225, { font: F.hand(32), p: P(t, 2.3, 2.9, E.lin), c: C.ink2 });
      ['your keys', 'your logs', 'your region'].forEach((s, i) => chip(220, 200 + i * 90, s, { p: P(t, 3.0 + i * .3, 3.4 + i * .3), align: 'center', size: 24, fill: C.limeSoft, icon: 'check' }));
      text('runs air-gapped, if you need it', 640, 540, { font: F.hand(36), align: 'center', p: P(t, 4.2, 5.0, E.lin) });
      caption('Your data never leaves your servers.', t, 1.0, 8.0);
    } },
    { d: 5.6, draw(t) { endCard(t, 'Standard Ubuntu. Full control.', 'SSO · Zero Trust · audit trails · compliance evidence', { ul: 'Full control.' }); } },
  ],
}, ['/img/gui/clip-dashboard-light.webp']);
