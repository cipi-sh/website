# Safe deploy & DB snapshots

> Take a restore point before every Laravel release: a backup before the deploy and a database snapshot before migrations, so a bad release is easy to undo.

URL: https://cipi.sh/docs/safe-deploy · Last updated: 2026-12-31 · Section: Deploy

A safe deploy has a restore point taken **before** new code and migrations touch production. Cipi gives you two levels; use one or both.

| Level | How | Restores | Where it lives |
| --- | --- | --- | --- |
| Database snapshot | `--snapshot` or `--predeploy-snapshot` | The database | On the server |
| Full backup | `sudo cipi backup run` in a pipeline stage | Database + files (`shared/`: `.env`, uploads) | S3 or any S3-compatible bucket |

1. **Tests pass** — CI
   Your CI runs the tests. Only a green build goes on.
2. **Snapshot / backup** — restore point
   A database snapshot (`--snapshot`, or `predeploy_snapshot`) or a backup gives you a point to go back to if a migration goes wrong.
3. **Deploy** — atomic swap
   The release is built separately and switched in atomically.
4. **Health check** — automatic rollback if broken
   The health check verifies the live site; if it's broken, the previous release comes back automatically.

## Database snapshot before every deploy

```bash
$ sudo cipi deploy shop --snapshot        # dump first; warn and continue if it fails
$ sudo cipi deploy shop --snapshot-required  # dump first; abort the deploy if it fails
$ sudo cipi app edit shop --predeploy-snapshot # always, for every trigger (CLI, webhook, CI)
```

Dumps go to `/var/log/cipi/backups/`, the same place as [cipi db backup](https://cipi.sh/docs/databases). An app on SQLite has a copy of its file there, and one [on Amazon RDS](https://cipi.sh/docs/aws#rds) a dump from RDS.

Cipi has no snapshot of [a database elsewhere](https://cipi.sh/docs/create-app#database-elsewhere): it says so and the deploy goes on. With `--snapshot-required` the deploy stops.

> [!WARNING]
> `sudo cipi deploy --rollback` restores **code**, not data. To undo a migration, restore the snapshot: `sudo cipi db restore shop /var/log/cipi/backups/shop_<timestamp>.sql.gz`.

## Full backup in a pipeline

A webhook deploys as soon as you push, so an off-site backup step belongs in a [CI pipeline](https://cipi.sh/docs/ci-pipelines). Configure S3 once with `sudo cipi backup configure`.

```yaml
# .github/workflows/deploy.yml (jobs only)
  backup:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: cipi
          key: ${{ secrets.SERVER_SSH_KEY }}
          script: sudo cipi db backup shop && sudo cipi backup run --profile=shop-nightly
  deploy:
    needs: backup
    runs-on: ubuntu-latest
    steps:
      - uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: cipi
          key: ${{ secrets.SERVER_SSH_KEY }}
          script: "sudo cipi deploy shop && { curl -fsS --retry 5 --retry-delay 5 --retry-all-errors https://shop.example.com/up >/dev/null || { sudo cipi deploy shop --rollback; exit 1; }; }"
```

`test` → `backup` → `deploy`: if one fails, the next never runs. If the deploy fails while building, nothing is published and the previous release keeps serving; if the new release is live but doesn't answer, the step rolls it back. [Why it's written this way](https://cipi.sh/docs/ci-pipelines#deploy-step).

## Restore

```bash
$ ls -lh /var/log/cipi/backups/shop_*.sql.gz
$ sudo cipi db restore shop /var/log/cipi/backups/shop_20261103_143012.sql.gz
$ sudo cipi deploy shop --rollback
# from S3
$ sudo cipi backup list --profile=shop-nightly
$ sudo cipi backup fetch shop-nightly 2026-11-03_020000 --dest=/root/restore
```

Local snapshots are kept until you remove them; see [Backups](https://cipi.sh/docs/backups) for retention rules that prune automatically.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
