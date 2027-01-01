# PHP SDK

> cipi/sdk is the PHP client for the Cipi API: manage apps, deploys, cipi.yml, domains, databases and backups from Laravel, Symfony or any PHP script, over HTTPS.

URL: https://cipi.sh/docs/php-sdk · Last updated: 2026-12-31 · Section: API & integrations

`cipi/sdk` is the **PHP client for the Cipi API**. From a Laravel app, a Symfony service or a plain script, one token calls the same surface as [cipi-cli](https://cipi.sh/docs/cli-client) and the [web panel](https://cipi.sh/docs/gui): apps, deploys, `cipi.yml`, domains, databases, backups and the server. It runs on your machine over HTTPS: no SSH, no shelling out to `cipi`.

```bash
$ composer require cipi/sdk
```

PHP 8.2+ with `ext-curl` and `ext-json`; Laravel optional. Source: [github.com/cipi-sh/sdk](https://github.com/cipi-sh/sdk) (MIT). The server needs [`sudo cipi api`](https://cipi.sh/docs/api) and a token with only the abilities this code needs.

## Client

```php
use Cipi\Sdk\Cipi;

$cipi = Cipi::connect(
    baseUrl: 'https://api.example.com',   // "/api" suffix optional
    token: getenv('CIPI_TOKEN') ?: '',
);

$apps = $cipi->apps()->list();
$job  = $cipi->deploys()->start('shop');  // 202 + job_id
$done = $cipi->wait($job);                // polls until completed or failed
```

Reads return the JSON body as an array; writes return a job you can `wait()` on. Plain `http://` is refused unless you pass `['allow_http' => true]` (for a local panel).

## Laravel

Auto-discovered on Laravel 11, 12 and 13.

```bash
$ php artisan vendor:publish --tag=cipi-config
```

```bash
CIPI_BASE_URL=https://api.example.com
CIPI_TOKEN=
CIPI_TIMEOUT=30
CIPI_ACTOR=
```

```php
use Cipi\Sdk\Laravel\Facades\Cipi;

Cipi::apps()->list();
```

Or type-hint `Cipi\Sdk\Cipi`. The container holds one server; for another, call `Cipi::connect()` with its URL and token. Symfony and others register `Cipi::connect()` in their own container.

> [!TIP]
> Install it next to [`cipi/agent`](https://cipi.sh/docs/mcp) and the app's MCP server gains panel tools: `panel_rollback`, `panel_deploy_audit`, `panel_db_backup`, `panel_job`, `panel_status`.

## Apps

```php
$cipi->wait($cipi->apps()->create([
    'user'       => 'shop',
    'domain'     => 'shop.example.com',
    'repository' => 'git@github.com:acme/shop.git',
    'branch'     => 'main',
    'php'        => '8.6',
    'env'        => 'production',
    'node_build' => 'npm ci && npm run build',
]));

// WordPress from Git ('docroot' => 'web' for Bedrock, 'public' for Radicle); its database is made with it
$cipi->apps()->create(['user' => 'blog', 'domain' => 'blog.example.com',
    'repository' => 'git@github.com:acme/blog.git', 'framework' => 'wordpress']);
// Symfony with a PostgreSQL database
$cipi->apps()->create(['user' => 'api', 'domain' => 'api.example.com',
    'repository' => 'git@github.com:acme/api.git', 'framework' => 'symfony',
    'db' => 'api', 'engine' => 'pgsql']);
// Laravel Rust, without the scheduler
$cipi->apps()->create(['user' => 'fast', 'domain' => 'fast.example.com',
    'repository' => 'git@github.com:acme/fast.git', 'framework' => 'laravel-rust',
    'scheduler' => false]);
// Laravel Go, with Inertia SSR; go_main only when the program is not in the root
$cipi->apps()->create(['user' => 'gopher', 'domain' => 'gopher.example.com',
    'repository' => 'git@github.com:acme/gopher.git', 'framework' => 'laravel-go',
    'ssr' => true, 'go_main' => './cmd/server']);

$cipi->apps()->update('shop', ['php' => '8.6']);
$cipi->apps()->update('shop', ['shared_dirs' => ['public/uploads']]);   // kept between releases
$cipi->apps()->update('fast', ['switch' => 'recreate']);                // stop, then start
$cipi->wait($cipi->apps()->clone('blog', ['domain' => 'demo.blog.example.com', 'env' => 'staging']));
$cipi->apps()->status('shop');   // scheduler, processes, databases, Valkey, checks
$cipi->apps()->suspend('shop');  $cipi->apps()->unsuspend('shop');
$cipi->apps()->recreateWebhook('shop', rotateSecret: true);
$cipi->wait($cipi->limits()->update('shop', ['fpm_max_children' => 10, 'disk_limit_gb' => 5]));

$cipi->basicAuth()->enable('shop', 'admin');
$cipi->wait($cipi->artisan()->run('shop', 'migrate --force'));
$cipi->wait($cipi->run()->execute('shop', 'composer install --no-dev'));
$cipi->logs()->get('shop', 'deploy');
```

Create accepts the fields of `POST /api/apps`: `user` and `domain` required, plus `repository`, `branch`, `php`, `env`, `custom`, `octane`, `engine`, `node_build`, or Node fields. Invalid values throw `ValidationException` (422).

| Field | Rule |
| --- | --- |
| `env` | `^[a-z0-9][a-z0-9_-]{0,31}$`, default `production`; picks `cipi-<env>.yml` |
| `node_build` | Starts with `npm`, `npx`, `yarn`, `pnpm`, `bun` or `node`; `&&` and `;` allowed; no pipes, redirects or substitutions; max 200 characters |
| `limits()` | FPM children, `memory_limit`, Octane workers, queue workers, `disk_limit_gb` (soft, `null` removes it) |
| `disableFunctions()` | [PHP functions disabled for one app](https://cipi.sh/docs/php#disable-functions): `list`, `add` (a job); taking one off is the server's shell |
| `phpIni()` | [PHP settings](https://cipi.sh/docs/php#ini-panel) of the server and of each app: `server()`, `app()`, `keys()`, `setServer()`, `setApp()`, `unsetServer()`, `unsetApp()` (jobs). Only the settings `keys()` lists; `sudo cipi ini reset` is the server's shell |
| `shared_dirs` | [Folders kept between releases](https://cipi.sh/docs/shared-directories): a list or a string with commas, inside the repository, at most 10; not for a custom app. `[]` on `update()` for only what the type shares |
| `switch` | `bluegreen` or `recreate`, for Node SSR, Laravel Rust and Laravel Go ([stop, then start](https://cipi.sh/docs/node-apps#recreate)) |
| `clone()` | `domain` required; `name`, `branch` (Laravel apps), `env`, `with_db`. A Laravel or a custom app; the result lists the clone's `databases` and `warnings` |
| `status()` | [How the app is doing inside](https://cipi.sh/docs/health-checks#app-status): `scheduler.state` is `ok`, `late`, `failing`, `waiting`, `off` or `n/a`; each of `checks` is `crit`, `warn` or `info` |

After create (and edits that change repository or branch) the job result carries `repository_access`:

```php
$job = $cipi->wait($cipi->apps()->create($attributes));
$access = $job['data']['result']['repository_access'] ?? null;
if ($access && $access['status'] !== 'ok') {      // ok, nobranch or denied
    // $access['error'] is git's line, $access['hint'] the server command that fixes it
}
```

## Deploys, jobs and cipi.yml

```php
$cipi->wait($cipi->deploys()->start('shop'));
$cipi->deploys()->start('shop', verbose: 3);    // Deployer's -vvv; rollback() takes it too
$cipi->deploys()->rollback('shop');
$cipi->apps()->deployKey('shop');               // the key, its fingerprint, the provider
$cipi->apps()->regenerateDeployKey('shop');     // ValidationException::forgeRefused() → manual: true
$cipi->deploys()->unlock('shop');               // also resumes a paused commit
$cipi->deploys()->audit('shop', days: 30);
$cipi->deploys()->status('shop', tail: 50);   // running, queued, interrupted, idle; paused_commit
$cipi->deploys()->history('shop', limit: 10);
$cipi->deploys()->last();                     // last run of every app
$cipi->deployConfig()->update('shop', ['keep_releases' => 5, 'migrate' => true]);

$cipi->jobs()->wait($job, timeoutSeconds: 120, intervalSeconds: 1.0);
```

`wait()` throws `JobFailedException` (payload on `$e->job`) when a job fails, and `TimeoutException` when the job is still running at the end of the wait: two hours for a deploy and for a transfer (`sync()->push()`) — as long as the panel lets one run, since a front-end build alone may take [30 minutes](https://cipi.sh/docs/deploying#time-limits), up to an hour where the app asks for it — and 300 s for every other job, unless you pass `timeoutSeconds`. The timeout ends the wait, not the job: `wait()` on the same id picks it up again.

```php
$plan = $cipi->yml()->status('shop')['data'];      // file, env, valid, in_sync, changes, blockers
foreach ($plan['changes'] as $change) {
    echo $change['summary'], PHP_EOL;              // e.g. "PHP 8.5 → 8.6"
}
if ($plan['blockers'] === []) {
    $job = $cipi->jobs()->wait($cipi->yml()->apply('shop'), throwOnFailure: false);
    $outcome = $job['data']['result']['outcome'];  // applied, unchanged, partial, blocked, invalid, no-file
}
$cipi->yml()->enableAuto('shop');
```

> [!WARNING]
> With auto-apply on, anyone who can commit can change the app's aliases, PHP settings, limits, workers, deploy recipe, schedule, databases and backups. Ask for confirmation before enabling it for someone. Reads need `yml-view`, writes `yml-manage`.

## SBOM and audit trail

```php
$doc = $cipi->sbom()->cyclonedx('shop');                 // CycloneDX 1.6, as an array
file_put_contents('shop.cdx.json', json_encode($doc, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
$cipi->sbom()->spdx('shop', dev: true);                  // SPDX 2.3
$cipi->sbom()->summary('shop', release: '20261201080000')['data']; // counts, one line per component

$cipi->auditLog()->list(['days' => 30, 'app' => 'shop', 'status' => '4xx']);
$cipi->auditLog()->verify()['data']['chain'];           // ok, empty or broken
$cipi->auditLog()->server(['days' => 7]);              // changes made on the server: SSH, cron
```

[The SBOM](https://cipi.sh/docs/sbom) needs `apps-view`; [the audit trail](https://cipi.sh/docs/api#audit-trail) `audit-view`. Every request can say who it acts for: pass `'actor' => 'jane@acme.example'` in the options (or `CIPI_ACTOR` in Laravel's `.env`) and the server records it in the audit trail, next to the token, as a claim. An app acting for its users from its own server can say where the user is too: `'actor_ip' => $request->ip()` (one IP address), recorded as `actor_ip`.

## AWS: SES, S3, RDS, ElastiCache and SQS

[SES mail, S3 storage, the database on RDS, the cache on ElastiCache and the jobs on SQS for an app](https://cipi.sh/docs/aws), on a server that runs on EC2. Every change returns a job; nothing here deletes.

```php
$aws = $cipi->aws();

$aws->server()['data'];                                  // EC2, account, role, guard, apps
$aws->policy()['data'];                                  // the IAM policies to create (a third for Lambda, a fourth for RDS, ElastiCache, SQS)
$cipi->jobs()->wait($aws->install());

$cipi->jobs()->wait($aws->enableMail('shop', 'example.com'));
$aws->get('shop')['data']['mail']['records'];            // the DKIM CNAME records to add
$cipi->jobs()->wait($aws->enableStorage('shop', ['avatars/']));
$aws->sync('shop', from: 'storage/app/public', to: 'avatars/');
$aws->doctor('shop')['data']['checks'];                  // what the code still needs
$aws->rotateKey('shop');
$aws->disableMail('shop');                               // the earlier settings back; the identity stays
$aws->disableStorage('shop');                            // back to the disk; the bucket stays

$cipi->jobs()->wait($aws->enableDatabase('shop'));       // copied to RDS, on the server's shared instance
$aws->enableDatabase('blog', dedicated: true, class: 'db.t4g.small', force: true);   // WordPress: no maintenance mode
$aws->enableDatabase('shop', replace: true);             // again, over what RDS holds
$aws->disableDatabase('shop');                           // back to the server's database; sends yes
$aws->enableCache('shop', sessions: true);
$aws->disableCache('shop');
$aws->enableQueues('shop', ['default', 'pdf']);          // the first is the default queue
$aws->disableQueues('shop');
$aws->instances()['data'];                               // the RDS and ElastiCache instances, the apps on each
$aws->get('shop')['data']['queues']['queues'];           // each queue with the jobs waiting
```

Reads need `aws-view`, changes `aws-manage`. A `ConflictException` means AWS is not set up or the server is not on EC2. A class that is not `db.*` or `cache.*`, a queue name that is not one, or `replace` without a copy throws a `ConfigurationException` before anything is sent. Turning a database or a cache on can create an instance (5 to 15 minutes, billed by the hour): wait for the job with a longer timeout. Deleting an identity, a bucket, a database, a cache, queues or an instance stays at the server's shell.

## Lambda

[A Laravel app on AWS Lambda](https://cipi.sh/docs/serverless), on a server where AWS is set up. Every change returns a job.

```php
$sls = $cipi->serverless();

$sls->server()['data'];                                   // subnet, way out, proxy, ports, apps on Lambda
$sls->doctor('shop')['data']['checks'];                   // what the app still needs; doctor('shop', primary: true)
$cipi->jobs()->wait($sls->enableOffload('shop', ['/pdf/', '/exports/'], memory: 2048, timeout: 120));
$sls->get('shop')['data']['alias_version'];               // the version live, and the release it came from

$cipi->jobs()->wait($sls->enablePrimary('shop', assets: ['build', 'favicon.ico'], routesVps: ['/exports/']));
$sls->get('shop')['data']['primary']['cert_records'];     // add them at the DNS, then enablePrimary() again
$job = $cipi->jobs()->wait($sls->cutover('shop'));        // the output holds the DNS records to change
$sls->failback('shop');

$sls->deploy('shop', force: true);
$sls->syncEnv('shop');
$sls->logs('shop', since: '30m', function: 'web')['data']['lines'];
$sls->eject('shop')['data']['yaml'];
$sls->disable('shop');
```

`enable('shop', [...])` takes the settings as the [API](https://cipi.sh/docs/api#endpoints-serverless) does. In primary mode, `routesVps: []` removes the prefixes kept on the server and `null` keeps them. Reads need `serverless-view`, changes `serverless-manage`. A `ConflictException` means AWS or Lambda is not set up, or Lambda is off for the app. Artisan on Lambda and removing Lambda from the server stay at the server's shell.

## Domains and SSL

```php
$cipi->aliases()->add('shop', 'www.shop.example.com');
$cipi->www()->forceToRoot('shop');
$cipi->redirects()->set('shop', 'https://example.com', 301, keepPath: true);
$cipi->redirects()->add('shop', '/blog/', 'https://blog.example.com', 301, true);
$cipi->proxies()->add('shop', prefix: '/api/', upstream: 'http://127.0.0.1:3000', stripPrefix: true);
$cipi->ssl()->install('shop');
$cipi->ssl()->install('shop', dns: 'cloudflare', account: 'prod', wildcard: true);
$cipi->ssl()->setDnsAccount($cloudflareToken, 'prod');   // sync, never returned
```

[A certificate of your own](https://cipi.sh/docs/ssl#custom) instead of the Let's Encrypt one:

```php
$cipi->ssl()->installCustomFromFiles('shop', '/secure/fullchain.pem', '/secure/privkey.pem');
$cipi->ssl()->installCustom('shop', $certificatePem, $privateKeyPem, $chainPem);
$cipi->ssl()->custom('shop')['data']['days_left'];        // nothing renews it: watch this
$cipi->ssl()->removeCustom('shop');                        // back to Let's Encrypt
$cipi->ssl()->install('shop', replaceCustom: true);        // Let's Encrypt over yours
```

On [a private network](https://cipi.sh/docs/ssl#private-network): your company's CA trusted by the server, and its ACME server asked for every certificate.

```php
$cipi->ssl()->trustFromFile('/secure/root-ca.pem');        // or trust($pem, 'acme-root')
$cipi->ssl()->trusted();                                   // name, subject, SHA-256, expiry
$cipi->ssl()->setAcme('https://ca.internal:9000/acme/acme/directory');
$cipi->ssl()->acme()['data']['reachable'];
$cipi->ssl()->removeAcme();                                // back to Let's Encrypt
```

The call that installs it is synchronous: the private key is handed to the server in that request and is never queued or returned. A key that is not the certificate's, an expired certificate or one that is not valid for the app's domain is a `ValidationException` with the server's message; `notes` in the answer lists what it only warned about. `install()` on an app served with its own certificate is a `ConflictException` without `replaceCustom`.

Redirects and proxies are tested with `nginx -t` and reverted on failure; the proxy loopback guard can't be bypassed.

```php
$cipi->nginx()->show('shop')['data']['config'];                     // the app's own directives
$cipi->nginx()->update('shop', "client_max_body_size 512M;\n");     // sync: nginx -t, then reload
$cipi->nginx()->reset('shop');
```

`nginx()` reads and replaces [an app's own Nginx directives](https://cipi.sh/docs/nginx#custom). A refused text is a `ValidationException` (422) and changes nothing; from the API [a subset of the language](https://cipi.sh/docs/nginx#custom-api) is accepted. Node apps: `node()->status($app)`, `node()->restart($app)`.

```php
$cipi->cache()->enable('blog', ttl: '1h', size: '1g');   // nginx's page cache: sync, nginx -t first
$cipi->cache()->enable('blog', storage: 'memory');       // the pages in a tmpfs of its own ('disk' to go back)
$cipi->cache()->show('blog')['data'];                    // enabled, ttl, files, bytes, storage, memory, clear_command, …
$cipi->cache()->exclude('blog', ['/wishlist*', '/feed']);  // its own paths never cached: the whole list, [] for none
$cipi->cache()->cookies('shop', ['wmc_current_currency', 'pll_*']);  // its own cookies that skip the cache: the whole list, [] for none
$cipi->cache()->purge('blog', ['/hello-world/', '/category/news/*'])['data']['purged'];   // only those pages
$cipi->cache()->clear('blog')['data']['cleared'];        // pages deleted
$cipi->cache()->disable('blog');
```

`cache()` is the [page cache](https://cipi.sh/docs/page-cache) of an app: Nginx keeps the page PHP made and answers the next visitors without running PHP — not OPcache, which is always on. Cipi empties it after every deploy; call `purge()` with the pages that changed — a path, a prefix ending in `*`, a URL on a domain of the app, 500 at most — or `clear()` for all of them. Inside the app itself, the [WordPress plugin](https://cipi.sh/docs/page-cache#wordpress) and the [`cipi/cache` package](https://cipi.sh/docs/page-cache#php) purge without a token. `exclude()` sets the [paths of its own](https://cipi.sh/docs/page-cache#exclude) an app keeps out — `*` is anything — and `enable()` takes the same list as `exclude:`. `storage:` keeps the pages [on disk or in memory](https://cipi.sh/docs/page-cache#memory); a size the server's RAM can't take is a `ValidationException` with the numbers.

```php
$cipi->objectCache()->enable('blog');                    // WordPress: a Valkey of its own, WP_REDIS_* in wp-config.php (or .env)
$cipi->objectCache()->enable('blog', '256mb');           // on already: a new memory, what it holds stays
$status = $cipi->objectCache()->show('blog')['data'];    // enabled, memory, ready, dropin, keys, hit_ratio, ram, …
$status['ready'];                                        // false until Redis Object Cache's drop-in is installed
$cipi->objectCache()->flush('blog')['data']['flushed'];  // keys deleted — this app's, nobody else's
$cipi->objectCache()->disable('blog');
```

`objectCache()` is the [WordPress object cache](https://cipi.sh/docs/page-cache#object-cache) of an app: a Valkey of the app's own, with a memory limit and nothing saved to disk, its address written in `wp-config.php` (the `.env` on Bedrock and Radicle) as the app's user. WordPress uses it once the plugin Redis Object Cache has installed its drop-in — `ready` says when. A refusal (not WordPress, a `WP_REDIS_*` constant of the site's own, a `wp-config.php` that is a link, the RAM) is a `ValidationException` and changes nothing. No password is ever returned. Abilities `services-view` and `services-manage`.

## Env, databases and backups

```php
$cipi->env()->update('shop', ['APP_ENV' => 'production'], ['TELESCOPE_ENABLED']);  // merge, unset
$cipi->env()->reorder('shop', $keysInOrder);   // every key once
$cipi->authJson()->replace('shop', ['http-basic' => ['repo.example.com' => ['username' => 'token', 'password' => $secret]]]);

$cipi->wait($cipi->databases()->create('shop_reports', 'pgsql', app: 'shop'));
$cipi->databases()->backup('shop');
$cipi->databases()->password('shop');
$cipi->databases()->link('legacy', 'shop');
$cipi->databases()->engines();                // engine, status, port; server/label: MySQL where it runs
$cipi->databases()->uninstallPlan('mariadb'); // what switch and remove would do; changes nothing
$cipi->wait($cipi->databases()->uninstallEngine('mariadb', 'remove'));   // or 'switch'; force:, noDump:
$cipi->wait($cipi->databases()->restoreLocal('shop', __DIR__.'/shop.sql.gz'));   // chunked upload
```

`restoreLocal()` streams the dump in chunks (not bound by `memory_limit`) and cancels the upload if anything is refused. The panel deletes uploads when the restore ends.

```php
$cipi->backups()->createProfile('nightly', [
    'scope' => 'all', 'every' => '1d', 'destinations' => ['s3'], 'keep_days' => 14, 'encrypt' => true,
    'exclude_paths' => ['storage/app/uploads'],
]);
$cipi->backups()->status()['data']['uncovered'];   // what no enabled profile takes
$cipi->backups()->run('nightly');                  // starts and returns, not a job
$cipi->wait($cipi->backups()->verify('nightly'));
```

An SFTP server — a VPS with a backup user, a Hetzner Storage Box, a NAS — is added from here; Cipi makes its key on the server and returns the public half:

```php
$box = $cipi->backups()->addSftpDestination('box', 'u123456.your-storagebox.de', 'u123456', port: 23, path: 'cipi', profiles: ['default'])['data'];
$box['public_key'];                                      // install it on the remote, then:
$cipi->backups()->testDestinations('box');              // a file written and removed there
$cipi->backups()->updateProfile('nightly', ['destinations' => ['local', 'box']]);
$cipi->backups()->updateSftpDestination('box', ['new_key' => true]);
$cipi->backups()->destinationKey('box');
$cipi->backups()->removeDestination('box');             // no profile may use it; its archives stay
```

Backups start on the server, then S3 buckets and SFTP servers are added on a par; the encryption key and the retention too:

```php
$cipi->backups()->configure();                           // on the server: the local folder and a nightly profile
$cipi->backups()->addS3Destination('s3', 'acme-backups', 'AKIA…', $secret, endpoint: 'https://fsn1.your-objectstorage.com', profiles: ['default']);
$cipi->backups()->addS3Destination('offsite', 'acme-offsite', 'AKIA…', $secret, 'auto', 'https://<account-id>.r2.cloudflarestorage.com');
$cipi->backups()->updateS3Destination('offsite', ['region' => 'eu-west-1']);   // a key or a secret left out stays
$cipi->backups()->encryptionKey()['data']['key'];       // keep it off the server; logged and notified there
$cipi->backups()->rotateKey();
$cipi->wait($cipi->backups()->prune(dryRun: true));     // what the retention would delete — a job
```

Every bucket is reached with its keys before it is saved: a wrong key is a `ValidationException` and changes nothing. A secret key goes to the server's CLI on its standard input — never on a command line, never in a job — and no answer carries a credential back. Downloading a run stays on the server. See [Backups from the panel](https://cipi.sh/docs/backups#panel) and [SFTP destinations](https://cipi.sh/docs/backups#sftp).

## Server domain, webhooks and previews

The [server's own domain](https://cipi.sh/docs/server-domain), the [webhook of an app](https://cipi.sh/docs/auto-deploy) and the [previews of a branch](https://cipi.sh/docs/preview-environments#builtin):

```php
// One wildcard record for the server. set() and remove() are jobs.
$cipi->wait($cipi->serverDomain()->set('*.example.com'));
$cipi->serverDomain()->show()['data']['webhooks']['url'];   // "https://webhooks.example.com/<app>"

// The webhook of an app, of any type.
$hook = $cipi->webhooks()->show('myapp')['data'];
$hook['mode'];                              // "agent", "server" or "app": who answers a push
$cipi->webhooks()->disableAuto('myapp');    // pushes are ignored; enableAuto() is the default
$cipi->webhooks()->rotate('myapp');         // a new secret

// The preview of a branch: an app of its own, removed when the branch is deleted.
$job = $cipi->wait($cipi->previews()->create('myapp', 'feature/new-cart', ['db' => 'copy']));
$job['data']['result']['url'];              // "https://myapp-feature-new-cart-7asfy.example.com"
$cipi->previews()->list('myapp');
$cipi->wait($cipi->previews()->delete('myappfeaturenewc7asfy'));
```

By type of app:

```php
$cipi->run()->commandsFor('myblog')['data']['suggested'];   // ["wp core version", "wp plugin list", …]
$cipi->logs()->get('myapp', 'app');                         // the app's own log, whatever the app is
$cipi->apps()->create(['user' => 'docs', 'domain' => 'docs.example.com',
    'repository' => 'https://github.com/laravel/docs.git', 'public' => true]);   // a public repository that is not yours
```

`env()` and `deployConfig()` work on WordPress, Symfony, Node, Laravel Rust and Laravel Go apps as on Laravel ones.

## Server

```php
$cipi->server()->status();
$cipi->php()->install('8.6');
$cipi->phpIni()->server()['data']['settings'];           // every setting: key, type, value, source, set
$cipi->phpIni()->setServer(['upload_max_filesize' => '64M', 'max_input_vars' => 5000]);   // a job: PHP-FPM restarts once
$cipi->phpIni()->setApp('shop', ['memory_limit' => '512M']);   // one app only (wins)
$cipi->phpIni()->unsetApp('shop', ['memory_limit']);     // it follows the server again
$cipi->ssh()->add($publicKey);
$cipi->services()->restart('php8.6-fpm');
$cipi->health()->update('shop', 'https://shop.example.com/up', 200);
$cipi->search()->enable('shop');
$cipi->disk()->usage();
$cipi->metrics()->series('shop', ['req', 'http_5xx'], '7d');   // ~240 points of [ts, avg, max]
$cipi->metrics()->uptime('shop', '30d');
$cipi->metrics()->setHeartbeat('https://hc-ping.com/<uuid>', every: 1);
$cipi->notifications()->add('telegram', 'oncall', ['token' => $bot, 'chat_id' => '-1001234', 'test' => true]);
$cipi->notifications()->update('oncall', ['chat_id' => '-1009999']);   // the token is kept
$cipi->notifications()->setTriggers(['deploy_success' => false]);
$cipi->wait($cipi->node()->upgrade(24, restart: true));
$cipi->rust()->status()['data']['toolchains'];      // what a rust-toolchain.toml pins, and which apps
$cipi->wait($cipi->rust()->update());              // also install(), prune(), clean('fast')
$cipi->go()->status()['data']['apps'];             // each Laravel Go app, with the Go its binary was built with
$cipi->wait($cipi->go()->update());                // also install(), clean('gopher')
$cipi->nginx()->wildcards()['data']['names'];      // names held under another app's wildcard
$cipi->wait($cipi->packages()->install('browsershot'));
$cipi->ipWhitelist()->replace(['203.0.113.10'], ensureClientIp: true);
$cipi->request('GET', '/apps/shop');               // any endpoint not wrapped yet
```

```php
$o = $cipi->octane()->show('shop')['data'];           // php, octane_php, state, available_php, fix
$cipi->wait($cipi->octane()->php('shop', '8.6'));     // Octane and the server's PHP on 8.6, by its number
$cipi->wait($cipi->octane()->restart('shop'));

$cipi->valkey()->list()['data']['shared'];            // apps still on the shared Valkey
$cipi->wait($cipi->valkey()->isolateAll());           // each its own instance
$cipi->valkey()->flushShared();                       // then: empty the shared one, change its password

$cipi->notifications()->setTimezone('Europe/Rome');   // the Time line of every notification
$cipi->notifications()->setServerName('production');  // "production (vmi12334)"

$p = $cipi->protocols()->status();                    // http2, http3, nginx — null on a server that says nothing of them
$cipi->protocols()->enableHttp2();                    // every HTTPS site of the server
$cipi->protocols()->enableHttp3();                    // every app with a certificate, over QUIC on 443/udp
$p['http3']['udp'];                                   // open, closed, no-firewall — held_by: the lock that keeps it closed
$cipi->protocols()->disableHttp3();
```

```php
$where = $cipi->bans()->check('203.0.113.7')['data'];   // banned, bans: each with its source, jail, until, left
$cipi->bans()->lift('203.0.113.7', from: 'recidive');   // that ban only: the others stay
$cipi->bans()->lift('203.0.113.7');                     // every ban of the address
$cipi->bans()->lift('203.0.113.0/24', 'crowdsec');      // a CrowdSec range decision

foreach ($cipi->bans()->list()['fail2ban']['jails'] as $jail) {   // also crowdsec_decisions
    foreach ($jail['bans'] as $ban) { /* ip, until, left in seconds (null for good), permanent */ }
}
```

```php
$cipi->sync()->key();                                    // this server's sync key: what a target trusts
$cipi->sync()->ready('203.0.113.77');                    // key accepted there, Cipi answering
$cipi->wait($cipi->sync()->push('203.0.113.77', ['shop'], withDb: true));

$cipi->updates()->policy()['data'];                      // verify, delay_hours, signers, pending, held
$cipi->updates()->setPolicy(delayHours: 12);
$cipi->updates()->setPolicy(verify: true, fingerprint: 'SHA256:…');
```

`sync()` [moves apps to another server](https://cipi.sh/docs/sync): this server is the source, `push()` is a job (`sync-push`), and the target trusts the source's key first — `key()` here, `trust($key)` there (`untrust()` takes it back); `check()` says why the way isn't open. There's no passphrase to handle. Ability `sync-manage`, as strong as `ssh-manage`. `updates()` is [how the server updates Cipi](https://cipi.sh/docs/self-update): only signed releases (not available at the moment), a delay — both off by default; starting an update isn't in the API. Abilities `updates-view`, `updates-manage`.

`bans()` are the [addresses Fail2ban and CrowdSec keep out](https://cipi.sh/docs/firewall#ban): `sshd` bans after failed SSH logins, `recidive` keeps out for a week the repeat offenders, addresses banned three times within a day. `lift()` with a source (a jail, or `crowdsec`) lifts that ban only, the same as `sudo cipi ban lift <IP> --from=recidive`; without one, every ban of the address. Lifting a ban in a jail also clears the address's record there, so its next ban there starts short. The address, the source and a range with a jail are checked before anything is sent (a `ConfigurationException`); an address not banned there is a `ValidationException` with the server's words. Abilities `firewall-view`, `firewall-manage`.

`octane()` is [the PHP of an Octane app](https://cipi.sh/docs/octane#octane-php), `valkey()` is [Valkey per app](https://cipi.sh/docs/valkey#manage) — no password is ever returned — and the notification settings are [how notifications are written](https://cipi.sh/docs/notifications#written). `protocols()` is [HTTP/2 and HTTP/3](https://cipi.sh/docs/nginx#protocols), each off until turned on for the whole server: the server tests Nginx before it reloads, and what it refuses — an Nginx to update first, QUIC already set up by hand — is a `ValidationException` with its reason.

Monitor, the Cloudflare side of Zero Trust and disk usage are read-only, as on the API; the [mesh network](https://cipi.sh/docs/php-sdk#zero-trust) is managed. [Optional packages](https://cipi.sh/docs/packages) are listed, installed and removed (`packages()->list()`, `install()`, `remove()`): the catalog is closed and lives on the server.

## Zero Trust

```php
$zt = $cipi->zeroTrust()->status()['data'];   // both sides: the Cloudflare tunnel and the mesh
$zt['enabled'];                               // the tunnel — says nothing of the mesh
$zt['mesh'];                                  // 'tailscale', 'netbird' or null
$zt['mesh_ip'];                               // the server's address on the network

$mesh = $cipi->zeroTrust()->mesh();           // details.mesh, or null while the server is on none
$mesh['lock']['ssh'];                         // port 22 closed to the world
$mesh['panel']['blocked']['lock_http'];       // null, or why the server would refuse it from here
```

The [mesh network](https://cipi.sh/docs/mesh-network) — Tailscale or NetBird — is managed too, with a token that has `zt-manage`. Synchronous; each call answers Zero Trust after the change (`data`) and what the CLI said (`message`):

```php
use Cipi\Sdk\Resources\ZeroTrust;

$cipi = new Cipi($url, $token, ['timeout' => 240]);   // a join installs the client and signs in

$cipi->zeroTrust()->joinMesh(ZeroTrust::TAILSCALE, $authKey, ['hostname' => 'web1', 'tags' => ['cipi']]);
$cipi->zeroTrust()->joinMesh(ZeroTrust::NETBIRD, $setupKey, ['control_url' => 'https://netbird.example.com']);
$cipi->zeroTrust()->lockMesh('ssh');          // 22 on the mesh only
$cipi->zeroTrust()->lockMesh('http');         // 80/443 on the mesh only
$cipi->zeroTrust()->unlockMesh('ssh');
$cipi->zeroTrust()->tailscaleSsh(true);
$cipi->zeroTrust()->leaveMesh();
```

Options of `joinMesh()`: `hostname`, `control_url`, `direct`, `accept_dns`, `accept_routes`, and for Tailscale `tags`, `ssh`, `reauth`. The key is sent once and is neither stored nor returned; without one, a client already connected on the server is adopted.

The server [refuses what would lock people out](https://cipi.sh/docs/mesh-network#panel-guards): a `ValidationException` whose message is the reason — nobody has signed in over the mesh yet, the node key can expire, your call reaches the API on the address the lock would close. Nothing is retried. The tunnel itself is changed with `sudo cipi zt` on the server.

## Cipi 6: security in front of an app

[Shield and the WAF](https://cipi.sh/docs/shield) and [the Security Scanner](https://cipi.sh/docs/security-scanner). Changes are jobs: `wait()` for them.

```php
// Shield: what stands in front of an app, inside Nginx. A part left out stays as it is.
$job = $cipi->shield()->apply('shop', [
    'rate' => [['path' => '/login', 'rate' => '10r/m', 'method' => 'POST']],
    'ip' => [['path' => '/admin', 'allow' => ['203.0.113.0/24']]],
    'block' => ['/xmlrpc.php', '/.env'],
    'bots' => ['lists' => ['ai', 'scanners']],
    'waf' => ['mode' => 'detect'],          // look first; 'block' once the events are clean
]);
$cipi->wait($job['job_id']);

$cipi->shield()->wafEvents('shop', 50, 'would-block');   // what the WAF would have stopped
$cipi->shield()->wafTest('shop', '/search?q=<script>');  // try a request without sending it from outside
$cipi->shield()->harden('shop');                         // the rules that fit the kind of app

// The Security Scanner: a scan is a job, its report is JSON.
$cipi->securityScanner()->enable('shop', profile: 'standard', schedule: 'weekly', at: '03:30', notify: 'issues');
$job = $cipi->securityScanner()->scan('shop', 'deep');
$cipi->wait($job, timeoutSeconds: 1800);
$report = $cipi->securityScanner()->latestReport('shop')['data'];

foreach ($cipi->securityScanner()->issues('shop', severity: 'high')['data']['issues'] as $issue) {
    // SHOP-12 keeps its code from scan to scan
}
$cipi->securityScanner()->markIssue('shop', 'SHOP-12', 'false-positive', 'a test fixture');
$html = $cipi->securityScanner()->reportPage('shop', $report['id'], 'html')['data']['output'];   // prints to PDF
```

Rules Nginx refuses change nothing: the configuration is tested before it is reloaded. The scanner reaches only the server's own apps; the `pentest` profile, which submits forms, runs only with `scan('shop', 'pentest', pentestConfirmed: true)`.

`$cipi->encryption()->status()` reads [encryption at rest](https://cipi.sh/docs/encryption) — and only reads: a disk's key is the server's shell.

## Cipi 6: a balancer, and a deploy without a gap

[Balancers](https://cipi.sh/docs/balancer): one name, several servers behind it.

```php
$job = $cipi->balancers()->create('shoplb', ['10.0.0.11', '10.0.0.12'], domain: 'shop.example.com', method: 'least-conn', health: '/up');
$cipi->wait($job['job_id']);
$cipi->wait($cipi->balancers()->ssl('shoplb', 'on')['job_id']);

// One backend at a time: out, deploy, back.
foreach (['10.0.0.11' => $web1, '10.0.0.12' => $web2] as $backend => $server) {     // $web1 = Cipi::connect(…) of that server
    $cipi->wait($cipi->balancers()->drain('shoplb', $backend)['job_id']);
    $server->wait($server->deploys()->start('shop'));
    $cipi->wait($cipi->balancers()->undrain('shoplb', $backend)['job_id']);
}

$cipi->balancers()->apply('shoplb', ['canary' => ['backend' => '10.0.0.12', 'percent' => 10]]);
$cipi->balancers()->maintenance('shoplb', true);
$cipi->balancers()->stats('shoplb');
```

A TCP balancer takes `tcp: true` and a `port` instead of a domain: `create('dblb', ['10.0.0.21:3306'], port: 3307, tcp: true, healthTcp: true, allow: ['10.0.0.0/8'])`. On each backend, `$server->realIp()->proxy(['10.0.0.5'])` gives it [the visitor's address](https://cipi.sh/docs/real-ip) back.

## Cipi 6: mail and storage for the apps

[Cipi Mailer](https://cipi.sh/docs/mailer) and [Cipi Storage](https://cipi.sh/docs/storage).

```php
// Cipi Mailer: an SMTP service of your own, for any number of domains.
$cipi->wait($cipi->mailer()->install('mail.example.com', 587)['job_id']);
$check = $cipi->mailer()->check()['data'];              // can this server deliver? port 25, reverse DNS, blocklists

$added = $cipi->mailer()->addDomain('shop.example.com', limit: 5000)['data'];
$added['records'];                                       // SPF, DKIM, DMARC: what to publish in the DNS
$added['user'];                                          // user, password, host, port — the password is shown this once

$cipi->mailer()->domain('shop.example.com')['data']['ready'];   // true once the records are there
$cipi->mailer()->test('hello@shop.example.com', 'you@example.net');
$cipi->mailer()->log(hours: 24)['data']['totals'];       // sent, deferred, bounced

// The provider blocks outbound port 25? Send through a relay — its password travels on standard input.
$cipi->mailer()->relay('smtp.provider.example', 'apikey', $relayPassword, 2525);

// Cipi Storage: S3 beside the apps. One bucket, several apps, each with a key of its own.
$cipi->wait($cipi->storage()->install()['job_id']);
$cipi->storage()->createBucket('media', '20G');
$cipi->storage()->link('media', 'shop');                 // AWS_* written in shop's .env
$cipi->storage()->link('media', 'backoffice', 'read');   // the same bucket, read only
$cipi->storage()->lifecycle('media', expireDays: 30, prefix: 'tmp/', abortDays: 7);
$cipi->storage()->cors('media', ['https://shop.example.com']);          // uploads straight from the browser
$cipi->wait($cipi->storage()->makePublic('media', 'media.example.com')['job_id']);   // read by anyone, as a site

// Something that is not an app of this server: a key, and what it may do.
$key = $cipi->storage()->createKey('reports-job')['data'];   // id, secret — the secret is shown this once
$cipi->storage()->allow('media', 'reports-job', 'write');
$cipi->wait($cipi->storage()->endpoint('s3.example.com')['job_id']);    // the S3 API on a domain, with HTTPS
```

A password or a key's secret is in the answer that made it, **once**: keep it then. Delivery to the recipients is always their port 25 — the port chosen here is the one clients sign in on.

## Cipi 6: what an app answers, and what it is doing

[The Optimizer](https://cipi.sh/docs/optimizer), [traffic](https://cipi.sh/docs/traffic) and [analytics](https://cipi.sh/docs/analytics), [point-in-time recovery](https://cipi.sh/docs/point-in-time-recovery), [slow queries](https://cipi.sh/docs/slow-queries), [WordPress](https://cipi.sh/docs/wordpress-updates), [Docker services](https://cipi.sh/docs/docker-services), [the SSH port](https://cipi.sh/docs/ssh-port).

```php
// The Optimizer: try rules on a page, then apply them. Every apply is a version.
$rules = $cipi->optimizer()->rules('shop')['data'];
$rules['rules'][] = ['id' => 'home-title', 'match' => '/', 'set' => ['title' => 'Shop — free delivery', 'meta.description' => 'Delivered in 24 hours.']];
$cipi->optimizer()->preview('shop', '/', $rules);        // before and after, nothing applied
$cipi->wait($cipi->optimizer()->apply('shop', $rules)['job_id']);
$cipi->optimizer()->rollback('shop');                    // back to the version before

$cipi->traffic()->app('shop', '24h');                    // from Nginx's log: nothing stored
$cipi->analytics()->enable('shop', retention: 12, anonymize: true);
$cipi->analytics()->get('shop', '30d');                  // visitors new and returning, countries, paths
$cipi->analytics()->get('shop', from: '2026-11-01', to: '2026-11-30');

// A database back to a moment — always into a new one.
$cipi->wait($cipi->pitr()->enable(7)['job_id']);
$job = $cipi->pitr()->recover('shop_db', ago: '15m');
$cipi->wait($job['job_id']);                             // its result: the new database's name and password
$cipi->slowQueries()->digest(app: 'shop', range: '24h');

$cipi->wait($cipi->wordpress()->update('blog', 'plugins')['job_id']);   // a snapshot first
$cipi->wordpress()->rollback('blog');
$cipi->docker()->add('mail', 'mailpit', app: 'shop');    // a preset, on 127.0.0.1 only
$plan = $cipi->docker()->stage('tools', file_get_contents('compose.yml'));
if ($plan['ok']) $cipi->docker()->addStaged('tools');   // checked by the server first; else $plan['errors']

// The SSH port, in two steps: the old one stays open until confirm().
$cipi->sshPort()->move(2222);
$cipi->sshPort()->confirm();                             // after signing in on 2222
$cipi->realIp()->cdn('bunny');                           // the visitor's address behind a CDN
$cipi->swap()->resize('4G');
$cipi->logForwarding()->status();                        // where the logs are copied; test() sends a line
```

| Accessor | Covers |
| --- | --- |
| `shield()`, `waf()` | Rules per app, the WAF's events and tests; the engine |
| `securityScanner()` | On and off, settings, scans, issues, reports, errors, the engines |
| `balancers()` | Create, change, drain, canary, certificate, stats |
| `optimizer()` | Rules, preview, versions, translations, images, the engine |
| `traffic()`, `analytics()` | The access log now; visits over time |
| `pitr()`, `slowQueries()` | A database back to a minute; the queries that cost the time |
| `wordpress()` | Status, updates with a snapshot, rollback, a login link |
| `docker()` | Presets, any image, Compose projects from Git or a checked compose file, private registries |
| `mailer()`, `storage()` | The SMTP service; S3 buckets, keys, links to apps |
| `encryption()`, `sshPort()`, `realIp()`, `swap()`, `logForwarding()` | The server itself |
| `cache()->params()`, `->warm()`, `->warmNow()` | [Tracking parameters of the app's own](https://cipi.sh/docs/page-cache#params), [warming](https://cipi.sh/docs/page-cache#warm) |

All of it needs Cipi 6.0.0 and cipi/api 1.63.0 on the server; an older one answers `503` and says so.

## Security

| Protection | Detail |
| --- | --- |
| Transport | HTTPS with verification; redirects never followed, so the token stays on your host |
| Token | Only in the `Authorization` header; whitespace or control characters rejected (no header injection); stripped from exceptions and `var_dump` |
| Retries | Reads may retry `429`/`503` with a short `Retry-After`; writes never |
| Limits | Responses over 16 MiB refused; 30 s timeout, 10 s connect |

```php
$cipi = Cipi::connect($url, $token, [
    'timeout' => 30, 'connect_timeout' => 10, 'max_retries' => 2,
    'max_response_bytes' => 16777216, 'allow_http' => false,
]);
```

One token per application, smallest ability set, kept in the environment, never committed. A missing ability is a 403, never a silent no-op.

## Errors

| Status | Exception |
| --- | --- |
| 401 | `AuthenticationException` |
| 403 | `AuthorizationException` (missing ability, or IP allowlist) |
| 404 | `NotFoundException` |
| 409 | `ConflictException` |
| 422 | `ValidationException` (`errors()` with Laravel's bag) |
| 429 | `RateLimitException` (`retryAfter`) |
| 5xx | `ServerException` |
| none | `TransportException`, `ConfigurationException`; from `wait()`: `JobFailedException`, `TimeoutException` |

```php
try {
    $cipi->wait($cipi->deploys()->start('shop'));
} catch (JobFailedException $e) {
    $job = $e->job;
} catch (AuthorizationException $e) {
    // token lacks deploy-manage
}
```

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
