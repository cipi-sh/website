# Cipi Academy | Trace a failed deploy

> Trace a failed deploy with Cipi. Read the history, match a release to its webhook and commit, and tell what comes from Git and what the ledger records.

URL: https://cipi.sh/guides/cipi-academy-audit-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

The webhook ran. Eight seconds later the deploy failed. Someone asks which commit is serving the orders page. Start with the last three runs of `shop` and keep an eye on the release column.

**Video: [Cipi Academy | Trace a failed deploy](https://cipi.sh/video/cipi-academy-audit.mp4)** (1:31, English captions: https://cipi.sh/video/cipi-academy-audit.vtt, Italian captions: https://cipi.sh/video/cipi-academy-audit.it.vtt)

Follow a failed deploy from the last three runs to the audit ledger. Find the release that stayed live, the webhook that published it and the commit behind it.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-audit-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-audit-tour#t=14) A failed deploy
- [0:26](https://cipi.sh/guides/cipi-academy-audit-tour#t=26) Attempt 43, release 42
- [0:38](https://cipi.sh/guides/cipi-academy-audit-tour#t=38) The starting release and exit code
- [0:50](https://cipi.sh/guides/cipi-academy-audit-tour#t=50) Three events in the ledger
- [1:02](https://cipi.sh/guides/cipi-academy-audit-tour#t=62) The webhook and the commit
- [1:14](https://cipi.sh/guides/cipi-academy-audit-tour#t=74) Where the title comes from
- [1:26](https://cipi.sh/guides/cipi-academy-audit-tour#t=86) What to check

This is course 07 of the [Cipi Academy](https://cipi.sh/academy#audit). The terminal replays output from Cipi 6.1.0 with sample data in a local lab. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-audit-tour#t=0) **Before you start.** Use history for the attempts and the ledger to find the publication behind the live code.

## 2. The last three runs

- [0:14](https://cipi.sh/guides/cipi-academy-audit-tour#t=14) **Newest first.** `sudo cipi deploy shop --history --limit=3` reads the finished runs, including rotated logs. The latest one failed. Both it and the successful run before it show 42. The time and result tell them apart.
- [0:26](https://cipi.sh/guides/cipi-academy-audit-tour#t=26) **Compare the two numbers.** The helper reads the target of `current` when the run finishes. Here Deployer tried to build 43 and `current` stayed on 42. In this example the failed audit entry has `deployer.release` set to 43 and `release` set to 42.

## 3. History and the audit ledger

- [0:38](https://cipi.sh/guides/cipi-academy-audit-tour#t=38) **Check the start.** `sudo cipi deploy shop --last --json` gives you the last finished run under `.apps.shop`. Exit code 1, `from_release` 42. For a run still in progress, use `sudo cipi deploy shop --status`.
- [0:50](https://cipi.sh/guides/cipi-academy-audit-tour#t=50) **Read forwards.** `sudo cipi deploy shop --audit --days=1 --json` reads that app’s ledger entries in file order. Here we have two `published` events and one `failed`. Look for a later `rollback` too. It can change which release serves the site.

## 4. What Git adds

- [1:02](https://cipi.sh/guides/cipi-academy-audit-tour#t=62) **Find the publication.** Match the `published` event for 42. Its origin is `webhook`. The [deploy ledger](https://cipi.sh/docs/deploy-audit) records the commit. The `claimed` field holds information supplied by the caller.
- [1:14](https://cipi.sh/guides/cipi-academy-audit-tour#t=74) **Read the title.** The clone supplies *Sort orders by date* when you ask for the report. If the clone loses that commit, the title can go missing. Keep the full commit ID and the UTC time in your incident notes.
- [1:26](https://cipi.sh/guides/cipi-academy-audit-tour#t=86) **Check the result.** Keep the commit ID and the time.

## Try it on your own app

On a server running Cipi 6.1, pick an app that has already deployed. These commands read the history and the ledger.

```bash
$ sudo cipi deploy shop --history --limit=3
$ sudo cipi deploy shop --audit --days=1 --json | jq '.[] | {ts,event,release,attempt:.deployer.release,origin,commit}'
```

Find the last publication or rollback. Compare its release with the active one in `sudo cipi deploy shop --releases`. If there was no event in the last day, widen the range with `--days=30`. To list the packages behind that release, go on to the [SBOM tour](https://cipi.sh/guides/cipi-academy-sbom-tour).

Next in the series · [What shipped with the app?](https://cipi.sh/guides/cipi-academy-sbom-tour).

## Reference docs

- [Deploy & roll back](https://cipi.sh/docs/deploying)
- [Deploy audit ledger](https://cipi.sh/docs/deploy-audit)
- [How deploys work](https://cipi.sh/docs/how-deploys-work)

## Questions

### Does every failure have a new release number?

No. A run can fail before Deployer creates a release. Read the result and the app’s deploy log together.

### Why is a failed run missing a commit in history?

History adds the commit of a release that went live. Check the build log to investigate the failed attempt.

### Is the commit title part of the ledger?

No. The subject comes from the app’s Git clone when you read the report.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
