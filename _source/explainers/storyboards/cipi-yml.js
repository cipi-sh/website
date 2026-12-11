/* cipi.yml: configuration as code. */
const YML = [['version:', ' 1'], ['app:', ''], ['  php:', ' "8.6"'], ['workers:', ''], ['  horizon:', ' true'], ['schedule:', ' true'], ['health:', ''], ['  rollback_on_unhealthy:', ' true'], ['backup:', ''], ['  every:', ' 1d']];
function ymlCard(x, y, t, a, o = {}) {
  shape(SH.rect(x, y, 470, 470, 14, 6), { fill: C.term, p: P(t, a, a + .4), w: 3.4, dx: 8, dy: 8 });
  text('cipi.yml', x + 26, y + 40, { font: F.mono(18, 700), c: C.termDim, p: P(t, a + .3, a + .5, E.lin) });
  YML.forEach(([k, v], i) => { const kk = o.all ? 1 : P(t, a + .4 + i * .22, a + .7 + i * .22, E.lin); text(k, x + 26, y + 90 + i * 36, { font: F.mono(21), c: C.limeB, p: kk }); text(v, x + 26 + measure(k, F.mono(21)), y + 90 + i * 36, { font: F.mono(21), c: '#F2F4F1', p: kk }); });
}
boot({
  scenes: [
    { d: 5.0, draw(t) { titleCard(t, 'Configuration as code', 'Server settings, in your repo.', { sub: 'cipi.yml ships with each release', ul: 'in your repo.' }); } },
    { d: 8.0, draw(t) {
      folder(80, 200, 300, 220, { p: P(t, .1, .5), label: 'your-app/' });
      ['app/', 'routes/', 'composer.json', 'cipi.yml'].forEach((s, i) => text(s, 120, 470 + i * 34, { font: F.mono(20, i === 3 ? 700 : 400), c: i === 3 ? C.limeInk : C.ink2, p: P(t, .5 + i * .2, .7 + i * .2, E.lin) }));
      underline(116, 580, 110, { p: P(t, 1.6, 2.0), hl: true, hw: 14, c: C.limeSoft });
      ymlCard(620, 90, t, .8);
      arrow(250, 575, 600, 400, { p: P(t, 1.6, 2.3) });
      caption('PHP, workers, scheduler, health check, backups: all in one file.', t, 1.0, 8.0, { size: 28 });
    } },
    { d: 8.4, draw(t) {
      ymlCard(60, 100, t, -5, { all: true });
      person(760, 220, .8, { p: P(t, .2, .6), hair: 'short', shirt: C.lime, glasses: true });
      person(1040, 220, .8, { p: P(t, .4, .8), hair: 'long', shirt: C.pink, hairC: C.skin3 });
      bubble(640, 50, 250, 76, { p: P(t, 1.0, 1.5), tail: [740, 160], text: 'Horizon on?', size: 32 });
      bubble(950, 50, 280, 76, { p: P(t, 1.9, 2.4), tail: [1020, 160], text: 'LGTM, merge!', size: 32 });
      thumb(1150, 220, 1.0, { p: P(t, 2.6, 3.0) });
      chip(900, 470, 'pull request #128 · approved', { p: P(t, 3.2, 3.6), align: 'center', size: 22, fill: C.limeSoft, icon: 'check' });
      caption('Reviewed in pull requests, like the rest of your code.', t, 1.0, 8.4, { size: 30 });
    } },
    { d: 9.0, draw(t) {
      terminal(60, 80, 700, 470, { p: P(t, .1, .5), size: 19, title: 'cipi@vps', chars: typed(t, .6, 30) + (t > 1.6 ? (t - 1.6) * 80 : 0), lines: [
        { c: 'sudo cipi yml plan shop' },
        { o: '+ php           8.5 → 8.6', col: C.limeB }, { o: '+ worker        horizon', col: C.limeB }, { o: '~ health        rollback on', col: C.cyan },
        { o: '+ backup        shop-nightly → s3', col: C.limeB }, { o: '' },
        { c: 'sudo cipi yml apply shop' },
        { o: 'applied 4 changes, all or nothing', ok: 1 },
      ] });
      server(900, 170, 230, 260, { p: P(t, .4, .8), mood: t > 5.6 ? 'grin' : 'flat' });
      text('plan first, then apply', 1015, 500, { font: F.hand(34), align: 'center', p: P(t, 2.4, 3.2, E.lin) });
      text('a file can’t touch other apps', 1015, 548, { font: F.hand(30), align: 'center', c: C.ink2, p: P(t, 4.2, 5.0, E.lin) });
      caption('The server shows the plan, then applies all or nothing.', t, 1.0, 9.0, { y: 648, size: 30 });
    } },
    { d: 5.6, draw(t) { endCard(t, 'Infrastructure, reviewed like code.', 'cipi.yml · cipi-staging.yml · one repo, every environment', { ul: 'reviewed like code.', size: 50 }); } },
  ],
});
