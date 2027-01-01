#!/usr/bin/env node
/**
 * Unit tests for netlify/edge-functions/i18n.js routing (no Netlify runtime).
 * Public URLs are unprefixed English. /en/… and former language trees 301 to root.
 */
import handler, {
  decide, langHref, toEnglishCanon, normalizeBarePath,
  prefersMarkdown, markdownPathFor, canonicalForMarkdown,
} from '../netlify/edge-functions/i18n.js';

let failed = 0;
let passed = 0;

function url(path, { host = 'cipi.sh', proto = 'https:' } = {}) {
  return new URL(`${proto}//${host}${path}`);
}

function assert(name, cond) {
  if (cond) {
    passed += 1;
    return;
  }
  failed += 1;
  console.error('FAIL', name);
}

function assertPass(path, note = '') {
  const d = decide(url(path));
  assert(`pass ${path} ${note}`.trim(), d.pass === true);
}

function assertRedirect(path, dest, note = '') {
  const d = decide(url(path));
  assert(
    `301 ${path} → ${dest} ${note}`.trim(),
    d.redirect === dest && d.status === 301 && !d.pass,
  );
  if (!(d.redirect === dest && d.status === 301 && !d.pass)) {
    console.error('  got', d);
  }
}

assertPass('/', 'English homepage must be 200');
assertRedirect('/index.html', '/');
assertRedirect('/en', '/');
assertRedirect('/en/', '/');
assertRedirect('/en/index.html', '/');

assertPass('/docs/');
assertPass('/docs/getting-started');
assertPass('/alternatives');
assertRedirect('/whats-new', '/docs/history', 'retired in the 2026 redesign');
assertPass('/guides/');
assertPass('/guides/cipi-gui-and-api');
assertPass('/guides/manage-apps-with-cipi-yml');
assertPass('/guides/cipi-agent-laravel-mcp');
assertPass('/alternatives/ploi');
assertPass('/features/cipi-yml');
assertPass('/features/marketplace');
assertPass('/docs/whats-new');

// December 2026 reorganization: one 301 hop from every old URL, with or without .html, slash or language prefix
for (const page of ['web-panel', 'api', 'mcp', 'ecosystem', 'cipi-yml', 'deploys', 'runtimes', 'serverless', 'operations']) {
  assertPass(`/features/${page}`);
  assertRedirect(`/${page}`, `/features/${page}`, 'moved under /features');
  assertRedirect(`/${page}.html`, `/features/${page}`);
  assertRedirect(`/${page}/`, `/features/${page}`);
  assertRedirect(`/it/${page}`, `/features/${page}`);
}
for (const slug of ['laravel-forge', 'ploi', 'vito-deploy', 'coolify', 'laravel-cloud']) {
  assertPass(`/alternatives/${slug}`);
  assertRedirect(`/alternative-to-${slug}`, `/alternatives/${slug}`, 'comparisons moved under /alternatives');
  assertRedirect(`/alternative-to-${slug}.html`, `/alternatives/${slug}`);
  assertRedirect(`/alternativa-a-${slug}`, `/alternatives/${slug}`, 'Italian slug, one hop');
  assertRedirect(`/en/alternative-to-${slug}`, `/alternatives/${slug}`);
}
assertRedirect('/it/alternative-to-sevalla', '/alternatives/sevalla');
assertRedirect('/features/', '/features');
assertRedirect('/alternatives/', '/alternatives');
assertPass('/features');
assertPass('/solutions/agencies');
assertPass('/security');
assertPass('/help');
assertRedirect('/discovery', '/', 'retired in the 2026 redesign');

assertRedirect('/en/docs/', '/docs/');
assertRedirect('/en/docs/getting-started', '/docs/getting-started');
assertRedirect('/en/alternatives', '/alternatives');
assertRedirect('/en/whats-new', '/docs/history');
assertRedirect('/en/guides/cipi-gui-and-api', '/guides/cipi-gui-and-api');
assertRedirect('/en/docs', '/docs/');
assertRedirect('/en/novita', '/docs/history');
assertRedirect('/en/docs/primi-passi', '/docs/getting-started');
assertRedirect('/en/alternativa-a-sevalla', '/alternatives/sevalla');
assertRedirect('/en/guide/backup-vps-s3-con-cipi', '/guides/backup-vps-s3');
assertRedirect('/en/this-page-does-not-exist', '/this-page-does-not-exist');

