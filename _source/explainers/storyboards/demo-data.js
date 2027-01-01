/* Product demo: Your data, where you want it */
bootDemo({
  "kicker": "Demo · Terminal and panel",
  "title": "Your data, where you want it",
  "sub": "A database on another machine. Queues and cache on Redis.",
  "cta": "cipi.sh/docs/create-app",
  "chapters": [
    {
      "term": "db-elsewhere",
      "label": "An app on a database elsewhere",
      "short": "Elsewhere",
      "speed": 1.2,
      "notes": [
        [
          1.4,
          "Cipi connects first. If the answer is no, nothing is created."
        ]
      ]
    },
    {
      "clip": "elsewhere",
      "label": "The same, from the panel",
      "short": "Panel"
    },
    {
      "term": "worker-redis",
      "label": "The queues on Redis",
      "short": "Queues",
      "speed": 1.1,
      "notes": [
        [
          1.2,
          "The .env and every worker, in one command."
        ]
      ]
    },
    {
      "term": "cache-store",
      "label": "The cache on Redis",
      "short": "Cache",
      "speed": 1.1,
      "notes": [
        [
          1.2,
          "redis, file or database: tried first, then moved."
        ]
      ]
    }
  ]
});
