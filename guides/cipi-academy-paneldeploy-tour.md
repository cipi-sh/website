# Cipi Academy | Why is the new code missing?

> Find out why a push missed production. Read the shop’s branch and webhook in Cipi GUI, then match the live release to a commit with the deploy audit.

URL: https://cipi.sh/guides/cipi-academy-paneldeploy-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Which push should reach the shop?** Open **Apps → shop → Deploy**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

**Video: [Cipi Academy | Why is the new code missing?](https://cipi.sh/video/cipi-academy-paneldeploy.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-paneldeploy.vtt, Italian captions: https://cipi.sh/video/cipi-academy-paneldeploy.it.vtt)

The team pushed a fix, but the shop still looks the same. Before starting another deploy, check what should have triggered this one.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=14) The production shop
- [0:24](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=24) What starts a deploy?
- [0:34](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=34) How long did it take?
- [0:44](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=0) **The case.** The webhook can be enabled and still have received no event for this branch. If the expected commit was published, check for a subsequent rollback. If the provider never delivered that push, investigate the delivery before considering a manual deploy.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=14) **Read the branch name.** Open the shop and choose Deploy. This is production. The release follows the main branch. Which branch received your fix?
- [0:24](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=24) **Inspect Git webhook.** Scroll to Git webhook. Automatic deployment is on. A push to a feature branch would leave this shop exactly as it is.
- [0:34](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=34) **Compare the durations.** The last deploy took thirty-six seconds. That tells us how long it ran. We still need to know which commit went live.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=44) Over SSH, ask for the deploy audit. Find the latest successful release and read the commit identifier beside it. If a later rollback changed the live release, record that event too.

```bash
$ sudo cipi deploy shop --audit
```

[Read the full command reference](https://cipi.sh/docs/auto-deploy)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=54) **Does a 36-second deploy prove the fix is live?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-paneldeploy-tour#t=64) **No. Match the commit.** Compare the deployed ID with the fix. If they differ, check the webhook delivery for that push.

Try exercise 64 — [Did the rollback change the live commit?](https://cipi.sh/guides/cipi-academy-controls-practice#note-64) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Auto-deploy on push](https://cipi.sh/docs/auto-deploy)
- [Deploy audit ledger](https://cipi.sh/docs/deploy-audit)
- [Panel overview](https://cipi.sh/docs/gui-overview)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