assertRedirect('/docs', '/docs/');
assertRedirect('/docs.html', '/docs/');
assertRedirect('/docs/getting-started.html', '/docs/getting-started');
assertRedirect('/whats-new.html', '/docs/history');
assertRedirect('/guides', '/guides/');

assertRedirect('/it', '/');
assertRedirect('/it/', '/');
assertRedirect('/it/index.html', '/');
assertRedirect('/de', '/');
assertRedirect('/de/', '/');
assertRedirect('/fr/', '/');
assertRedirect('/es/', '/');
assertRedirect('/pt/', '/');

assertRedirect('/it/docs/', '/docs/');
assertRedirect('/it/docs/primi-passi', '/docs/getting-started');
assertRedirect('/it/novita', '/docs/history');
assertRedirect('/it/whats-new', '/docs/history');
assertRedirect('/it/alternative', '/alternatives');
assertRedirect('/it/alternatives', '/alternatives');
assertRedirect('/it/alternativa-a-sevalla', '/alternatives/sevalla');
assertRedirect('/it/alternatives/sevalla', '/alternatives/sevalla');
assertRedirect('/it/migliori-alternative-a-laravel-forge', '/alternatives');
assertRedirect('/de/docs/getting-started', '/docs/getting-started');
assertRedirect('/fr/alternatives', '/alternatives');
assertRedirect('/de/guides/deploy-laravel-ubuntu-vps', '/guides/deploy-laravel-ubuntu-vps');
assertRedirect('/de/guides/laravel-auf-ubuntu-vps-deployen', '/guides/deploy-laravel-ubuntu-vps');
assertRedirect('/fr/guides/sauvegarde-vps-vers-s3', '/guides/backup-vps-s3');
assertRedirect('/it/guide/usare-cipi-agent-in-laravel', '/guides/cipi-agent-laravel-mcp');
assertRedirect('/it/guide/pannello-ui-e-api-cipi', '/guides/cipi-gui-and-api');
assertRedirect('/it/guide/gestire-app-con-cipi-yml', '/guides/manage-apps-with-cipi-yml');

assertRedirect('/novita', '/docs/history');
assertRedirect('/alternative', '/alternatives');
assertRedirect('/alternativa-a-ploi', '/alternatives/ploi');
assertRedirect('/guide/', '/guides/');
assertRedirect('/guide/deploy-laravel-su-ubuntu-vps', '/guides/deploy-laravel-ubuntu-vps');
assertRedirect('/docs/primi-passi', '/docs/getting-started');
assertRedirect('/guides/laravel-auf-ubuntu-vps-deployen', '/guides/deploy-laravel-ubuntu-vps');
assertRedirect('/guides/sauvegarde-vps-vers-s3', '/guides/backup-vps-s3');
assertRedirect('/guides/usar-cipi-agent-en-laravel', '/guides/cipi-agent-laravel-mcp');

assertPass('/this-page-does-not-exist');
assertPass('/random-old-url');

assertPass('/academy');
assertPass('/guides/cipi-academy-queues-practice');
assertPass('/video/cipi-academy-traffic.it.vtt');
assertPass('/robots.txt');
assertPass('/sitemap.xml');
assertPass('/llms.txt');
assertPass('/css/site.css');
assertPass('/setup.sh');
assertPass('/og.png');
assertPass('/.well-known/security.txt');

{
  const d = decide(url('/', { proto: 'http:' }));
  assert('http → https 301', d.status === 301 && d.absolute === 'https://cipi.sh/');
}
{
  const d = decide(url('/it/', { host: 'www.cipi.sh' }));
  assert('www + /it/ → https://cipi.sh/', d.status === 301 && d.absolute === 'https://cipi.sh/');
}
{
  const d = decide(url('/en/docs/primi-passi', { host: 'www.cipi.sh' }));
  assert(
    'www + /en/docs/primi-passi → https://cipi.sh/docs/getting-started',
    d.status === 301 && d.absolute === 'https://cipi.sh/docs/getting-started',
  );
}
{
  const d = decide(url('/', { host: 'deploy-preview-1.netlify.app' }), { isPreview: true });
  assert('preview host not rewritten', d.pass === true);
}

