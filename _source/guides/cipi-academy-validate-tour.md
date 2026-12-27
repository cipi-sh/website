---
title: "Cipi Academy | Catch a bad config before a push"
seo_title: "Cipi Academy | Catch a bad config before a push (video)"
description: A broken settings file is about to reach staging. Can the build catch it first? Validate locally, read the defaults and plan on staging.
seo_description: A broken settings file is about to reach staging. Can the build catch it first? Validate locally, read the defaults and plan on staging.
lead: A broken settings file is about to reach staging. Can the build catch it first? Read the plan before applying changes.
category: academy
order: 16
published: 2026-12-27
updated: 2026-12-27
video: validate
keywords: Cipi Academy, Cipi Agent, Cipi 6.1, Validate locally, Read the defaults, Plan on staging
related:
  - cipi-academy-privacy-tour
  - cipi-academy-cache-tour
  - cipi-academy-shell-tour
docs:
  - agent-yml
  - yml
faq:
  - Why pass the app name in CI? | It lets the validator check rules that depend on the app namespace. The server normally supplies the app user.
  - Does validation apply my changes? | Validation checks the file. The plan compares the selected file with the staging server and lists changes and blockers.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
A small change to a settings file can stop a deploy. We'd like to catch the mistake while the branch is still on a laptop. This tour follows [the Cipi Agent guide](/docs/agent-yml) through one example.

<cipi-academy video="validate"></cipi-academy>

This is course 16 of the [Cipi Academy](/academy#validate). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use a Laravel project with Cipi Agent, a test branch and the matching revision on a staging server.

## 2. Validate locally

- [0:14](#t=14) **Check the rules.** Our Laravel project includes the agent. It checks the file with the same rules the server will use when we deploy.  Parser → `Cipi Agent` · App → `shop` · Example error → `Missing bracket`.
- [0:24](#t=24) **Test a bad file.** Start with a broken example. Run the validator with the app name and ask for a report the build can read. `php artisan cipi:yml validate --json --app=shop`  Broken line → `aliases: ["shop.test"` · Closing bracket → `Missing` · Exit code → `1`.

## 3. Read the defaults

- [0:34](#t=34) **Close the bracket.** The command exits with a one. Fix the missing bracket and repeat the check. This time it returns zero. `php artisan cipi:yml validate --json --app=shop`  Fixed line → `aliases: ["shop.test"]` · Syntax → `Valid` · Exit code → `0`.
- [0:44](#t=44) **Read the defaults.** Show the settings the parser read. Look at the defaults too. Is this the file you expected for this environment? `php artisan cipi:yml show`  Environment → `Check selected file` · Settings → `Normalised` · Defaults → `Included`.

## 4. Plan on staging

- [0:54](#t=54) **Check staging.** With that revision on staging, ask for a plan. The file is valid. Now we can see what it would change on this server. `sudo cipi yml plan shop`  Revision → `Same as the build` · Plan → `Proposed changes` · Applied → `Nothing`.
- [1:04](#t=64) **What to check.** Read the plan before applying changes. A plan compares the configuration with this server.

## Try it on your own app

Use a throwaway branch with a valid `cipi.yml`. Remove the closing bracket from an inline list, run the validator and check the exit code. Restore the bracket. Review the normalised settings and make sure staging has the same revision before you ask for a plan.

Next in the series · [Why this page skips the cache](/guides/cipi-academy-cache-tour).
