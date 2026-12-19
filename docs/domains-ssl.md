# Domains & SSL

> Point domains and aliases at an app, get free Let's Encrypt certificates (wildcard included), set redirects and reverse proxies, and tune Nginx per app.

URL: https://cipi.sh/docs/domains-ssl

Domains, aliases, certificates, redirects and Nginx.

- [Domains & aliases](https://cipi.sh/docs/domains): Give an app a primary domain and any number of aliases, redirect www to the apex or the other way round, and cover every name with one certificate.
- [SSL certificates](https://cipi.sh/docs/ssl): Free Let's Encrypt certificates for every app, renewed automatically: HTTP and Cloudflare DNS validation, every alias in one certificate, and how renewals work.
- [Wildcard domains](https://cipi.sh/docs/wildcard-domains): Serve tenant subdomains from one Laravel app with a wildcard domain and a wildcard Let's Encrypt certificate issued through Cloudflare DNS validation.
- [Server domain](https://cipi.sh/docs/server-domain): Point one wildcard DNS record at the server and Cipi answers every app's Git webhook itself, gives each branch a preview URL and suggests a name for the API.
- [Redirects & proxies](https://cipi.sh/docs/redirects-proxies): Move pages or whole sites with redirects in one hop and route a path to another service with prefix reverse proxies, kept across every vhost change.
- [Nginx](https://cipi.sh/docs/nginx): Nginx mainline from nginx.org on Cipi: security report, upgrades, the default server, HTTP/2 and HTTP/3, the visitor IP behind Cloudflare, per-app directives.
- [The visitor's real IP](https://cipi.sh/docs/real-ip): Get the real visitor IP in Nginx behind Cloudflare, Fastly, bunny.net, CloudFront, a load balancer, a tunnel or the PROXY protocol — for logs, rate limits and bans.
- [Load balancer](https://cipi.sh/docs/balancer): Balance one app across several servers with Nginx: health checks, sticky sessions, weights, canary releases, rolling deploys without downtime, and TCP balancing.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
