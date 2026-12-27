---
title: "Cipi Academy | Server operations"
seo_title: "Cipi Academy | Server operations in five exercises"
description: Read migration history, narrow down an outage, check a local PDF service, confirm the CLI target and compare update delays on two Cipi servers.
seo_description: Read migration history, narrow down an outage, check a local PDF service, confirm the CLI target and compare update delays on two Cipi servers.
lead: Before restarting a service, find the smallest part of the system that could explain the failure. It might be one app, one local service or a different server from the one you had in mind.
category: academy
order: 44
published: 2026-12-27
updated: 2026-12-27
keywords: Cipi Academy, Artisan, commands & logs, Services, Docker services, CLI client (cipi-cli), Safer self-updates
related:
  - cipi-academy-health-tour
  - cipi-academy-drain-tour
  - cipi-academy-upgrades-practice
docs:
  - artisan-logs
  - services
  - docker-services
  - cli-client
  - self-update
---
Exercises 44–48 of the [Cipi Academy](/academy#practice). Use a staging app for the first three exercises. The fourth runs on your laptop. The last compares two test servers. Replace the example names with your own.

## 44. Has the migration run here? {#note-44}

A column exists in development and the test shop still reports it missing. Read migration history in the same context as the application.

```bash
$ sudo cipi app artisan shop migrate:status
$ sudo cipi app logs shop --type=app
```

Find the migration by name. Match its recorded state to the app's active release and the time of the error. The app command runs with that app's PHP and permissions.

**Check your result.** Report whether the migration is pending, absent from this release or already recorded. Check which database the release actually uses without exposing its credentials.

A status check is enough for the investigation. Review the migration and a recovery plan before applying it. [Read the docs on Artisan, commands & logs](/docs/artisan-logs)

## 45. How wide is the outage? {#note-45}

One page is failing. A full service restart could interrupt other apps. First determine which layer is affected.

```bash
$ sudo cipi service list nginx --json
$ sudo cipi service list
```

Read the Nginx state and compare it with the rest of the stack. Test a known route on the affected app and another app on the same server.

**Check your result.** Record which requests failed, whether the shared service was running and which app-specific logs need inspection next.

A running process can still return errors. Read the response and logs before deciding on a restart. [Read the docs on Services](/docs/services)

## 46. Where does the PDF service listen? {#note-46}

A Laravel app calls a document converter in a container. The frontend works, but invoices time out. Trace the local connection.

```bash
$ sudo cipi docker
$ sudo cipi docker show pdf
```

Use an existing test service named pdf. Identify its local port, state and limits. Compare the loopback address with the application's configured endpoint without displaying environment values.

**Check your result.** Request a harmless sample document through the staging app. Check the application and service timestamps for the same job.

The browser does not need access to the converter. Keep the service on its private local binding. [Read the docs on Docker services](/docs/docker-services)

## 47. Which server did I select? {#note-47}

Two servers have an app called shop. You are on your laptop. Establish the target before using any command that changes an app.

```bash
$ cipi-cli status
$ cipi-cli staging apps list
```

Use an existing profile named staging. Compare the default profile with the explicit staging request. Match the app name to its expected test domain.

**Check your result.** Show the selected profile and the test hostname together, with tokens and unrelated apps hidden. Repeat the read with the explicit profile.

A familiar app name is insufficient when profiles refer to different servers. [Read the docs on CLI client (cipi-cli)](/docs/cli-client)

## 48. Why is one server a release behind? {#note-48}

Two servers checked for a new Cipi release. Only one installed it. Inspect the configured delay and the time each server first saw the release.

```bash
$ sudo cipi self-update policy
```

Run the read-only policy command on both test systems. Find the configured delay. Compare it with the time since each machine first observed the same release.

**Check your result.** Predict which server should qualify at the next scheduled check. Verify the prediction in its update history afterwards.

The delay concerns Cipi releases. Package upgrades have their own schedule. [Read the docs on Safer self-updates](/docs/self-update)
