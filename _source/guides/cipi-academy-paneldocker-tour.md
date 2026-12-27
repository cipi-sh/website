---
title: "Cipi Academy | Find the PDF service"
seo_title: "Cipi Academy | Find the PDF service"
description: Trace a missing invoice from a shop to a local PDF converter. Read the port mapping in the Cipi panel and verify the host address over SSH.
seo_description: Trace a missing invoice from a shop to a local PDF converter. Read the port mapping in the Cipi panel and verify the host address over SSH.
lead: The shop accepted an order, but the invoice never arrived. Let's check the document converter before changing any mail settings.
category: academy
order: 59
published: 2026-12-27
updated: 2026-12-27
video: paneldocker
keywords: Cipi Academy, Cipi GUI, Cipi CLI, Docker services, Docker
related:
  - cipi-academy-lambda-tour
  - cipi-academy-operations-practice
  - cipi-academy-gui-tour
docs:
  - docker-services
  - artisan-logs
  - gui-overview
---
**Which port should the app use?** Open **Server → Docker**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

<cipi-academy video="paneldocker"></cipi-academy>

[0:00](#t=0) **The case.** The service name is `pdf`. The app on the host connects to `127.0.0.1:41001` in the demo. Port `3000` belongs to the container. Your assigned host port may differ. Test generation separately from the queue and the delivery of the message.

## Read the panel

- [0:14](#t=14) **Count the running services.** Open Docker on the server. Five services are listed. Four are running. We need the one that belongs to the shop.
- [0:24](#t=24) **Locate the pdf row.** Find the PDF row. It says running. The local port on the left forwards to port three thousand inside the container.
- [0:34](#t=34) **Follow the local port.** Compare the left side with the address configured in the app. A service can be running while the shop calls the wrong port.

## Check from the command line

[0:44](#t=44) On the server, ask for the details of the PDF service. Follow the port mapping from the host to the container. Use the host address from your own service.

```bash
$ sudo cipi docker show pdf
```

[Read the full command reference](/docs/docker-services)

## Make the call

[0:54](#t=54) **Should the shop connect to port 3000 or 41001?** Pause the video and decide which observation supports your answer.

[1:04](#t=64) **Use 41001 on the host.** The server forwards that local port to 3000 in the container. Try a sample PDF before checking mail.

Try exercise 46 — [Where does the PDF service listen?](/guides/cipi-academy-operations-practice#note-46) — or go back to [the learning paths](/academy#path).
