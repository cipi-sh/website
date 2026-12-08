# Cipi Academy: the cipi.yml tour

> A 75-second narrated video of cipi.yml, the server settings of an app kept in its repository. Generate the file, read the plan, apply it in one transaction, turn on auto-apply, and see what an invalid file cannot do. With chapters, and notes for each part.

URL: https://cipi.sh/guides/cipi-academy-cipi-yml-tour · Last updated: 2026-12-08 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

`cipi.yml` is the server setup of an app, written into its repository: PHP settings, workers, the scheduler, health check, routes and the deploy. This tour shows the whole loop in 75 seconds, on the app `shop` from the [shell tour](https://cipi.sh/guides/cipi-academy-shell-tour). Watch it once, then jump to the chapter you need: each one is a link.

**Video: [Cipi Academy: the cipi.yml tour](https://cipi.sh/video/cipi-academy-yml.mp4)** (1:15, English captions: https://cipi.sh/video/cipi-academy-yml.vtt)

cipi.yml in 75 seconds: generate it from the app you run, edit it, plan and apply in one transaction, auto-apply on deploy, and what an invalid or hostile file can never do.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=0) Generate cipi.yml from the app
- [0:15](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=15) The same plan in the panel
- [0:25](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=25) Edit the file
- [0:31](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=31) Plan, then apply
- [0:42](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=42) Auto-apply on every deploy
- [0:54](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=54) An invalid file applies nothing
- [1:05](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=65) What the file cannot do

This is course 03 of the [Cipi Academy](https://cipi.sh/academy): the lessons by module, with a tick for each one you have watched, are on the Academy page.

Below, the tour in three parts, with the second each topic starts and the page of the docs that goes deeper.

## 1. From the app to the file

- [0:00](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=0) **Generate.** `sudo cipi yml generate shop` writes the setup the app already runs: PHP and its settings, aliases, workers, the scheduler, search, the health check, redirects and proxies, and the deploy. Commit it at the root of the repository, and `plan` reports nothing to do. → [cipi.yml](https://cipi.sh/docs/yml)
- [0:15](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=15) **The same plan in the panel.** The app's cipi.yml tab shows the file, the plan (here, four changes waiting) and auto-apply. Production apps read `cipi-production.yml` first, then `cipi.yml`; the server decides which file an app reads, never the file itself. → [Staging and production](https://cipi.sh/docs/yml#cli-yml-env)

## 2. Edit, plan, apply

- [0:25](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=25) **Edit the file.** A higher `memory_limit`, two queues with their processes, two scheduled commands. That is what you commit.
- [0:31](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=31) **Plan, then apply.** `sudo cipi yml plan shop` lists every change before anything moves. `sudo cipi yml apply shop` runs that plan in one transaction: if a step fails, the server is not left half-changed.
- [0:42](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=42) **Auto-apply.** `sudo cipi yml auto shop on`, and every successful deploy applies the file, from the command line, the panel or the Git webhook. Anyone who can merge to that branch can then change the app's settings, so protect the branch. → [Auto-apply](https://cipi.sh/docs/yml#auto) · [Push to deploy](https://cipi.sh/docs/auto-deploy)

## 3. Guardrails

- [0:54](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=54) **An invalid file applies nothing.** The deploy itself still succeeds; you get the error, and the server stays as it was. Anchors, tags and block scalars are refused. Check the file before it ships with [Cipi Agent](https://cipi.sh/docs/agent-yml): `php artisan cipi:yml validate`.
- [1:05](https://cipi.sh/guides/cipi-academy-cipi-yml-tour#t=65) **What the file cannot do.** It configures this app; it cannot create or delete one, reach another app's database, or hide a secret or a shell command. → [Why it is safe to accept over Git](https://cipi.sh/docs/yml#cli-yml-more)

## Try it on your own app

On a server with Cipi, start from what the app already has:

```bash
$ sudo cipi yml generate myapp > cipi.yml
```

Commit the file, deploy, and run `sudo cipi yml plan myapp`: it should report nothing to do. [Server settings in Git](https://cipi.sh/guides/manage-apps-with-cipi-yml) takes it further, and [cipi.yml recipes](https://cipi.sh/guides/cipi-yml-recipes) has ready-made snippets for common setups.

## Reference docs

- [cipi.yml](https://cipi.sh/docs/yml)
- [cipi.yml tooling](https://cipi.sh/docs/agent-yml)
- [Auto-deploy on push](https://cipi.sh/docs/auto-deploy)

## Questions

### Do I have to write cipi.yml by hand?

No. `sudo cipi yml generate` and the app's name writes the setup the app already has; commit that, and `plan` reports nothing to do. Change it from there.

### Does a deploy change the server on its own?

Only after `sudo cipi yml auto` and the app's name with `on`. Until then the file changes nothing; you plan and apply it yourself, from the shell or the panel.

### What if the file is wrong?

An invalid file applies nothing, and the deploy still succeeds. You get the error, and the server stays as it was.

### Are there captions?

Yes, in English. Turn them on with the captions button of the player.

### Can I download it?

Yes: the MP4 link is under the player. It plays offline in any video player, captions aside.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
