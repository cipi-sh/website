---
title: "Cipi Academy | Why is the new code missing?"
seo_title: "Cipi Academy | Why is the new code missing?"
description: Find out why a push missed production. Read the shop’s branch and webhook in Cipi GUI, then match the live release to a commit with the deploy audit.
seo_description: Find out why a push missed production. Read the shop’s branch and webhook in Cipi GUI, then match the live release to a commit with the deploy audit.
lead: The team pushed a fix, but the shop still looks the same. Before starting another deploy, check what should have triggered this one.
category: academy
order: 54
published: 2026-12-27
updated: 2026-12-27
video: paneldeploy
keywords: Cipi Academy, Cipi GUI, Cipi CLI, Auto-deploy on push, Deploy
related:
  - cipi-academy-audit-tour
  - cipi-academy-controls-practice
  - cipi-academy-gui-tour
docs:
  - auto-deploy
  - deploy-audit
  - gui-overview
---
**Which push should reach the shop?** Open **Apps → shop → Deploy**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

<cipi-academy video="paneldeploy"></cipi-academy>

[0:00](#t=0) **The case.** The webhook can be enabled and still have received no event for this branch. If the expected commit was published, check for a subsequent rollback. If the provider never delivered that push, investigate the delivery before considering a manual deploy.

## Read the panel

- [0:14](#t=14) **Read the branch name.** Open the shop and choose Deploy. This is production. The release follows the main branch. Which branch received your fix?
- [0:24](#t=24) **Inspect Git webhook.** Scroll to Git webhook. Automatic deployment is on. A push to a feature branch would leave this shop exactly as it is.
- [0:34](#t=34) **Compare the durations.** The last deploy took thirty-six seconds. That tells us how long it ran. We still need to know which commit went live.

## Check from the command line

[0:44](#t=44) Over SSH, ask for the deploy audit. Find the latest successful release and read the commit identifier beside it. If a later rollback changed the live release, record that event too.

```bash
$ sudo cipi deploy shop --audit
```

[Read the full command reference](/docs/auto-deploy)

## Make the call

[0:54](#t=54) **Does a 36-second deploy prove the fix is live?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **No. Match the commit.** Compare the deployed ID with the fix. If they differ, check the webhook delivery for that push.

Try exercise 64 — [Did the rollback change the live commit?](/guides/cipi-academy-controls-practice#note-64) — or go back to [the learning paths](/academy#path).
