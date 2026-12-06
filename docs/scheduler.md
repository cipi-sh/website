# Scheduler & cron

> Every Laravel app runs schedule:run every minute as its own user, with its own PHP version. Turn the scheduler on or off and add cron jobs to the app's crontab.

URL: https://cipi.sh/docs/scheduler · Last updated: 2026-12-06 · Section: Apps

Every Laravel app runs `schedule:run` every minute, as its own user, with its own PHP version. You only turn it on or off.

> [!NOTE]
> Other app types: a [WordPress app](https://cipi.sh/docs/wordpress-apps#cron) runs `wp-cron.php` every minute, a [Laravel Rust](https://cipi.sh/docs/laravel-rust#queue) or [Laravel Go](https://cipi.sh/docs/laravel-go#queue) app its own `schedule:run`, and a [Symfony app](https://cipi.sh/docs/symfony-apps#workers) runs its Scheduler as a worker: `sudo cipi worker add api --queue=scheduler_default`.

```bash
$ sudo cipi schedule status myapp
$ sudo cipi schedule off myapp
$ sudo cipi schedule on myapp
```

## Your own cron jobs

The scheduler lives in the app user's crontab, next to any job you add. Edit it as the app user, so jobs run with the app's permissions:

```bash
$ su - myapp
$ crontab -e
```

```bash
# Laravel scheduler (managed by Cipi, keep it)
* * * * * /usr/bin/php8.6 /home/myapp/current/artisan schedule:run >> /dev/null 2>&1; s=$?; echo "$(date +\%s) $s" 2>/dev/null > /home/myapp/logs/.schedule-last
# your job, every 15 minutes
*/15 * * * * /home/myapp/current/scripts/sync.sh >> /home/myapp/logs/sync.log 2>&1
```

| Rule | Why |
| --- | --- |
| Keep the `schedule:run` line | If removed, `sudo cipi schedule on myapp` puts it back; its end tells [app status](https://cipi.sh/docs/health-checks#app-status) when it last ran |
| Write only inside `/home/myapp` | Jobs have the app's permissions, nothing more |
| Prefer Laravel's scheduler | Jobs stay in code, deployed and versioned with the app |
| Root jobs go in root's crontab | Never give an app more rights than it needs |

## Check it runs

```bash
$ sudo cipi app status myapp      # when schedule:run last ended, and how
$ sudo cipi app artisan myapp schedule:list
$ grep CRON /var/log/syslog | grep myapp | tail -20
```

The end of Cipi's line records when each run ended and its exit code: [`sudo cipi app status`](https://cipi.sh/docs/health-checks#app-status) says *late* when no run ended for longer than it should, and *last run failed* when the last one ended with an error.

## Common problems

| Problem | Fix |
| --- | --- |
| Task never runs | `sudo cipi schedule status myapp`; then `schedule:list` |
| Runs at the wrong time | Server time is UTC: set `->timezone()` |
| Stuck after a crash | Clear the overlap lock: `sudo cipi app artisan myapp schedule:clear-cache` |

## Questions

| Question | Answer |
| --- | --- |
| Do I add the cron line? | No, Cipi adds it for every Laravel app. |
| Full guide? | [Scheduler and cron jobs](https://cipi.sh/guides/laravel-scheduler-cron). |

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
