# Cipi Academy | Find the PDF service

> Trace a missing invoice from a shop to a local PDF converter. Read the port mapping in the Cipi panel and verify the host address over SSH.

URL: https://cipi.sh/guides/cipi-academy-paneldocker-tour · Last updated: 2026-12-27 · By Andrea Pollastri · 2 min read · Category: Cipi Academy

**Which port should the app use?** Open **Server → Docker**. The video uses the panel’s demo data. For the shell check use your own test server and replace the example names.

**Video: [Cipi Academy | Find the PDF service](https://cipi.sh/video/cipi-academy-paneldocker.mp4)** (1:09, English captions: https://cipi.sh/video/cipi-academy-paneldocker.vtt, Italian captions: https://cipi.sh/video/cipi-academy-paneldocker.it.vtt)

The shop accepted an order, but the invoice never arrived. Let's check the document converter before changing any mail settings.

Chapters:

- [0:00](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=0) The case
- [0:14](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=14) Five services
- [0:24](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=24) One converter
- [0:34](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=34) Read the mapping
- [0:44](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=44) Check from the CLI
- [0:54](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=54) Make the call
- [1:04](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=64) What to remember

[0:00](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=0) **The case.** The service name is `pdf`. The app on the host connects to `127.0.0.1:41001` in the demo. Port `3000` belongs to the container. Your assigned host port may differ. Test generation separately from the queue and the delivery of the message.

## Read the panel

- [0:14](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=14) **Count the running services.** Open Docker on the server. Five services are listed. Four are running. We need the one that belongs to the shop.
- [0:24](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=24) **Locate the pdf row.** Find the PDF row. It says running. The local port on the left forwards to port three thousand inside the container.
- [0:34](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=34) **Follow the local port.** Compare the left side with the address configured in the app. A service can be running while the shop calls the wrong port.

## Check from the command line

[0:44](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=44) On the server, ask for the details of the PDF service. Follow the port mapping from the host to the container. Use the host address from your own service.

```bash
$ sudo cipi docker show pdf
```

[Read the full command reference](https://cipi.sh/docs/docker-services)

## Make the call

[0:54](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=54) **Should the shop connect to port 3000 or 41001?** Pause the video and decide which observation supports your answer.

[1:04](https://cipi.sh/guides/cipi-academy-paneldocker-tour#t=64) **Use 41001 on the host.** The server forwards that local port to 3000 in the container. Try a sample PDF before checking mail.

Try exercise 46 — [Where does the PDF service listen?](https://cipi.sh/guides/cipi-academy-operations-practice#note-46) — or go back to [the learning paths](https://cipi.sh/academy#path).

## Reference docs

- [Docker services](https://cipi.sh/docs/docker-services)
- [Artisan, commands & logs](https://cipi.sh/docs/artisan-logs)
- [Panel overview](https://cipi.sh/docs/gui-overview)

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
