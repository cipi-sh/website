# Install Cipi on AWS EC2

> Launch an AWS EC2 instance for Laravel step by step (Ubuntu AMI, instance type, gp3 storage, security group, Elastic IP), install Cipi, point DNS, and give your apps SES mail and S3 buckets through the instance role.

URL: https://cipi.sh/guides/cipi-aws-ec2 · Last updated: 2026-12-10 · By Andrea Pollastri · 4 min read · Category: Cloud providers

EC2 gives you a full virtual machine, which is exactly what Cipi needs. This walkthrough uses the AWS console; the same settings work from Terraform or the CLI.

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **Instance / server** | The virtual machine you rent |
| **Image** | The operating system it starts with: pick plain Ubuntu LTS, nothing pre-installed |
| **Public IP** | The address visitors and DNS point to; make it static so it survives rebuilds |
| **Provider firewall** | Rules in the provider's console, before traffic reaches the server. Cipi adds its own (UFW) on the server |
| **SSH key** | How you log in: the public half goes to the provider, the private half stays on your laptop ([basics](https://cipi.sh/guides/vps-ssh-dns-basics)) |

## Before you start

- An account with the provider and a payment method.
- An SSH key on your laptop (`ssh-keygen -t ed25519`), see [VPS, SSH and DNS basics](https://cipi.sh/guides/vps-ssh-dns-basics).
- A domain whose DNS you can edit.

1. **Launch** — Ubuntu 24.04 LTS
2. **Security group** — 22, 80, 443
3. **Elastic IP** — stable public address
4. **Install** — one command
5. **DNS** — A record → Elastic IP

## 1. Launch the instance
In **EC2 → Launch instance**:

| Setting | Choose |
| --- | --- |
| AMI | **Ubuntu Server 24.04 LTS** (or 26.04 LTS), from Canonical |
| Instance type | 2 GB RAM or more to be comfortable |
| Key pair | Your existing key, or create one and download it |
| Storage | 30 GB gp3 or more (releases, logs and local backups live here) |
| Network | A public subnet, **Auto-assign public IP** on |

## 2. Open the ports
Create a security group with inbound rules:

| Port | Source | For |
| --- | --- | --- |
| 22 (SSH) | Your IP, or anywhere if you'll rely on Cipi's fail2ban and keys | Administration |
| 80 (HTTP) | Anywhere (IPv4 and IPv6) | Let's Encrypt validation, redirects |
| 443 (HTTPS) | Anywhere (IPv4 and IPv6) | Your apps |

Cipi also runs its own firewall (UFW) on the instance; the two layers don't conflict.

## 3. Attach an Elastic IP
**EC2 → Elastic IPs → Allocate**, then **Associate** it with the instance. The public IP of an instance changes on stop/start; your DNS shouldn't.

## 4. Install Cipi
EC2 logs you in as `ubuntu` (a sudo user), not root:

```bash
$ ssh -i ~/Downloads/my-key.pem ubuntu@203.0.113.10
$ sudo apt update && sudo apt full-upgrade -y && sudo reboot   # Ubuntu up to date first
$ ssh -i ~/Downloads/my-key.pem ubuntu@203.0.113.10            # a minute later
$ sudo -i
$ wget -O - https://cipi.sh/setup.sh | bash
```

When the installer asks for your SSH public key, paste the **public** half of the key you'll use from now on (`cat ~/.ssh/id_ed25519.pub` on your laptop). After the install you log in as `cipi`:

```bash
$ ssh cipi@203.0.113.10
$ sudo cipi status
```

## 5. Point DNS and create the first app
Create an `A` record (Route 53 or your DNS provider) for your domain to the Elastic IP, then follow [Deploy Laravel on an Ubuntu VPS](https://cipi.sh/guides/deploy-laravel-ubuntu-vps) from step 4.

## 6. Give your apps SES and S3 (optional)

Attach an IAM role to the instance and every Laravel, Symfony or WordPress app on it can send mail through **Amazon SES** and keep its files on an **S3 bucket of its own**. There are no access keys to paste: each app gets an IAM user that can use only its own identity and bucket.

```bash
$ sudo cipi aws policy                              # the IAM policies to create, once
$ sudo cipi aws install                             # after attaching the role
$ sudo cipi aws mail shop on --domain=example.com
$ sudo cipi aws storage shop on --public=avatars/
```

Step by step: [SES and S3 for your apps on EC2](https://cipi.sh/guides/aws-ses-s3-ec2-setup). On the same role, with a third policy, a Laravel app can run its heaviest routes, or all of itself, on [AWS Lambda](https://cipi.sh/docs/serverless).

## AWS services that fit well

| Need | Use |
| --- | --- |
| Off-site backups | An S3 bucket as destination: `sudo cipi backup configure` ([guide](https://cipi.sh/guides/backup-vps-s3)) |
| Outgoing mail | Amazon SES through the instance role: `sudo cipi aws mail <app> on` ([Laravel](https://cipi.sh/guides/laravel-mail-amazon-ses), [WordPress](https://cipi.sh/guides/wordpress-ses-s3-offload), [Symfony](https://cipi.sh/guides/symfony-ses-s3)) |
| Uploads and media | A bucket per app: `sudo cipi aws storage <app> on` ([Laravel](https://cipi.sh/guides/laravel-files-s3-bucket)) |
| Bursts of heavy work, or of traffic | A Laravel app's routes, or the whole app, on AWS Lambda with Bref: `sudo cipi serverless enable <app>` ([some routes](https://cipi.sh/guides/laravel-lambda-offload-routes), [the whole app](https://cipi.sh/guides/laravel-lambda-primary-cloudfront)) |
| Code on AWS | CodeCommit works with Cipi's automatic deploy keys |
| Snapshots of the whole disk | EBS snapshots, on top of Cipi's database and file backups |

> [!TIP]
> Outbound port 25 is restricted on EC2 by default. Send app mail through SES ([above](https://cipi.sh/guides/cipi-aws-ec2#aws)). Cipi's own [notifications](https://cipi.sh/docs/notifications) need an SMTP provider on port 587.

> [!TIP]
> **From the web panel.** With the optional [web panel](https://cipi.sh/features/web-panel) , the **AWS** connector covers EC2 by region (each Cipi server named), Lightsail, RDS, S3 with keys an app can use on one bucket only, Route 53, CloudFront, SES and CloudWatch, with the IAM permissions it needs spelled out. See [Connectors](https://cipi.sh/docs/gui-connectors#aws), and [how it differs from `sudo cipi aws`](https://cipi.sh/guides/aws-ses-s3-ec2-setup#connector).

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Installer stops: container detected | You picked a container product (LXC/OpenVZ): choose a KVM virtual machine |
| Installer stops: unsupported OS | Use a plain Ubuntu 24.04 or 26.04 LTS image, not a marketplace app |
| `Permission denied (publickey)` after the install | Log in as `cipi`, not `root` or `ubuntu`, with the key you pasted in the installer |
| Certificate fails | Port 80 closed in the provider firewall, or DNS not pointing at the server yet |
| Site unreachable on 443 | Add 443 to the provider firewall (IPv4 and IPv6) |
| Notification e-mail never arrives | Port 25 is blocked by most providers: use an SMTP service on 587 |

## Reference docs

- [Install Cipi](https://cipi.sh/docs/installation)
- [AWS: SES and S3](https://cipi.sh/docs/aws)
- [Firewall & bans](https://cipi.sh/docs/firewall)
- [Backups to S3 & SFTP](https://cipi.sh/docs/backups)
- [Notifications](https://cipi.sh/docs/notifications)

## Questions

### Which instance size?

Start with 2 GB of RAM (for example a t3.small) for one or two apps; add RAM before CPU when you add Octane, Meilisearch or more apps.

### Can I use S3, SES, Lambda or RDS?

Yes. `sudo cipi aws` gives each app SES mail and an S3 bucket of its own through the instance role, with no keys to paste: [set it up](https://cipi.sh/guides/aws-ses-s3-ec2-setup). `sudo cipi serverless` runs a Laravel app's routes, or all of it, on Lambda ([Lambda](https://cipi.sh/docs/serverless)). S3 also works as a destination for `sudo cipi backup`. `sudo cipi aws database`, `cache` and `queues` move an app's database to RDS, its cache to ElastiCache and its jobs to SQS ([database, cache and jobs on AWS](https://cipi.sh/docs/aws#data)).

### Why can't I send e-mail from the instance?

AWS restricts outbound port 25 by default. Send app mail through SES with `sudo cipi aws mail <app> on` ([guide](https://cipi.sh/guides/laravel-mail-amazon-ses)). Cipi's own notifications need an SMTP provider on port 587.

### Can I use Graviton (ARM) instances?

Yes. The tools Cipi downloads come in arm64 builds too, the AWS CLI included. Check that your own Composer or npm packages don't ship x86-only binaries before moving a production app.

### Does Cipi need root?

Only to install. The installer runs as root (or with `sudo -i`), then disables root login; you work as `cipi` with `sudo cipi …`.

### Can I resize the server later?

Yes. Resizing at the provider keeps the disk; Cipi adapts. To change provider or region, move apps with `sudo cipi sync`.

### What if a step fails?

Read the troubleshooting table above first. Then check the matching [docs](https://cipi.sh/docs/) page, open a GitHub issue, or ask in the community. Most commands print the fix when they refuse something.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
