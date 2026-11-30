# Real-time Laravel with Reverb, on your own domain

> Run Laravel Reverb WebSockets behind your app's own domain and certificate, with Supervisor, Nginx and Echo configured for you. No extra ports, no Pusher bill.

URL: https://cipi.sh/guides/laravel-reverb-websockets · Last updated: 2026-11-23 · By Andrea Pollastri · 2 min read · Category: Laravel

[Laravel Reverb](https://reverb.laravel.com) is Laravel's own WebSocket server. Here you'll add live notifications to an app and run Reverb in production on the same domain and certificate as the app: no Pusher account, no extra port to open, no credentials to invent.

Laravel Reverb:

```console
$ sudo cipi app reverb enable shop
→ Supervisor process, Nginx /app proxy, REVERB_* keys
✓ Reverb enabled on 127.0.0.1:9000
$ sudo cipi deploy shop
✓ Deploy completed (release 135, 52s)
```

## Key ideas, in plain words

| Term | Meaning |
| --- | --- |
| **WebSocket** | A connection the browser keeps open, so the server can push messages |
| **Broadcasting** | Laravel sending an event to connected browsers |
| **Channel** | A named stream: public, private (logged-in users) or presence (who's online) |
| **Echo** | The JavaScript client that listens on channels |
| **Reverb** | The WebSocket server, a long-running process on your server |

## Before you start

- A Laravel app on Cipi with a queue worker running (broadcasts are queued).
- A domain with HTTPS, so browsers connect over `wss://`.

## 1. Add broadcasting to the project

```bash
$ composer require laravel/reverb
$ php artisan install:broadcasting
```

That installs Echo and writes `resources/js/echo.js`. Broadcast an event:

```php
class OrderShipped implements ShouldBroadcast
{
    public function __construct(public Order $order) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel('orders.'.$this->order->user_id)];
    }
}
```

```js
Echo.private(`orders.${userId}`).listen('OrderShipped', (e) => {
    toast(`Order ${e.order.number} shipped`);
});
```

Commit and push.

## 2. Turn Reverb on for the app

```bash
$ sudo cipi app reverb enable shop
$ sudo cipi ssl install shop       # wss:// instead of ws://
$ sudo cipi deploy shop             # Vite bakes VITE_REVERB_* into the bundle
```

1. **Browser** — wss://shop.example.com/app/{key}
   The browser connects to `wss://shop.example.com/app/{key}`, on the app's own domain.
2. **Nginx** — same domain, same certificate
   Nginx proxies only the WebSocket paths, with the app's certificate.
3. **Reverb on 127.0.0.1** — a port in 9000–9099
   Reverb listens locally, on a port between 9000 and 9099.
4. **Supervisor** — shop-reverb, as the app user
   Supervisor runs it as the app's user and restarts it when needed.

Cipi generates the `REVERB_*` credentials once, writes the `VITE_REVERB_*` copies for the front end, and proxies only the WebSocket paths. The stock `echo.js` reads exactly those variables.

## 3. Check it

```bash
$ sudo cipi app reverb status shop
 Reverb: enabled 127.0.0.1:9000
 shop-reverb RUNNING pid 21847, uptime 3 days
 Clients dial: wss://shop.example.com:443/app/3f9c1ab27de40518b6c4
```

Events are broadcast from queued jobs, so keep a [worker or Horizon](https://cipi.sh/guides/laravel-horizon-queues) running.

| Symptom | Fix |
| --- | --- |
| Clients use `ws://` after adding a certificate | Redeploy, so Vite rebuilds the bundle with `wss://` |
| `Missing in .env` in status | Run `enable` again: it fills in missing keys, keeps port and credentials |
| Domain changed | Redeploy so the bundle picks up the new host |

## 4. Keep it in the repository

```yaml
# cipi.yml
workers:
  reverb: true
```

A clone or staging copy gets its own port, credentials and host, never production's.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Console: WebSocket connection failed | Reverb not running: `sudo cipi app reverb status shop` |
| Connects, but no events | No queue worker, or the event isn't `ShouldBroadcast`; check `queue:failed` |
| 403 on `/broadcasting/auth` | User not logged in, or the channel rule in `routes/channels.php` returns false |
| Mixed content blocked | Page on HTTPS, socket on `ws://`: install the certificate, redeploy |
| Works locally, not on the server | `VITE_REVERB_*` baked in at build time: redeploy after changing them |

## Reference docs

- [Reverb WebSockets](https://cipi.sh/docs/reverb)
- [Environment variables](https://cipi.sh/docs/environment)
- [SSL certificates](https://cipi.sh/docs/ssl)
- [Queues & Horizon](https://cipi.sh/docs/workers)

## Questions

### Do I need a separate subdomain or port?

No. Reverb listens on localhost; Nginx proxies `/app` and `/apps` on the app's own domain and certificate.

### How many clients can connect?

Cipi raises the open-file limit to 65,535 for Supervisor and Nginx, so thousands of clients can stay connected on a modest server.

### My app already has routes under /app.

Those paths belong to the WebSocket protocol. Run Reverb for that app on a separate subdomain.

### Does Reverb need Redis?

Not for one server. To run Reverb on several servers behind a load balancer, enable Reverb's Redis scaling so they share messages.

### Why do events arrive late or never?

Broadcasting goes through the queue. If no worker runs, or jobs fail, nothing is sent. Check workers and failed jobs first.

### Can I use it with Livewire?

Yes. Livewire listens to Echo events with `#[On('echo-private:orders.{id},OrderShipped')]`.

### Private channels return 403.

The `/broadcasting/auth` route needs the user logged in and your `routes/channels.php` rule to return true for them.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
