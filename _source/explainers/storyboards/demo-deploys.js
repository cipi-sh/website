/* Product demo: Deploy, roll back, preview */
bootDemo({
  "kicker": "Demo · Terminal",
  "title": "Deploy, roll back, preview",
  "sub": "Releases, push to deploy, previews per branch and health checks.",
  "cta": "cipi.sh/features/deploys",
  "chapters": [
    {
      "term": "deploy",
      "label": "Deploy, list releases, roll back",
      "short": "Releases",
      "speed": 1.15,
      "notes": [
        [
          1.5,
          "Every release stays on disk: rolling back is instant."
        ]
      ]
    },
    {
      "term": "auto-deploy",
      "label": "A push deploys",
      "short": "Push to deploy",
      "notes": [
        [
          1.0,
          "A signed webhook from GitHub, GitLab, Bitbucket, Gitea, Forgejo or Azure."
        ]
      ]
    },
    {
      "term": "preview-create",
      "label": "The preview of a branch",
      "short": "Previews",
      "speed": 1.25,
      "notes": [
        [
          1.5,
          "A live URL, with its own database, for any branch."
        ]
      ]
    },
    {
      "term": "health",
      "label": "Health checks",
      "short": "Health",
      "notes": [
        [
          1.0,
          "A release that does not answer is rolled back."
        ]
      ]
    }
  ]
});
