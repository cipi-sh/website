# Deploy notifications

> Get notified about every successful or failed deploy on Slack, Telegram, email or a webhook, with app, branch, commit, author, duration and health verdict.

URL: https://cipi.sh/docs/deploy-notifications · Last updated: 2026-11-28 · Section: Deploy

Know about every deploy, success or failure, without watching logs. The simplest way is the server itself: it notifies for **every** trigger, webhook deploys included, on every channel that takes them.

## From the server (recommended)

```bash
$ sudo cipi notification add slack ops --url=https://hooks.slack.com/services/…
$ sudo cipi notification add telegram team --token=<bot-token> --chat-id=<chat-id>
$ sudo cipi notification test
$ sudo cipi notification events team deploy   # only deploys to the team's chat
```

| Event | Sent when |
| --- | --- |
| `deploy_success` | After the post-deploy health check passes |
| `deploy_fail` | The deploy failed; the live release is unchanged |
| `deploy_rollback` | A rollback ran (manual or automatic) |

Messages include app, branch, release, commit and author, duration and health verdict — for a deploy through the Git webhook too: the branch and the commit are read from the recipe and the release. The time is in the server's time zone, or in the one you choose, and the server can go by a name of yours: [the server's name and the time zone](https://cipi.sh/docs/notifications#written). With the [page cache](https://cipi.sh/docs/page-cache) on, the message also says how many cached pages the deploy emptied. Channels: email (SMTP, Resend, SES), Slack, Discord, Mattermost, Google Chat, Telegram, ntfy, Pushover, signed webhook. See [Notifications](https://cipi.sh/docs/notifications).

## From CI

When the message should come from the pipeline (with the CI run link), add a step after `sudo cipi deploy`:

```yaml
# GitHub Actions, after the deploy step
      - name: Notify Slack
        if: always()
        run: |
          STATUS=${{ job.status == 'success' && '✅ deployed' || '❌ FAILED' }}
          curl -s -X POST "${{ secrets.SLACK_WEBHOOK_URL }}" -H 'Content-Type: application/json' \
            -d "{\"text\":\"*myapp* $STATUS · ${{ github.ref_name }} by ${{ github.actor }}\"}"
```

```yaml
# GitLab CI
deploy:
  script:
    - ssh cipi@$SERVER_HOST "sudo cipi deploy myapp" && R="✅ deployed" || R="❌ FAILED"
    - curl -s "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" -d chat_id="$TELEGRAM_CHAT_ID" -d text="myapp $R on $CI_COMMIT_REF_NAME"
    - '[ "$R" = "✅ deployed" ] || exit 1'   # a failed deploy published nothing: no rollback needed
```

> [!TIP]
> Telegram chat ID: add the bot to the group, open `https://api.telegram.org/bot<TOKEN>/getUpdates` and read `chat.id`.

---

Index of every page: https://cipi.sh/llms.txt · Everything in one file: https://cipi.sh/llms-full.txt · Source: https://github.com/cipi-sh/cipi (MIT)
