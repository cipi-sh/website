---
title: "Cipi Academy | Can the invoice run on Lambda?"
seo_title: "Cipi Academy | Can the invoice run on Lambda? (video)"
description: Invoices arrive in bursts. Which requests could move off the web server? Check the app, measure the file and review the routes.
seo_description: Invoices arrive in bursts. Which requests could move off the web server? Check the app, measure the file and review the routes.
lead: Invoices arrive in bursts. Which requests could move off the web server? Compare the invoice and an ordinary page.
category: academy
order: 23
published: 2026-12-27
updated: 2026-12-27
video: lambda
keywords: Cipi Academy, Laravel on AWS, Cipi 6.1, Check the app, Measure the file, Review the routes
related:
  - cipi-academy-drain-tour
  - cipi-academy-traffic-tour
  - cipi-academy-shell-tour
docs:
  - serverless
  - aws
faq:
  - Can a function use a file saved on the web server? | The function needs shared storage for persistent files. Local temporary space is specific to the running function.
  - What about large downloads? | The documented response limit is about 6 MB. For larger files, consider a direct download from private object storage using a short-lived URL.
  - Can I follow along without sound? | Yes. Choose English or Italian captions and use the chapter links to replay a step.
---
Every month the shop makes hundreds of invoices at once. The rest of the site slows down while the server draws the documents. This tour follows [the Laravel on AWS guide](/docs/serverless) through one example.

<cipi-academy video="lambda"></cipi-academy>

This is course 23 of the [Cipi Academy](/academy#lambda). This walkthrough uses Cipi 6.1.0 commands and illustrated examples. The highlighted values show what to check on your own test system. Try the commands in a test environment.

## 1. Start here

- [0:00](#t=0) **Before you start.** Use a Laravel app on EC2 with Bref and an existing test offload configuration. The demo provisions no resources.

## 2. Check the app

- [0:14](#t=14) **One prefix.** On this test system the shop runs on Amazon. We want to move just the invoice requests to a function and keep everything else here.  /pdf/ → `Function` · /orders → `Server` · /checkout → `Server`.
- [0:24](#t=24) **Check shared state.** Start with the readiness check. Sessions and files need to be somewhere both the server and the function can reach. `sudo cipi serverless doctor shop`  Sessions → `Shared store` · Uploads → `Object storage` · Local disk → `Review usage`.

## 3. Measure the file

- [0:34](#t=34) **Measure the answer.** Measure a large test invoice. The response has to fit within about six megabytes. For bigger files, consider a direct download from storage. `wc -c invoice-test.pdf`  Example file → `2,100,000 bytes` · Response limit → `About 6 MB` · Larger files → `Direct download`.
- [0:44](#t=44) **Read the configuration.** On a shop already configured for offload, read the status. Check which address prefixes go to the function and which stay on the server. `sudo cipi serverless status shop`  Mode → `Offload` · PDF prefix → `/pdf/` · Other routes → `Web server`.

## 4. Review the routes

- [0:54](#t=54) **Compare two routes.** Try one invoice and one ordinary page. Check the file opens, compare response times, and keep streaming connections on the server.  Invoice → `Open the PDF` · Orders → `Measure latency` · Streaming → `Keep on server`.
- [1:04](#t=64) **What to check.** Compare the invoice and an ordinary page. Compare response times under the same burst of traffic.

## Try it on your own app

Use an existing test configuration on EC2. Measure a representative large invoice, including any response encoding. Compare the normal page and the invoice under the same test load. Confirm the document opens and the customer can still see the order. The status checks here create no new AWS resources.