assert('langHref home is /', langHref('en', '/') === '/');
assert('langHref it home is also /', langHref('it', '/') === '/');
assert('langHref docs is /docs/', langHref('en', '/docs/') === '/docs/');
assert('toEnglishCanon /novita', toEnglishCanon('/novita') === '/whats-new');
assert('normalize /docs/ → /docs/', normalizeBarePath('/docs/') === '/docs/');

// Markdown twins
assertPass('/docs/quickstart.md', 'Markdown twin is served as a file');
assertPass('/docs/index.html.md', 'Markdown twin of a folder index');
assertPass('/index.html.md', 'Markdown twin of the home page');
assert('browser Accept is HTML', !prefersMarkdown('text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,*/*;q=0.8'));
assert('agent Accept text/markdown', prefersMarkdown('text/markdown'));
assert('markdown preferred over html', prefersMarkdown('text/markdown, text/html;q=0.9'));
assert('html preferred over markdown', !prefersMarkdown('text/html, text/markdown;q=0.5'));
assert('equal q picks markdown', prefersMarkdown('text/markdown, text/html'));
assert('q=0 markdown refused', !prefersMarkdown('text/markdown;q=0, */*'));
assert('no Accept', !prefersMarkdown(null) && !prefersMarkdown(''));
assert('md path of page', markdownPathFor('/docs/quickstart') === '/docs/quickstart.md');
assert('md path of folder', markdownPathFor('/docs/') === '/docs/index.html.md');
assert('md path of home', markdownPathFor('/') === '/index.html.md');
assert('no md path for assets', markdownPathFor('/og.png') === null);
assert('canonical of md', canonicalForMarkdown('/docs/quickstart.md') === 'https://cipi.sh/docs/quickstart');
assert('canonical of folder md', canonicalForMarkdown('/guides/index.html.md') === 'https://cipi.sh/guides/');
assert('canonical of home md', canonicalForMarkdown('/index.html.md') === 'https://cipi.sh/');

// Handler, with a fake Netlify context and origin
{
  const origin = { '/docs/quickstart.md': '# Quickstart', '/index.html.md': '# Cipi' };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (u) => {
    const p = new URL(u).pathname;
    return p in origin ? new Response(origin[p], { status: 200, headers: { 'Content-Type': 'text/plain' } }) : new Response('nf', { status: 404 });
  };
  const ctx = (p) => ({ next: async () => (p in origin ? new Response(origin[p], { status: 200 }) : new Response('nf', { status: 404 })) });
  const req = (p, accept) => new Request(`https://cipi.sh${p}`, { headers: accept ? { accept } : {} });

  let r = await handler(req('/docs/quickstart', 'text/markdown'), ctx('/docs/quickstart'));
  assert('negotiated markdown 200', r && r.status === 200 && r.headers.get('content-type').startsWith('text/markdown'));
  assert('negotiated markdown canonical', r && r.headers.get('link') === '<https://cipi.sh/docs/quickstart>; rel="canonical"');
  assert('negotiated markdown vary', r && r.headers.get('vary') === 'Accept');
  assert('negotiated markdown body', r && (await r.text()) === '# Quickstart');

  r = await handler(req('/docs/quickstart', 'text/html,*/*;q=0.8'), ctx('/docs/quickstart'));
  assert('browser gets the page (handler passes)', r === undefined);

  r = await handler(req('/', 'text/markdown'), ctx('/'));
  assert('home as markdown', r && r.status === 200 && r.headers.get('link') === '<https://cipi.sh/>; rel="canonical"');

  r = await handler(req('/no-such-page', 'text/markdown'), ctx('/no-such-page'));
  assert('missing twin falls back to origin', r === undefined);

  r = await handler(req('/docs/quickstart.md'), ctx('/docs/quickstart.md'));
  assert('direct twin typed as markdown', r && r.headers.get('content-type') === 'text/markdown; charset=utf-8');
  assert('direct twin canonical', r && r.headers.get('link') === '<https://cipi.sh/docs/quickstart>; rel="canonical"');

  r = await handler(req('/en/docs/quickstart', 'text/markdown'), ctx('/en/docs/quickstart'));
  assert('redirects still win', r && r.status === 301);
  globalThis.fetch = realFetch;
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
