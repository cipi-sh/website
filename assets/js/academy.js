/* Cipi Academy — the video tours (shell and web panel).
   Loaded on every page by site.js. It does four things:
   - the modal player: anything with data-academy-open="<id>" opens it (links fall back to the video's guide);
   - the inline players ([data-academy-player]): cover button, chapters that seek, the current chapter highlighted;
   - one video at a time: when one plays, every other Academy video on the page pauses;
   - resume: where you stopped is kept in localStorage, per video;
   - progress: a lesson (chapter) played to its end is ticked, per video; the /academy page shows bars,
     ticks, a "Completed" stamp and "Continue where you left off".
   Deep links: #watch-shell / #watch-gui open the modal on any page; #t=90 seeks the player of the page.
   The data between the academy:data markers is written by scripts/academy.py from _source/academy/videos.json. */
(function () {
    'use strict';
    if (window.cipiAcademy) return;

    var DATA = /*academy:data*/{"shell":{"number":"01","path":"Connect your first app","label":"Shell tour","course":"The core","title":"Cipi Academy: the shell tour","summary":"From a fresh Ubuntu server to a live Laravel app with HTTPS, then every other command: apps, deploys, cipi.yml, domains, databases, cache, backups, the firewall, Zero Trust, monitoring and updates.","seconds":651,"file":"/video/cipi-academy-shell.mp4?v=3141967a","poster":"/video/cipi-academy-shell.jpg?v=b71d8bd1","captions":"/video/cipi-academy-shell.vtt?v=b36f5570","captions_it":null,"guide":"/guides/cipi-academy-shell-tour","chapters":[[0,"Install on a fresh server"],[67,"Create an app"],[95,"First deploy"],[106,"HTTPS with Let's Encrypt"],[114,"cipi help"],[126,"Manage apps"],[140,"WordPress, Symfony, Node, Rust, Go"],[162,"Env, Artisan, commands, logs"],[177,"Queues, Horizon, Reverb, scheduler"],[190,"Octane on FrankenPHP"],[212,"Releases, rollback, audit"],[229,"Deploy key and webhook"],[247,"cipi.yml"],[267,"Server domain and previews"],[288,"Domains and certificates"],[308,"Redirects, proxies, Nginx"],[331,"Databases"],[349,"PHP and Node versions"],[370,"Page cache"],[395,"Backups"],[418,"Firewall and CrowdSec"],[441,"Zero Trust and mesh"],[462,"Monitor and metrics"],[489,"Notifications"],[510,"Move a server: cipi sync"],[535,"Packages"],[557,"Services, patches, compliance"],[580,"REST API and web panel"],[603,"Updates"],[627,"Wrap-up"]]},"gui":{"number":"02","path":"Connect your first app","label":"GUI tour","course":"The web panel","title":"Cipi Academy: the GUI tour","summary":"The optional web panel, screen by screen: the fleet, apps across servers, deploys and their audit, domains, environment, logs, metrics, cache, databases, backups, the firewall, Zero Trust, integrations and your team.","seconds":1793,"file":"/video/cipi-academy-gui.mp4?v=1aa99d47","poster":"/video/cipi-academy-gui.jpg?v=cd0939a6","captions":"/video/cipi-academy-gui.vtt?v=6933f06b","captions_it":null,"guide":"/guides/cipi-academy-gui-tour","chapters":[[0,"What the panel is"],[23,"Install and sign in"],[45,"Passkeys"],[71,"The fleet dashboard"],[91,"Apps on every server"],[186,"Create an app"],[266,"One app: overview"],[293,"Octane"],[322,"Deploys and the audit"],[351,"cipi.yml"],[369,"Webhook and pipeline"],[413,"Routing"],[439,"Domains and SSL"],[466,"Environment editor"],[494,"Artisan and commands"],[527,"Logs"],[560,"Node apps"],[573,"App metrics and uptime"],[610,"Page cache"],[674,"Object cache and Valkey"],[720,"Databases"],[761,"One server"],[818,"Server domain and previews"],[860,"Server metrics"],[901,"Monitor"],[924,"Notifications"],[994,"Backups"],[1024,"S3 destinations"],[1074,"SFTP destinations"],[1115,"Firewall"],[1161,"Real IP, HTTP/2 and HTTP/3"],[1211,"Zero Trust tunnel"],[1254,"Mesh: Tailscale and NetBird"],[1326,"Transfer apps"],[1380,"Updates"],[1401,"API allow-list and connections"],[1458,"Integrations"],[1525,"Cloudflare from the panel"],[1579,"Team and roles"],[1598,"Two-factor policy"],[1634,"Invites"],[1648,"Settings"],[1687,"Single sign-on"],[1728,"Passkeys on the account"],[1746,"On a phone"],[1763,"Wrap-up"]]},"yml":{"number":"03","path":"Connect your first app","label":"cipi.yml tour","course":"Server settings in Git","title":"Cipi Academy: the cipi.yml tour","summary":"cipi.yml in 75 seconds: generate it from the app you run, edit it, plan and apply in one transaction, auto-apply on deploy, and what an invalid or hostile file can never do.","seconds":75,"file":"/video/cipi-academy-yml.mp4?v=9e2c5406","poster":"/video/cipi-academy-yml.jpg?v=6e48b94d","captions":"/video/cipi-academy-yml.vtt?v=a2aea4bf","captions_it":null,"guide":"/guides/cipi-academy-cipi-yml-tour","chapters":[[0,"Generate cipi.yml from the app"],[15,"The same plan in the panel"],[25,"Edit the file"],[31,"Plan, then apply"],[42,"Auto-apply on every deploy"],[54,"An invalid file applies nothing"],[65,"What the file cannot do"]]},"access":{"number":"20","path":"Connect your first app","label":"API access policy","course":"A 403 from the panel","title":"Cipi Academy | A 403 from the panel","summary":"A deploy works, but adding a server key is refused. Which setting explains it? Keep the exact error code.","seconds":69,"file":"/video/cipi-academy-access.mp4?v=f2720eed","poster":"/video/cipi-academy-access.jpg?v=8228d905","captions":"/video/cipi-academy-access.vtt?v=8d91023a","captions_it":"/video/cipi-academy-access.it.vtt?v=35e222ca","guide":"/guides/cipi-academy-access-tour","chapters":[[0,"The case"],[14,"Two permissions"],[24,"Read the refusal"],[34,"Check the setting"],[44,"Check the app"],[54,"Record the cause"],[64,"What to check"]]},"panelrouting":{"number":"56","path":"Connect your first app","label":"Routing · GUI + CLI","course":"Follow a browser address","title":"Cipi Academy | Follow a browser address","summary":"The blog has moved. The statistics page still belongs under the shop domain. Both involve another service, but the browser behaves differently.","seconds":69,"file":"/video/cipi-academy-panelrouting.mp4?v=e602948b","poster":"/video/cipi-academy-panelrouting.jpg?v=5a114e28","captions":"/video/cipi-academy-panelrouting.vtt?v=393f1cec","captions_it":"/video/cipi-academy-panelrouting.it.vtt?v=44957598","guide":"/guides/cipi-academy-panelrouting-tour","chapters":[[0,"The case"],[14,"A narrow change"],[24,"A new address"],[34,"The same address"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"panelpreview":{"number":"55","path":"Test and ship a change","label":"Preview · GUI + CLI","course":"Two branches, two checkouts","title":"Cipi Academy | Two branches, two checkouts","summary":"Two people are testing checkout. One changed the cart. The other fixed tax. Let's make sure each person opens the right version.","seconds":69,"file":"/video/cipi-academy-panelpreview.mp4?v=f8824ce8","poster":"/video/cipi-academy-panelpreview.jpg?v=3d1358d7","captions":"/video/cipi-academy-panelpreview.vtt?v=9fb523d4","captions_it":"/video/cipi-academy-panelpreview.it.vtt?v=06716bb5","guide":"/guides/cipi-academy-panelpreview-tour","chapters":[[0,"The case"],[14,"Two checkouts"],[24,"What remains?"],[34,"Review data"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"preview":{"number":"14","path":"Test and ship a change","label":"Preview environments","course":"A safe checkout preview","title":"Cipi Academy | A safe checkout preview","summary":"A branch needs a test checkout. Which services will it actually call? Confirm the transaction in the sandbox.","seconds":69,"file":"/video/cipi-academy-preview.mp4?v=cc2cfacb","poster":"/video/cipi-academy-preview.jpg?v=01956cf8","captions":"/video/cipi-academy-preview.vtt?v=8a2521eb","captions_it":"/video/cipi-academy-preview.it.vtt?v=f31af182","guide":"/guides/cipi-academy-preview-tour","chapters":[[0,"The case"],[14,"Hold the first deploy"],[24,"Identify the preview"],[34,"Check integrations"],[44,"Try the checkout"],[54,"Verify both sides"],[64,"What to check"]]},"privacy":{"number":"15","path":"Test and ship a change","label":"Database anonymisation","course":"The column we missed","title":"Cipi Academy | The column we missed","summary":"A delivery table just gained an address field. Is the next test copy safe to share? Check the data inside the copy.","seconds":69,"file":"/video/cipi-academy-privacy.mp4?v=a7d33652","poster":"/video/cipi-academy-privacy.jpg?v=9ecc0615","captions":"/video/cipi-academy-privacy.vtt?v=94b556b4","captions_it":"/video/cipi-academy-privacy.it.vtt?v=febdcba1","guide":"/guides/cipi-academy-privacy-tour","chapters":[[0,"The case"],[14,"Compare the schema"],[24,"Look beyond names"],[34,"Review the rules"],[44,"Validate the rules"],[54,"Inspect a sample"],[64,"What to check"]]},"validate":{"number":"16","path":"Test and ship a change","label":"Cipi Agent","course":"Catch a bad config before a push","title":"Cipi Academy | Catch a bad config before a push","summary":"A broken settings file is about to reach staging. Can the build catch it first? Read the plan before applying changes.","seconds":69,"file":"/video/cipi-academy-validate.mp4?v=0d0d53eb","poster":"/video/cipi-academy-validate.jpg?v=db3aeabe","captions":"/video/cipi-academy-validate.vtt?v=c298c1cf","captions_it":"/video/cipi-academy-validate.it.vtt?v=630a815d","guide":"/guides/cipi-academy-validate-tour","chapters":[[0,"The case"],[14,"Check the rules"],[24,"Test a bad file"],[34,"Close the bracket"],[44,"Read the defaults"],[54,"Check staging"],[64,"What to check"]]},"paneldeploy":{"number":"54","path":"Test and ship a change","label":"Deploy · GUI + CLI","course":"Why is the new code missing?","title":"Cipi Academy | Why is the new code missing?","summary":"The team pushed a fix, but the shop still looks the same. Before starting another deploy, check what should have triggered this one.","seconds":69,"file":"/video/cipi-academy-paneldeploy.mp4?v=f44fcb1d","poster":"/video/cipi-academy-paneldeploy.jpg?v=1074590c","captions":"/video/cipi-academy-paneldeploy.vtt?v=3c66f46e","captions_it":"/video/cipi-academy-paneldeploy.it.vtt?v=d66cf1e0","guide":"/guides/cipi-academy-paneldeploy-tour","chapters":[[0,"The case"],[14,"The production shop"],[24,"What starts a deploy?"],[34,"How long did it take?"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"audit":{"number":"07","path":"Test and ship a change","label":"Deploy audit tour","course":"Which release went live?","title":"Cipi Academy | Trace a failed deploy","summary":"Follow a failed deploy from the last three runs to the audit ledger. Find the release that stayed live, the webhook that published it and the commit behind it.","seconds":91,"file":"/video/cipi-academy-audit.mp4?v=ace0c8e9","poster":"/video/cipi-academy-audit.jpg?v=fa8d3611","captions":"/video/cipi-academy-audit.vtt?v=d7928eba","captions_it":"/video/cipi-academy-audit.it.vtt?v=8a215c15","guide":"/guides/cipi-academy-audit-tour","chapters":[[0,"The case"],[14,"A failed deploy"],[26,"Attempt 43, release 42"],[38,"The starting release and exit code"],[50,"Three events in the ledger"],[62,"The webhook and the commit"],[74,"Where the title comes from"],[86,"What to check"]]},"sbom":{"number":"08","path":"Test and ship a change","label":"SBOM tour","course":"What shipped with the app?","title":"Cipi Academy | List the packages in a release","summary":"Read the software bill of materials of shop. Compare Monolog across two releases, include build tools and save the list as CycloneDX or SPDX.","seconds":91,"file":"/video/cipi-academy-sbom.mp4?v=3d8f7efe","poster":"/video/cipi-academy-sbom.jpg?v=8a199258","captions":"/video/cipi-academy-sbom.vtt?v=98fa4106","captions_it":"/video/cipi-academy-sbom.it.vtt?v=a097aded","guide":"/guides/cipi-academy-sbom-tour","chapters":[[0,"The case"],[14,"Monolog on the live site"],[26,"Where the list comes from"],[38,"Include the build tools"],[50,"Compare releases 41 and 42"],[62,"Write a CycloneDX file"],[74,"Write an SPDX file"],[86,"What to check"]]},"panelanalytics":{"number":"57","path":"Find a slow or failing page","label":"Analytics · GUI + CLI","course":"Read a week of traffic","title":"Cipi Academy | Read a week of traffic","summary":"A weekly report shows over a hundred and sixty thousand requests. Did that many people visit the shop? Let's check the figures.","seconds":69,"file":"/video/cipi-academy-panelanalytics.mp4?v=51c8ee8a","poster":"/video/cipi-academy-panelanalytics.jpg?v=1dee3b9a","captions":"/video/cipi-academy-panelanalytics.vtt?v=40857ec4","captions_it":"/video/cipi-academy-panelanalytics.it.vtt?v=3aa07dae","guide":"/guides/cipi-academy-panelanalytics-tour","chapters":[[0,"The case"],[14,"One week"],[24,"People and pages"],[34,"Automated traffic"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"analytics":{"number":"06","path":"Find a slow or failing page","label":"Analytics tour","course":"Count visits to one app","title":"Cipi Academy | Count visits from the access log","summary":"A link in an email and one on the home page both lead to the spring collection. Count the visits on your server, then stop counting and read the figures again.","seconds":91,"file":"/video/cipi-academy-analytics.mp4?v=dab0376c","poster":"/video/cipi-academy-analytics.jpg?v=c695c134","captions":"/video/cipi-academy-analytics.vtt?v=0657cdb2","captions_it":"/video/cipi-academy-analytics.it.vtt?v=78dcf6bb","guide":"/guides/cipi-academy-analytics-tour","chapters":[[0,"The case"],[14,"The spring collection"],[26,"A year of counts, no address list"],[38,"Start at zero"],[50,"Thirty requests, eighteen page views"],[62,"Two links to the same page"],[74,"Stop counting, keep the figures"],[86,"What to check"]]},"traffic":{"number":"04","path":"Find a slow or failing page","label":"Traffic tour","course":"Find a slow page","title":"Cipi Academy | Find a slow page with cipi traffic","summary":"Three requests failed. Find the app, the page and the time it took to answer. Then see how two downloads account for almost all the bytes.","seconds":91,"file":"/video/cipi-academy-traffic.mp4?v=d008fecd","poster":"/video/cipi-academy-traffic.jpg?v=797283b7","captions":"/video/cipi-academy-traffic.vtt?v=519d4ce0","captions_it":"/video/cipi-academy-traffic.it.vtt?v=268a5b73","guide":"/guides/cipi-academy-traffic-tour","chapters":[[0,"The case"],[14,"Three errors in the last hour"],[26,"The orders page and the old link"],[38,"Turn timing on"],[50,"Read the same report again"],[62,"Thirteen hits, ten with times"],[74,"Two downloads of the catalogue"],[86,"What to check"]]},"slowlog":{"number":"05","path":"Find a slow or failing page","label":"Slow query tour","course":"Which query comes first?","title":"Cipi Academy | Read the slow query log","summary":"One query took nine seconds. Another took two, ten times. Read the digest for shop, find the rows it examined and decide what to test in staging.","seconds":91,"file":"/video/cipi-academy-slowlog.mp4?v=f4afd06d","poster":"/video/cipi-academy-slowlog.jpg?v=7ead8e52","captions":"/video/cipi-academy-slowlog.vtt?v=194abf92","captions_it":"/video/cipi-academy-slowlog.it.vtt?v=cb2ea51b","guide":"/guides/cipi-academy-slowlog-tour","chapters":[[0,"The case"],[14,"Is the slow log on?"],[26,"One second for the server"],[38,"Eleven queries, two shapes"],[50,"Two seconds, ten times"],[62,"What the question marks mean"],[74,"Forty thousand rows for one order"],[86,"What to check"]]},"health":{"number":"09","path":"Find a slow or failing page","label":"Health checks","course":"When the first check fails","title":"Cipi Academy | When the first check fails","summary":"A new release is live. How long should you wait for a healthy response? Measure the warm-up before setting a delay.","seconds":69,"file":"/video/cipi-academy-health.mp4?v=c1cd5d32","poster":"/video/cipi-academy-health.jpg?v=d1fdcd0e","captions":"/video/cipi-academy-health.vtt?v=6e9bcea7","captions_it":"/video/cipi-academy-health.it.vtt?v=eae027d8","guide":"/guides/cipi-academy-health-tour","chapters":[[0,"The case"],[14,"A single request"],[24,"A new release"],[34,"A second attempt"],[44,"A longer warm-up"],[54,"Before rollback"],[64,"What to check"]]},"panelcache":{"number":"58","path":"Speed up a storefront","label":"Cache · GUI + CLI","course":"A fast blog and a private cart","title":"Cipi Academy | A fast blog and a private cart","summary":"A public blog post and a private shopping cart need different treatment. Let's read the two cache cards in a WordPress app.","seconds":69,"file":"/video/cipi-academy-panelcache.mp4?v=cf1d6f35","poster":"/video/cipi-academy-panelcache.jpg?v=7372a7a4","captions":"/video/cipi-academy-panelcache.vtt?v=9686f958","captions_it":"/video/cipi-academy-panelcache.it.vtt?v=17819cae","guide":"/guides/cipi-academy-panelcache-tour","chapters":[[0,"The case"],[14,"A public article"],[24,"The cost in RAM"],[34,"A private checkout"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"cache":{"number":"17","path":"Speed up a storefront","label":"Page cache","course":"Why this page skips the cache","title":"Cipi Academy | Why this page skips the cache","summary":"A product page is fast until someone filters by colour. What changed? Check the headers and compare the products.","seconds":69,"file":"/video/cipi-academy-cache.mp4?v=aacd415c","poster":"/video/cipi-academy-cache.jpg?v=6ff196f5","captions":"/video/cipi-academy-cache.vtt?v=7d613cc0","captions_it":"/video/cipi-academy-cache.it.vtt?v=d077ec32","guide":"/guides/cipi-academy-cache-tour","chapters":[[0,"The case"],[14,"Read the headers"],[24,"Repeat the request"],[34,"Filter by colour"],[44,"Find the reason"],[54,"Compare the pages"],[64,"What to check"]]},"wordpress":{"number":"18","path":"Speed up a storefront","label":"WordPress","course":"One plugin, one snapshot","title":"Cipi Academy | One plugin, one snapshot","summary":"A WooCommerce update is available. Where should the change be made? Test an order after the update.","seconds":69,"file":"/video/cipi-academy-wordpress.mp4?v=3c028771","poster":"/video/cipi-academy-wordpress.jpg?v=055ebd22","captions":"/video/cipi-academy-wordpress.vtt?v=2f8a2550","captions_it":"/video/cipi-academy-wordpress.it.vtt?v=b60a3bfc","guide":"/guides/cipi-academy-wordpress-tour","chapters":[[0,"The case"],[14,"Read the source"],[24,"Choose one plugin"],[34,"Watch the snapshot"],[44,"Run a test order"],[54,"Check later writes"],[64,"What to check"]]},"uploads":{"number":"13","path":"Protect and recover data","label":"Shared directories","course":"One upload, two releases","title":"Cipi Academy | One upload, two releases","summary":"The product photo arrived after the last deploy. It has never been in Git. Back up the shared folder too.","seconds":69,"file":"/video/cipi-academy-uploads.mp4?v=2fd10c94","poster":"/video/cipi-academy-uploads.jpg?v=bddc6906","captions":"/video/cipi-academy-uploads.vtt?v=d05bb9f6","captions_it":"/video/cipi-academy-uploads.it.vtt?v=e6678e01","guide":"/guides/cipi-academy-uploads-tour","chapters":[[0,"The case"],[14,"Locate the upload"],[24,"Read the list"],[34,"Add the folder"],[44,"Copy on first deploy"],[54,"Check a second deploy"],[64,"What to check"]]},"panelstorage":{"number":"61","path":"Protect and recover data","label":"Storage · GUI + CLI","course":"Where did the export go?","title":"Cipi Academy | Where did the export go?","summary":"Yesterday's export opens. Last month's file is gone. Before assuming the upload failed, check how long this bucket keeps its objects.","seconds":69,"file":"/video/cipi-academy-panelstorage.mp4?v=59865780","poster":"/video/cipi-academy-panelstorage.jpg?v=a963799b","captions":"/video/cipi-academy-panelstorage.vtt?v=9c68c920","captions_it":"/video/cipi-academy-panelstorage.it.vtt?v=8f1f851a","guide":"/guides/cipi-academy-panelstorage-tour","chapters":[[0,"The case"],[14,"Two buckets"],[24,"One rule"],[34,"Two apps"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"storage":{"number":"21","path":"Protect and recover data","label":"Cipi Storage","course":"One bucket, two apps","title":"Cipi Academy | One bucket, two apps","summary":"The shop uploads photos. The back office only needs to read them. Keep a separate key for each app.","seconds":69,"file":"/video/cipi-academy-storage.mp4?v=9f8fe5b4","poster":"/video/cipi-academy-storage.jpg?v=9c31af70","captions":"/video/cipi-academy-storage.vtt?v=03de86c8","captions_it":"/video/cipi-academy-storage.it.vtt?v=e26d0251","guide":"/guides/cipi-academy-storage-tour","chapters":[[0,"The case"],[14,"Check the bucket"],[24,"Give the shop access"],[34,"Add a reader"],[44,"Open the same photo"],[54,"Check both links"],[64,"What to check"]]},"backup":{"number":"12","path":"Protect and recover data","label":"Backup verification","course":"Can we get one file back?","title":"Cipi Academy | Can we get one file back?","summary":"The nightly job finished. A customer needs the original invoice from yesterday. Verify the file by opening it.","seconds":69,"file":"/video/cipi-academy-backup.mp4?v=d93987bc","poster":"/video/cipi-academy-backup.jpg?v=441f6e27","captions":"/video/cipi-academy-backup.vtt?v=ac330663","captions_it":"/video/cipi-academy-backup.it.vtt?v=197cd292","guide":"/guides/cipi-academy-backup-tour","chapters":[[0,"The case"],[14,"Check exclusions"],[24,"Pick the run"],[34,"Test the latest"],[44,"Fetch privately"],[54,"Open the file"],[64,"What to check"]]},"snapshot":{"number":"10","path":"Protect and recover data","label":"Database snapshots","course":"Before the migration","title":"Cipi Academy | Before the migration","summary":"A release changes the orders table. Should it proceed if the backup fails? Require the copy when it matters.","seconds":69,"file":"/video/cipi-academy-snapshot.mp4?v=8579acc3","poster":"/video/cipi-academy-snapshot.jpg?v=6a752816","captions":"/video/cipi-academy-snapshot.vtt?v=96a7f284","captions_it":"/video/cipi-academy-snapshot.it.vtt?v=4153af2a","guide":"/guides/cipi-academy-snapshot-tour","chapters":[[0,"The case"],[14,"Take the snapshot"],[24,"A failed dump"],[34,"Stop on failure"],[44,"Check the release"],[54,"Test the copy"],[64,"What to check"]]},"pitr":{"number":"11","path":"Protect and recover data","label":"Point-in-time recovery","course":"One minute before the import","title":"Cipi Academy | One minute before the import","summary":"An import changed every price at 11:42. Can you see the old prices without stopping orders? Recover beside the live database.","seconds":69,"file":"/video/cipi-academy-pitr.mp4?v=c98980e2","poster":"/video/cipi-academy-pitr.jpg?v=8b6b8a29","captions":"/video/cipi-academy-pitr.vtt?v=cd2b3d32","captions_it":"/video/cipi-academy-pitr.it.vtt?v=7d75eb3f","guide":"/guides/cipi-academy-pitr-tour","chapters":[[0,"The case"],[14,"The recovery window"],[24,"Choose the base"],[34,"Create a copy"],[44,"Compare one item"],[54,"Plan a correction"],[64,"What to check"]]},"paneldocker":{"number":"59","path":"Keep services running","label":"Docker · GUI + CLI","course":"Find the PDF service","title":"Cipi Academy | Find the PDF service","summary":"The shop accepted an order, but the invoice never arrived. Let's check the document converter before changing any mail settings.","seconds":69,"file":"/video/cipi-academy-paneldocker.mp4?v=7a483bc5","poster":"/video/cipi-academy-paneldocker.jpg?v=74dbeb3d","captions":"/video/cipi-academy-paneldocker.vtt?v=7b6224f3","captions_it":"/video/cipi-academy-paneldocker.it.vtt?v=58e810b8","guide":"/guides/cipi-academy-paneldocker-tour","chapters":[[0,"The case"],[14,"Five services"],[24,"One converter"],[34,"Read the mapping"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"lambda":{"number":"23","path":"Keep services running","label":"Laravel on AWS","course":"Can the invoice run on Lambda?","title":"Cipi Academy | Can the invoice run on Lambda?","summary":"Invoices arrive in bursts. Which requests could move off the web server? Compare the invoice and an ordinary page.","seconds":69,"file":"/video/cipi-academy-lambda.mp4?v=2aefcc3a","poster":"/video/cipi-academy-lambda.jpg?v=f05db070","captions":"/video/cipi-academy-lambda.vtt?v=5bb096ab","captions_it":"/video/cipi-academy-lambda.it.vtt?v=0db1ae6c","guide":"/guides/cipi-academy-lambda-tour","chapters":[[0,"The case"],[14,"One prefix"],[24,"Check shared state"],[34,"Measure the answer"],[44,"Read the configuration"],[54,"Compare two routes"],[64,"What to check"]]},"disk":{"number":"19","path":"Keep services running","label":"Disk usage","course":"Who filled the disk?","title":"Cipi Academy | Who filled the disk?","summary":"The disk is almost full. The largest app uses just three gigabytes. An alert gives you time to act.","seconds":69,"file":"/video/cipi-academy-disk.mp4?v=d68894a1","poster":"/video/cipi-academy-disk.jpg?v=2f714363","captions":"/video/cipi-academy-disk.vtt?v=216072b2","captions_it":"/video/cipi-academy-disk.it.vtt?v=31a1ca7c","guide":"/guides/cipi-academy-disk-tour","chapters":[[0,"The case"],[14,"Read the totals"],[24,"Look outside apps"],[34,"List databases"],[44,"Set a soft limit"],[54,"Read the limit"],[64,"What to check"]]},"panelbalancers":{"number":"60","path":"Keep services running","label":"Balancers · GUI + CLI","course":"One backend is down","title":"Cipi Academy | One backend is down","summary":"A dashboard says one backend is down. Before declaring an outage, find the affected pool and work out how much capacity remains.","seconds":69,"file":"/video/cipi-academy-panelbalancers.mp4?v=2ca5c948","poster":"/video/cipi-academy-panelbalancers.jpg?v=e673043d","captions":"/video/cipi-academy-panelbalancers.vtt?v=8d00ca53","captions_it":"/video/cipi-academy-panelbalancers.it.vtt?v=9aa60262","guide":"/guides/cipi-academy-panelbalancers-tour","chapters":[[0,"The case"],[14,"Which pool?"],[24,"A fleet total"],[34,"Look one row lower"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"drain":{"number":"22","path":"Keep services running","label":"Load balancing","course":"Take one backend out for a deploy","title":"Cipi Academy | Take one backend out for a deploy","summary":"Two servers answer for the shop. One needs a new release. Check both backends after the deploy.","seconds":69,"file":"/video/cipi-academy-drain.mp4?v=e4a9adfb","poster":"/video/cipi-academy-drain.jpg?v=e5516c3f","captions":"/video/cipi-academy-drain.vtt?v=fdccc5ef","captions_it":"/video/cipi-academy-drain.it.vtt?v=40aeb8c2","guide":"/guides/cipi-academy-drain-tour","chapters":[[0,"The case"],[14,"Check both servers"],[24,"Stop new requests"],[34,"Watch the counters"],[44,"Deploy on the first"],[54,"Restore traffic"],[64,"What to check"]]},"marketplace":{"number":"74","path":"Install a ready-made application","label":"Marketplace · GUI + CLI","course":"An application, ready to use","title":"Cipi Academy | An application, ready to use","summary":"A customer asks for time tracking. Kimai is in the marketplace. Let's read what it adds to the server, then install it.","seconds":69,"file":"/video/cipi-academy-marketplace.mp4?v=006846c9","poster":"/video/cipi-academy-marketplace.jpg?v=2405406f","captions":"/video/cipi-academy-marketplace.vtt?v=9651de5e","captions_it":"/video/cipi-academy-marketplace.it.vtt?v=9c8b918c","guide":"/guides/cipi-academy-marketplace-tour","chapters":[[0,"The case"],[14,"Before you install"],[24,"After the job"],[34,"In the months after"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"elsewhere":{"number":"75","path":"Install a ready-made application","label":"Databases · GUI + CLI","course":"A server without a database","title":"Cipi Academy | A server without a database","summary":"This server was installed without a database server. The next Laravel app still needs a place for its data. There are two.","seconds":69,"file":"/video/cipi-academy-elsewhere.mp4?v=90e1a384","poster":"/video/cipi-academy-elsewhere.jpg?v=fd2b45e6","captions":"/video/cipi-academy-elsewhere.vtt?v=17a1eb78","captions_it":"/video/cipi-academy-elsewhere.it.vtt?v=6c393eb5","guide":"/guides/cipi-academy-elsewhere-tour","chapters":[[0,"The case"],[14,"The server"],[24,"The address"],[34,"The test"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"redis":{"number":"76","path":"Install a ready-made application","label":"Queues · CLI","course":"The jobs and the cache on Redis","title":"Cipi Academy | The jobs and the cache on Redis","summary":"The shop app keeps its jobs and its cache in the database. It has a Valkey of its own, ready. Let's move both.","seconds":69,"file":"/video/cipi-academy-redis.mp4?v=57263f3e","poster":"/video/cipi-academy-redis.jpg?v=51bfef26","captions":"/video/cipi-academy-redis.vtt?v=da4bf8eb","captions_it":"/video/cipi-academy-redis.it.vtt?v=b383df3b","guide":"/guides/cipi-academy-redis-tour","chapters":[[0,"The case"],[14,"The queues"],[24,"The proof"],[34,"The cache"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]},"brevo":{"number":"77","path":"Install a ready-made application","label":"Email · GUI + CLI","course":"The invoice that never arrived","title":"Cipi Academy | The invoice that never arrived","summary":"A customer has no invoice in the inbox. The shop sends its email through Brevo. Let's follow that message.","seconds":69,"file":"/video/cipi-academy-brevo.mp4?v=c385b373","poster":"/video/cipi-academy-brevo.jpg?v=7a092c60","captions":"/video/cipi-academy-brevo.vtt?v=d7d3736d","captions_it":"/video/cipi-academy-brevo.it.vtt?v=c687c590","guide":"/guides/cipi-academy-brevo-tour","chapters":[[0,"The case"],[14,"The domain"],[24,"The DNS"],[34,"The message"],[44,"Check from the CLI"],[54,"Make the call"],[64,"What to remember"]]}}/*/academy:data*/;
    var LOGO = /*academy:logo*/"<span class=\"ac-logo\"><svg class=\"ac-mark\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect x=\"2\" y=\"2\" width=\"28\" height=\"28\" fill=\"currentColor\"/><rect class=\"ac-mark-signal\" x=\"34\" y=\"2\" width=\"28\" height=\"28\"/><rect x=\"2\" y=\"34\" width=\"28\" height=\"28\" fill=\"currentColor\"/><rect x=\"34\" y=\"34\" width=\"28\" height=\"28\" fill=\"currentColor\"/><path d=\"M42 8.5v15L55 16z\" fill=\"#14201A\"/></svg><b aria-hidden=\"true\">cipi</b><svg class=\"ac-tag\" viewBox=\"0 0 166 32\" aria-hidden=\"true\"><rect width=\"166\" height=\"32\"/><g fill=\"none\" stroke-width=\"3.3\" stroke-linecap=\"square\"><path transform=\"translate(8 4)\" d=\"M2 22V6L6 2H10L14 6V22M2 13H14\"/><path transform=\"translate(29 4)\" d=\"M14 2H6L2 6V18L6 22H14\"/><path transform=\"translate(50 4)\" d=\"M2 22V6L6 2H10L14 6V22M2 13H14\"/><path transform=\"translate(71 4)\" d=\"M2 2H10L14 6V18L10 22H2Z\"/><path transform=\"translate(92 4)\" d=\"M14 2H2V22H14M2 12H11\"/><path transform=\"translate(113 4)\" d=\"M2 22V2L8 9L14 2V22\"/><path transform=\"translate(134 4)\" d=\"M2 2V9L6 13H10L14 9V2M8 13V22\"/></g></svg><span class=\"visually-hidden\">Cipi Academy</span></span>"/*/academy:logo*/;
    var KEY = 'cipi-academy:';
    var ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';

    function clock(s) {
        s = Math.max(0, Math.floor(s));
        var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
        return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x;
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function saved(id) { try { return parseFloat(localStorage.getItem(KEY + id)) || 0; } catch (e) { return 0; } }
    function save(id, t) { try { t > 0 ? localStorage.setItem(KEY + id, String(Math.floor(t))) : localStorage.removeItem(KEY + id); } catch (e) {} }

    // ---------------------------------------------------------------- progress: lessons (chapters) played to their end

    var DONE = 'cipi-academy-done:', LAST = 'cipi-academy-last';
    function doneOf(id) {
        try { var d = JSON.parse(localStorage.getItem(DONE + id)); return Array.isArray(d) ? d : []; } catch (e) { return []; }
    }
    function markDone(id, k) {
        var d = doneOf(id);
        if (d.indexOf(k) >= 0) return;
        d.push(k);
        try { localStorage.setItem(DONE + id, JSON.stringify(d)); } catch (e) {}
        paint(id);
    }
    // A lesson counts once playback runs across its end without a jump (a seek past it does not count).
    function follow(video, id) {
        var t = video.currentTime, p = video._acPrev;
        video._acPrev = t;
        var d = DATA[id];
        if (p == null || video.seeking || !d) return;
        var dt = t - p;
        if (dt <= 0 || dt > 2) return;
        for (var k = 0; k < d.chapters.length - 1; k++) {
            var end = d.chapters[k + 1][0];
            if (p < end && t >= end) markDone(id, k);
        }
    }
    function track(video, getId) {
        video.addEventListener('seeking', function () { video._acPrev = null; });
        video.addEventListener('timeupdate', function () { var id = getId(); if (id) follow(video, id); });
        video.addEventListener('ended', function () {
            var id = getId();
            if (id && DATA[id]) markDone(id, DATA[id].chapters.length - 1);
        });
        video.addEventListener('play', function () {
            var id = getId();
            if (id) { try { localStorage.setItem(LAST, id); } catch (e) {} }
        });
    }
    // Show the progress of a course wherever it appears: bars, counts, ticks, the "Completed" stamp.
    function paint(id) {
        var d = DATA[id];
        if (!d) return;
        var n = d.chapters.length;
        var set = {};
        doneOf(id).forEach(function (k) { if (k >= 0 && k < n) set[k] = true; });
        var count = Object.keys(set).length, pct = Math.round(count / n * 100);
        document.querySelectorAll('[data-academy-progress="' + id + '"]').forEach(function (el) {
            el.style.setProperty('--p', pct + '%');
            el.classList.toggle('is-started', count > 0);
            var a = el.querySelector('.acp-done'), b = el.querySelector('.acp-pct');
            if (a) a.textContent = count;
            if (b) b.textContent = pct + '%';
        });
        var lists = Array.prototype.slice.call(document.querySelectorAll('[data-academy-player="' + id + '"] .ac-chapters'));
        if (mList && mCurrent === id) lists.push(mList);
        lists.forEach(function (list) {
            list.querySelectorAll('[data-academy-seek]').forEach(function (a, k) {
                a.classList.toggle('is-done', !!set[k]);
                var st = a.querySelector('.acp-st');
                if (st) st.setAttribute('title', set[k] ? 'Watched' : '');
            });
        });
        document.querySelectorAll('[data-academy-player="' + id + '"]').forEach(function (f) {
            f.classList.toggle('is-complete', count === n);
        });
    }
    // "Continue where you left off" on the Academy page.
    function fillContinue() {
        var el = document.querySelector('[data-academy-continue]');
        if (!el) return;
        var id = null;
        try { id = localStorage.getItem(LAST); } catch (e) {}
        var d = id && DATA[id], r = d ? saved(id) : 0;
        if (!d || r <= 15 || r >= d.seconds - 20) { el.hidden = true; return; }
        el.innerHTML = '<a href="#' + id + '" data-academy-open="' + id + '">' + ICON_PLAY +
            '<span>Continue course ' + d.number + ': <b>' + esc(d.course) + '</b> at ' + clock(r) + '</span></a>';
        el.hidden = false;
    }

    // ---------------------------------------------------------------- shared behaviour of every Academy <video>

    function videos() { return document.querySelectorAll('video[data-academy-video]'); }

    // One at a time: 'play' does not bubble, so listen in the capture phase.
    document.addEventListener('play', function (e) {
        var v = e.target;
        if (!v.matches || !v.matches('video[data-academy-video]')) return;
        videos().forEach(function (o) { if (o !== v && !o.paused) o.pause(); });
    }, true);

    // Wire a <video> once: resume, progress saved, chapter highlight.
    function wire(video, list, onStart) {
        if (video._ac) return video._ac;
        var id = video.getAttribute('data-academy-video');
        var d = DATA[id] || { chapters: [] };
        var state = { pending: null, last: 0 };
        video._ac = state;

        function apply() {
            var t = state.pending;
            state.pending = null;
            if (t == null) {
                var r = saved(id);
                t = r > 15 && r < (video.duration || d.seconds) - 20 ? r : null;
            }
            if (t != null) try { video.currentTime = t; } catch (e) {}
        }
        video.addEventListener('loadedmetadata', apply);
        video.addEventListener('play', function () { if (onStart) onStart(); });
        video.addEventListener('timeupdate', function () {
            var t = video.currentTime;
            if (Math.abs(t - state.last) >= 5) { state.last = t; save(id, t); }
            highlight(list, d.chapters, t);
        });
        video.addEventListener('pause', function () { if (!video.ended) save(id, video.currentTime); });
        video.addEventListener('ended', function () { save(id, 0); });
        track(video, function () { return id; });

        state.seek = function (t, play) {
            if (video.readyState >= 1) { try { video.currentTime = t; } catch (e) {} }
            else {
                // not loaded yet (preload="none"): play() loads it; otherwise ask for the metadata now
                state.pending = t;
                if (!play) { video.preload = 'metadata'; video.load(); }
            }
            highlight(list, d.chapters, t);
            if (play) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
        };
        return state;
    }

    function highlight(list, chapters, t) {
        if (!list || !chapters.length) return;
        var i = 0;
        for (var k = 0; k < chapters.length; k++) if (chapters[k][0] <= t + 0.5) i = k;
        if (list._acCur === i) return;
        list._acCur = i;
        var items = list.querySelectorAll('[data-academy-seek]');
        items.forEach(function (a, k) { k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
        var el = items[i];
        if (!el) return;
        // keep the current chapter in view inside the list, without scrolling the page
        var top = el.offsetTop - list.offsetTop, box = list.clientHeight;
        if (top < list.scrollTop || top + el.offsetHeight > list.scrollTop + box) {
            list.scrollTo({ top: Math.max(0, top - box / 3), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
    }

    // ---------------------------------------------------------------- inline players

    function initPlayer(fig) {
        var video = fig.querySelector('video[data-academy-video]');
        if (!video || fig._ac) return;
        fig._ac = true;
        var id = video.getAttribute('data-academy-video');
        var list = fig.querySelector('.ac-chapters');
        var cover = fig.querySelector('[data-academy-play]');
        // the cover stands in for the native controls until the video starts (without JS, the controls stay)
        function started() {
            if (fig.classList.contains('is-started')) return;
            fig.classList.add('is-started');
            video.controls = true;
        }
        var state = wire(video, list, started);
        video.controls = false;
        fig.classList.add('is-ready');

        var r = saved(id), resume = fig.querySelector('.ac-cover-resume');
        if (resume && r > 15 && r < (DATA[id] ? DATA[id].seconds : 1e9) - 20) {
            resume.textContent = 'Resume at ' + clock(r);
            resume.hidden = false;
        }
        if (cover) cover.addEventListener('click', function () {
            started();
            var p = video.play(); if (p && p.catch) p.catch(function () {});
            video.focus({ preventScroll: true });
        });
        if (list) list.addEventListener('click', function (e) {
            var a = e.target.closest('[data-academy-seek]');
            if (!a) return;
            e.preventDefault();
            started();
            state.seek(parseFloat(a.getAttribute('data-academy-seek')), true);
        });
    }

    // ---------------------------------------------------------------- modal

    var modal, mVideo, mList, mTitle, mSummary, mGuide, mPicker, mCurrent, lastFocus;

    function buildModal() {
        modal = document.createElement('dialog');
        modal.className = 'ac-modal';
        modal.setAttribute('aria-labelledby', 'acModalTitle');
        var groups = {};
        Object.keys(DATA).forEach(function (id) {
            var d = DATA[id];
            if (!groups[d.path]) groups[d.path] = [];
            groups[d.path].push('<option value="' + id + '">' + esc(d.course) + ' · ' + clock(d.seconds) + '</option>');
        });
        var options = Object.keys(groups).map(function (path) {
            return '<optgroup label="' + esc(path) + '">' + groups[path].join('') + '</optgroup>';
        }).join('');
        modal.innerHTML =
            '<div class="ac-modal-box">' +
            '<header class="ac-modal-h">' + LOGO +
            '<select class="ac-picker" aria-label="Choose a course">' + options + '</select>' +
            '<button type="button" class="ac-close" aria-label="Close the video">' + ICON_CLOSE + '</button></header>' +
            '<div class="ac-modal-body">' +
            '<div class="ac-screen"><video class="ac-video" data-academy-video="" controls playsinline preload="metadata" width="1280" height="720"></video></div>' +
            '<aside class="ac-side"><h2 id="acModalTitle"></h2><p class="ac-modal-sum"></p>' +
            '<div class="ac-side-h"><span>Chapters</span></div><ol class="ac-chapters"></ol>' +
            '<a class="ac-modal-guide" href="#">Read the guide: notes and links for every chapter</a></aside>' +
            '</div></div>';
        document.body.appendChild(modal);
        mVideo = modal.querySelector('video');
        mList = modal.querySelector('.ac-chapters');
        mTitle = modal.querySelector('#acModalTitle');
        mSummary = modal.querySelector('.ac-modal-sum');
        mGuide = modal.querySelector('.ac-modal-guide');
        mPicker = modal.querySelector('.ac-picker');

        modal.querySelector('.ac-close').addEventListener('click', close);
        modal.addEventListener('close', onClosed);
        modal.addEventListener('click', function (e) { if (e.target === modal) close(); }); // the backdrop
        mPicker.addEventListener('change', function () { load(mPicker.value, null, true); });
        mList.addEventListener('click', function (e) {
            var a = e.target.closest('[data-academy-seek]');
            if (!a) return;
            e.preventDefault();
            mVideo._ac.seek(parseFloat(a.getAttribute('data-academy-seek')), true);
        });
        // progress, resume and chapter highlight follow whichever video is loaded
        mVideo.addEventListener('timeupdate', function () {
            if (!mCurrent) return;
            var t = mVideo.currentTime;
            if (Math.abs(t - (mVideo._acLast || 0)) >= 5) { mVideo._acLast = t; save(mCurrent, t); }
            highlight(mList, DATA[mCurrent].chapters, t);
        });
        mVideo.addEventListener('pause', function () { if (mCurrent && !mVideo.ended) save(mCurrent, mVideo.currentTime); });
        mVideo.addEventListener('ended', function () { if (mCurrent) save(mCurrent, 0); });
        track(mVideo, function () { return mCurrent; });
        mVideo.addEventListener('loadedmetadata', function () {
            var t = mVideo._acPending;
            mVideo._acPending = null;
            if (t == null) { var r = saved(mCurrent); t = r > 15 && r < mVideo.duration - 20 ? r : null; }
            if (t != null) try { mVideo.currentTime = t; } catch (e) {}
        });
        mVideo._ac = {
            seek: function (t, play) {
                if (mVideo.readyState >= 1) { try { mVideo.currentTime = t; } catch (e) {} } else mVideo._acPending = t;
                highlight(mList, DATA[mCurrent].chapters, t);
                if (play) { var p = mVideo.play(); if (p && p.catch) p.catch(function () {}); }
            }
        };
    }

    function load(id, t, play) {
        var d = DATA[id];
        if (!d) return;
        if (mCurrent && mCurrent !== id && !mVideo.paused) mVideo.pause();
        if (mCurrent !== id) {
            mCurrent = id;
            mVideo.setAttribute('data-academy-video', id);
            mVideo.setAttribute('poster', d.poster);
            mVideo.setAttribute('aria-label', d.title);
            mVideo.innerHTML = '<source src="' + d.file + '" type="video/mp4">' +
                '<track kind="captions" src="' + d.captions + '" srclang="en" label="English">' +
                (d.captions_it ? '<track kind="captions" src="' + d.captions_it + '" srclang="it" label="Italiano">' : '');
            mVideo._acPending = t;
            mVideo._acLast = 0;
            mVideo._acPrev = null;
            mVideo.load();
            mTitle.textContent = d.title;
            mSummary.textContent = d.summary;
            mGuide.href = d.guide;
            mList._acCur = null;
            mList.innerHTML = d.chapters.map(function (c) {
                return '<li><a href="' + d.guide + '#t=' + c[0] + '" data-academy-seek="' + c[0] + '"><time>' + clock(c[0]) +
                    '</time><span>' + esc(c[1]) + '</span></a></li>';
            }).join('');
            mList.scrollTop = 0;
            paint(id);
            highlight(mList, d.chapters, t || saved(id));
            mPicker.value = id;
        } else if (t != null) {
            mVideo._ac.seek(t, false);
        }
        if (play) { var p = mVideo.play(); if (p && p.catch) p.catch(function () {}); }
    }

    function open(id, t) {
        if (!DATA[id]) return false;
        if (!modal) buildModal();
        lastFocus = document.activeElement;
        videos().forEach(function (v) { if (v !== mVideo && !v.paused) v.pause(); });
        // play() inside the click that opened the modal, so browsers allow sound
        load(id, t, true);
        if (!modal.open) {
            if (modal.showModal) modal.showModal(); else modal.setAttribute('open', '');
            document.documentElement.classList.add('ac-lock');
        }
        modal.querySelector('.ac-close').focus({ preventScroll: true });
        return true;
    }

    function close() {
        if (!modal) return;
        if (modal.close && modal.open) modal.close(); else { modal.removeAttribute('open'); onClosed(); }
    }

    function onClosed() {
        if (!mVideo.paused) mVideo.pause();
        document.documentElement.classList.remove('ac-lock');
        fillContinue();
        if (/^#watch-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    // ---------------------------------------------------------------- triggers and deep links

    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest('[data-academy-open]');
        if (!a) return;
        var t = a.getAttribute('data-academy-t');
        if (open(a.getAttribute('data-academy-open'), t ? parseFloat(t) : null)) e.preventDefault();
    });

    // Seek the player of the page (guides have one): #t=90 in the address, or a timestamp link in the text
    function seekPage(t, play) {
        var fig = document.querySelector('[data-academy-player]');
        var v = fig && fig.querySelector('video[data-academy-video]');
        if (!v || !v._ac) return false;
        fig.classList.add('is-started');
        v.controls = true;
        v._ac.seek(t, play);
        fig.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        return true;
    }

    // play: true when the hash changed after a click, false when the page opened with it
    function fromHash(play) {
        var h = location.hash;
        var w = /^#watch-(\w+)(?:-(\d+))?$/.exec(h);
        if (w) { open(w[1], w[2] ? parseInt(w[2], 10) : null); return; }
        var m = /^#t=(\d+)$/.exec(h);
        if (m) seekPage(parseInt(m[1], 10), play);
    }

    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest('a[href^="#t="]');
        if (!a) return;
        var t = parseInt(a.getAttribute('href').slice(3), 10);
        if (!isNaN(t) && seekPage(t, true)) {
            e.preventDefault();
            history.replaceState(null, '', '#t=' + t);
        }
    });

    // Keep the entire library readable without JS. With JS, show one syllabus at a time.
    function learningPaths() {
        var index = document.querySelector('.acp-paths');
        if (!index) return;
        var courses = document.querySelectorAll('.acp-course');
        var exercises = index.querySelectorAll('details');
        var toggle = document.querySelector('.acp-toggle');
        function expanded() {
            var all = Array.prototype.every.call(exercises, function (d) { return d.open; });
            toggle.setAttribute('aria-expanded', String(all));
            toggle.textContent = all ? 'Hide all exercises' : 'Show all exercises';
        }
        toggle.hidden = false;
        toggle.addEventListener('click', function () {
            var show = toggle.getAttribute('aria-expanded') !== 'true';
            exercises.forEach(function (d) { d.open = show; });
            expanded();
        });
        exercises.forEach(function (d) { d.addEventListener('toggle', expanded); });
        function select() {
            var id = location.hash.slice(1);
            if (id === 'practice') exercises.forEach(function (d) { d.open = true; });
            var target = document.getElementById(id);
            if (!target || !target.classList.contains('acp-course')) {
                if (index.querySelector('[aria-current]')) return;
                id = courses[0].id;
            }
            courses.forEach(function (course) {
                course.hidden = course.id !== id;
                if (course.hidden) course.querySelector('video').pause();
            });
            index.querySelectorAll('[data-course-link]').forEach(function (link) {
                if (link.dataset.courseLink === id) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
            if (target && target.id === id) {
                var heading = target.querySelector('h2');
                heading.tabIndex = -1;
                heading.focus({ preventScroll: true });
                target.scrollIntoView({ block: 'start' });
            }
        }
        window.addEventListener('hashchange', select);
        select();
    }

    function init() {
        learningPaths();
        document.querySelectorAll('[data-academy-player]').forEach(initPlayer);
        Object.keys(DATA).forEach(paint);
        fillContinue();
        fromHash(false);
        // a click on an Academy link made before this file arrived (site.js kept it)
        if (window.__acPending) { var p = window.__acPending; window.__acPending = null; open(p, null); }
    }
    window.addEventListener('hashchange', function () { fromHash(true); });

    window.cipiAcademy = { open: open, close: close };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
