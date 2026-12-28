# Cipi Academy | Apps and upgrades

> Review a deployment recipe, identify the database to back up, check Node and Symfony workers and list the work for the next maintenance window.

URL: https://cipi.sh/guides/cipi-academy-upgrades-practice · Last updated: 2026-12-27 · By Andrea Pollastri · 3 min read · Category: Cipi Academy

Exercises 49–53 of the [Cipi Academy](https://cipi.sh/academy#practice). Choose a test app that matches the exercise. The Node example uses server-side rendering. The Symfony example needs a Messenger transport and a worker. Replace the example names with your own.

## 49. What will the next deploy do?

An app has accumulated custom settings. Before the next release, find out whether migrations and queue restarts are part of its deployment.

```bash
$ sudo cipi app deploy-config shop
```

Read the options saved for the app. Compare them with any repository deployment file and the last staging deploy log. Note where a custom hook runs relative to migrations.

**Check your result.** Write a short sequence of expected steps. Check it against a known successful test run and identify the first difference.

A custom recipe can change the order. Treat its contents as part of the review. [Read the docs on Customize the pipeline](https://cipi.sh/docs/deploy-script)

## 50. Which database belongs to the app?

This server runs more than one database engine. A teammate needs a backup of one app. Identify the engine and database before selecting an archive.

```bash
$ sudo cipi db engines --json
$ sudo cipi db list --json
```

Read the installed engines and the available database names. Compare the app's assigned database with its active connection in a private session. Check any linked databases separately.

**Check your result.** Find a completed test backup for that exact database and engine. Confirm that a recovery drill targets an isolated copy.

Never infer the database solely from a matching folder name. Some apps use a separate database connection. [Read the docs on Databases](https://cipi.sh/docs/databases)

## 51. The build passed. Did the server start?

A server-rendered frontend built successfully. The first request returns an error. Separate the build from the long-running Node process.

```bash
$ sudo cipi node status shop
$ sudo cipi node logs shop --lines=100
```

Use an SSR test app. Compare the process state with the timestamp of the release and the first startup message. Check the configured start command against the build output.

**Check your result.** Request the page directly and then navigate to a nested route. Match both results to the logs for the current process.

A static site has no equivalent long-running renderer. Confirm the app type before investigating the process. [Read the docs on Node apps](https://cipi.sh/docs/node-apps)

## 52. The page works. What about Messenger?

The Symfony storefront responds after a deploy, yet the asynchronous confirmation is missing. Inspect the consumer independently of the web request.

```bash
$ sudo cipi worker list api
$ sudo cipi app logs api --type=app
```

Use a Symfony test app with Messenger. Identify its configured transport and compare it with the workers that are actually running. Look for the reference of one test message in the application log.

**Check your result.** Send a synthetic message through the test app. Confirm that one consumer handles it once and that the expected action appears.

A warmed production cache says little about queue consumption. Check the consumer after each release. [Read the docs on Symfony apps](https://cipi.sh/docs/symfony-apps)

## 53. What is waiting for maintenance?

The team has a short maintenance window. Find out what is pending before proposing a restart or an upgrade.

```bash
$ sudo cipi pending --json
$ sudo cipi autoupdate
```

Read pending work alongside the last automatic update result. Separate package updates, application actions and anything that requires a reboot. Identify which services the window can cover.

**Check your result.** Write one line for each affected service with its owner, check before the change and check after it. Leave changes for the agreed window.

The update schedule for the stack is separate from the Cipi release policy. Review both when planning maintenance. [Read the docs on Stack upgrades](https://cipi.sh/docs/stack-upgrades)

## Reference docs

- [Customize the pipeline](https://cipi.sh/docs/deploy-script)
- [Databases](https://cipi.sh/docs/databases)
- [Node apps](https://cipi.sh/docs/node-apps)
- [Symfony apps](https://cipi.sh/docs/symfony-apps)
- [Stack upgrades](https://cipi.sh/docs/stack-upgrades)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
