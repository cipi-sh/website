# Security

> How Cipi secures a VPS: per-app isolation, UFW and Fail2ban, SSH keys only, an AES-256 vault, CrowdSec, Cloudflare Zero Trust, Tailscale, NetBird and audits.

URL: https://cipi.sh/docs/security

Isolation, firewall, bans, encryption and audits.

- [Security model](https://cipi.sh/docs/security-model): What Cipi isolates, hardens and encrypts on a VPS, and why: per-app Linux users, SSH keys only, a firewall, encrypted secrets and a trace of privileged actions.
- [Firewall & bans](https://cipi.sh/docs/firewall): UFW allows only SSH, HTTP and HTTPS; Fail2ban bans repeated failed logins. Manage rules, blocked addresses and the ban threshold from the CLI or the web panel.
- [Shield & WAF](https://cipi.sh/docs/shield): Cipi Shield protects each app in Nginx: rate limits on login forms, IP allow and deny rules, blocked paths, AI and SEO bots, and an OWASP Coraza WAF with the Core Rule Set.
- [SSH keys](https://cipi.sh/docs/ssh-keys): The cipi admin user is key-only: no passwords, no root login. Add, list and remove SSH keys from the CLI, the API or the panel, with guards against lock-out.
- [SSH port](https://cipi.sh/docs/ssh-port): Change the SSH port of a server at install or later: both ports answer until you confirm from the new one, and an unconfirmed change reverts by itself.
- [Vault & encryption](https://cipi.sh/docs/vault): Every configuration file holding a secret (database passwords, API and Git tokens, SMTP and backup credentials) is encrypted at rest with AES-256.
- [Encryption at rest](https://cipi.sh/docs/encryption): Encrypt apps, databases and logs at rest on a Cipi server with LUKS2 and AES: same paths and permissions, a key file or a passphrase, and almost no performance cost.
- [CrowdSec](https://cipi.sh/docs/crowdsec): Opt-in CrowdSec: read Nginx logs, recognise scanners, credential stuffing and exploit probes, share a community blocklist and drop bad IPs at the firewall.
- [Cloudflare Zero Trust](https://cipi.sh/docs/zero-trust): Serve sites through a Cloudflare Tunnel, put Cloudflare Access in front of what is private, and leave no inbound port open on your server.
- [Tailscale & NetBird](https://cipi.sh/docs/mesh-network): Put your server on a Tailscale or NetBird network and reach SSH, the panel and the API over the mesh, with port 22 and 80/443 closed to the rest of the world.
- [Malware scan](https://cipi.sh/docs/malware-scan): A nightly check of each app: files changed outside a deploy, PHP isolation drift and ClamAV scans of upload folders, with alerts when something looks wrong.
- [Security Scanner](https://cipi.sh/docs/security-scanner): Cipi's Security Scanner tests each app over HTTP and from the inside, with Trivy, Nuclei, Gitleaks, WPScan, Semgrep and ZAP: scheduled scans, reports and an issue register.
- [Compliance evidence](https://cipi.sh/docs/compliance): Read-only evidence for ISO 27001, SOC 2 and NIS2 with one command: 23 controls, an SBOM per app, sealed logs and an incident timeline with its deadlines.
- [SBOM](https://cipi.sh/docs/sbom): A software bill of materials of every app, read from what is deployed: Composer, Cargo, Go, npm and WordPress, as CycloneDX 1.6 or SPDX 2.3 documents.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
