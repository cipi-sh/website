# Cipi Academy | A 403 from the panel

> A deploy works, but adding a server key is refused. Which setting explains it? Read the error, check the policy and confirm the boundary.

URL: https://cipi.sh/guides/cipi-academy-access-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

The panel can deploy a release, but it gets a refusal when an administrator tries to add a server key. Why the difference? This tour follows [the API access policy guide](https://cipi.sh/docs/api) through one example.

**Video: [Cipi Academy | A 403 from the panel](https://cipi.sh/video/cipi-academy-access.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-access.vtt, Italian captions: https://cipi.sh/video/cipi-academy-access.it.vtt)

A deploy works, but adding a server key is refused. Which setting explains it? Keep the exact error code.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-access-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-access-tour#t=14) Two permissions
- [0:24](https://cipi.sh/guides/cipi-academy-access-tour#t=24) Read the refusal
- [0:34](https://cipi.sh/guides/cipi-academy-access-tour#t=34) Check the setting
- [0:44](https://cipi.sh/guides/cipi-academy-access-tour#t=44) Check the app
- [0:54](https://cipi.sh/guides/cipi-academy-access-tour#t=54) Record the cause
- [1:04](https://cipi.sh/guides/cipi-academy-access-tour#t=64) What to check

This is course 20 of the [Cipi Academy](https://cipi.sh/academy#access). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](https://cipi.sh/guides/cipi-academy-access-tour#t=0) **Before you start.** Use an existing refusal from a test panel and a server with access commands already off. The policy stays unchanged.

## 2. Read the error

- [0:14](https://cipi.sh/guides/cipi-academy-access-tour#t=14) **Two permissions.** Deploying an app and granting access to the whole machine are separate decisions. The server has a setting for the second one.  App action → `Deploy` · Server access → `Add a key` · Policy → `Separate control`.
- [0:24](https://cipi.sh/guides/cipi-academy-access-tour#t=24) **Read the refusal.** Read the error code. It says access commands are off. Other refusals can have other causes, so keep that code with your notes.  HTTP status → `403` · code → `access_commands_off` · Action → `Refused`.

## 3. Check the policy

- [0:34](https://cipi.sh/guides/cipi-academy-access-tour#t=34) **Check the setting.** From an authorised shell, read the current policy. On this server the switch is off, and the request never ran. `sudo cipi api access-commands --json`  access_commands → `off` · enabled → `false` · Change made → `None`.
- [0:44](https://cipi.sh/guides/cipi-academy-access-tour#t=44) **Check the app.** Compare that with a routine app operation. The team can still read the deploy history without changing the server policy. `sudo cipi deploy shop --history --limit=3`  Panel history → `Available to team` · Shell history → `Same releases` · Access policy → `Unchanged`.

## 4. Confirm the boundary

- [0:54](https://cipi.sh/guides/cipi-academy-access-tour#t=54) **Record the cause.** Leave the setting in place. Send the request to the server owner, with the exact error code, before changing anyone's role.  Status → `403` · Code → `access_commands_off` · Owner → `Server admin`.
- [1:04](https://cipi.sh/guides/cipi-academy-access-tour#t=64) **What to check.** Keep the exact error code. Ask the server owner to review the request.

## Try it on your own app

Use a saved test response containing `access_commands_off`. Redact identifiers and compare it with the read-only status on an authorised shell. Record the status, error code and affected action. Leave keys, tokens and roles untouched.

Next in the series · [One bucket, two apps](https://cipi.sh/guides/cipi-academy-storage-tour).

## Reference docs

- [REST API](https://cipi.sh/docs/api)
- [Deploy audit ledger](https://cipi.sh/docs/deploy-audit)

## Questions

### Does a 403 always mean this switch is off?

Read the response code. An IP restriction or missing permission can also produce a refusal.

### Can a panel role switch this setting on?

The switch belongs to the server shell. Review the request with its owner before changing any access policy.

### Can I follow along without sound?

Yes. Choose English or Italian captions and use the chapter links to replay a step.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
