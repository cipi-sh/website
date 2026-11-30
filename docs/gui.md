# Web panel

> Cipi's optional, self-hosted web panel manages one or many servers from the browser: apps, deploys, databases, SSL, backups, roles, 2FA and single sign-on.

URL: https://cipi.sh/docs/gui

An optional, self-hosted panel that manages one or many Cipi servers from the browser.

- [Panel overview](https://cipi.sh/docs/gui-overview): Cipi's optional, self-hosted web panel for one or many servers: what it does, who it is for, and a tour of every screen, from apps and deploys to metrics.
- [Install the panel](https://cipi.sh/docs/gui-install): Install Cipi's web panel on its own domain: requirements, the installer, SSL, domain changes and two-factor login. It talks to servers only through the API.
- [Connectors](https://cipi.sh/docs/gui-connectors): 28 provider connectors in the panel: create Droplets or EC2 instances, manage Cloudflare DNS, buckets and keys, mail domains, Sentry, Oh Dear and scanners.
- [Single sign-on](https://cipi.sh/docs/gui-sso): Sign in to the panel through Microsoft Entra ID, Google Workspace, Okta, Keycloak, Authentik or any OpenID Connect provider, configured from the server.
- [Update & remove](https://cipi.sh/docs/gui-maintenance): Keep the web panel current with Composer and migrations, upgrade it, repair an install or remove it, and keep each server's API in step with it.
- [Panel architecture](https://cipi.sh/docs/gui-architecture): How the panel works: a Laravel app (cipi/gui) that holds no state about your servers, authenticates to each server's API, submits jobs and polls them.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
