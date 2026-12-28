@section suite-what

**Local → Suite** puts the packages of the Cipi suites into the sites on your computer: Larapilot, Partitura, Checkpoint, the Cipi agent and the others. It also lists the apps of the suites you can host on a server of yours, such as Mario, Johnny and Hub.

<figure class="gui-shot">
<div class="gui-shot-frame">
<img src="/img/gui/desktop-suite-light.webp" width="2624" height="1720" alt="The Suite page of Cipi Desktop: each package, the sites that have it, and a button to add it to another" class="shot-light" loading="lazy" decoding="async">
<img src="/img/gui/desktop-suite.webp" width="2624" height="1720" alt="The Suite page of Cipi Desktop: each package, the sites that have it, and a button to add it to another" class="shot-dark" loading="lazy" decoding="async">
</div>
<figcaption>Suite: each package, and which of your sites have it.</figcaption>
</figure>

@section suite-packages

## Packages for your sites {#packages}

| Package | For | What it does |
| --- | --- | --- |
| [Larapilot](https://larapilot.web.ap.it) | Laravel | Specs, backlog and quality gates for the AI agents that write the app |
| [Partitura](https://partitura.web.ap.it) | Symfony | The same, for Symfony |
| [Checkpoint](https://checkpoint.web.ap.it) | Laravel | A security scan of the code, the settings and the dependencies |
| [Cipi Agent](/docs/agent-install) | Laravel | Deploys from a webhook, a health check, and an MCP server for the app on its server |
| [Cipi Cache](/docs/page-cache) | PHP, WordPress | Clears the pages Cipi keeps when your content changes |
| [Cipi SDK](/docs/php-sdk) | PHP | The Cipi API from PHP |
| [Boogle Client](https://github.com/andreapollastri/boogle-client) | Laravel | Sends the errors of the app to your Boogle |
| [Checkin Client](https://github.com/andreapollastri/checkin-client) | Laravel | Sign in to the app with your Checkin |

**Add to site** offers the sites a package is for. The same is in the inspector of a site, under **Packages**.

Cipi runs Composer on the PHP of the site, then the setup of the package, and shows the output as it comes. If a step fails, or you cancel, `composer.json` and `composer.lock` may already have changed: look at them in **Git** before you go on.

@section suite-manage

## Update, run, remove {#manage}

Under **⋯** beside a package a site has:

- its commands, such as **Check the setup** for Larapilot and Partitura, or **Scan** for Checkpoint;
- **Update**, within what `composer.json` allows;
- **Remove**. The files the package wrote stay. One that would stop the app from starting without the package is set aside with `.removed` after its name, and comes back if you install the package again.

**Set in .env** names what a package waits for, such as the address and the key of your Boogle.

The same from a terminal, in the folder of the site:

```bash
cipi-local packages install larapilot
```

```bash
cipi-local packages list
```

@section suite-apps

## Apps for a server of yours {#apps}

Mario, Johnny, Hub, Boogle, Hackly, IndieStats, Newsletter, Checkin and Studio run on your own server. **Website** says how to install each. **Connect** opens the app's connector in **Servers → Providers**, when the version you have comes with it: paste the address and a token, and it sits beside your [servers](/docs/desktop-servers#providers).

`cipi-cli`, the [command line of your servers](/docs/cli-client), installs from **Local → Tooling**.
