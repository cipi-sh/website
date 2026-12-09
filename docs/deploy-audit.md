# Deploy audit ledger

> Every deploy, rollback and failure is written to a hash-chained, tamper-evident ledger, whoever started it: CLI, panel, webhook, AI agent, cron or SSH.

URL: https://cipi.sh/docs/deploy-audit · Last updated: 2026-12-09 · Section: Deploy

Every deploy, rollback and failure is written to a tamper-evident ledger, whoever started it: the CLI, the panel, a webhook, an AI agent, cron or someone typing `dep deploy` over SSH. Useful for incident reviews and for auditors.

```bash
$ sudo cipi deploy myapp --audit               # last 90 days
$ sudo cipi deploy myapp --audit --days=365 --json
$ sudo cipi compliance deploys                 # verify the chain, find gaps
```

## What a record proves

The app's deploy recipe calls a root-owned helper at each outcome. Root **verifies** facts itself instead of trusting the caller:

| Field | Source |
| --- | --- |
| Event | `published`, `failed`, `rollback` |
| Release and commit | Read from disk by root |
| Origin | From the process chain: `cipi-cli`, `panel`, `webhook`, `app-queue`, `ssh`, `cron`, `root-shell`… |
| Operator | The login user ID set by PAM (the user can't change it) |
| IP | The SSH client address |
| Claimed | What only the app can say (e.g. who clicked deploy in an MCP client), kept apart from verified facts |

## The ledger

`/var/log/cipi/deploys.jsonl` is root-only. Each line carries a sequence number and the SHA-256 of the previous line, and is also sent to syslog (`cipi-deploy`), so log forwarding keeps an independent copy off the server. On the server, rsyslog also writes it to `/var/log/cipi/audit.log`, next to the [API's audit trail](https://cipi.sh/docs/api#audit-trail), where [`sudo cipi compliance timeline`](https://cipi.sh/docs/compliance#timeline) finds both.

| `sudo cipi compliance deploys` | When |
| --- | --- |
| **Fails** | The hash chain is broken |
| **Warns** | An app's recipe lost its hook, its sudo rule is missing, or Deployer knows a release the ledger never saw |

The panel shows the ledger on each app's Deploy tab; the API serves it at `GET /api/apps/{name}/deploy/audit`.

`sudo cipi deploy myapp --audit --json` (and so the API and the panel) adds a `subject` to each record: the first line of the commit's message, read from the app's own Git clone when you ask. It is **not** in the ledger and no hash covers it: the record proves which commit went live, the clone says what it's called. A commit the clone no longer has gets none.

> [!NOTE]
> The chain proves nothing older than the newest record was changed. Root could still rewrite the whole file, which is why the syslog copy matters. File edits over SFTP are not deploys; [malware scan](https://cipi.sh/docs/malware-scan) integrity covers those.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
