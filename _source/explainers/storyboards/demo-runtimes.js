/* Product demo: Every app type, one server */
bootDemo({
  "kicker": "Demo · Terminal",
  "title": "Every app type, one server",
  "sub": "WordPress, Symfony, Laravel Rust and Laravel Go, side by side.",
  "cta": "cipi.sh/features/runtimes",
  "chapters": [
    {
      "term": "create-wordpress",
      "label": "A WordPress app from Git",
      "short": "WordPress",
      "speed": 1.3,
      "notes": [
        [
          1.2,
          "Classic, Bedrock or Radicle, with zero-downtime releases."
        ]
      ]
    },
    {
      "term": "create-symfony",
      "label": "A Symfony app with PostgreSQL",
      "short": "Symfony",
      "speed": 1.3,
      "notes": [
        [
          1.2,
          "Composer, AssetMapper, Doctrine migrations and Messenger."
        ]
      ]
    },
    {
      "term": "deploy-rust",
      "label": "A Laravel Rust deploy, blue/green",
      "short": "Laravel Rust",
      "speed": 1.35,
      "notes": [
        [
          1.2,
          "Compiled on the server; Nginx moves only once it answers."
        ]
      ]
    },
    {
      "term": "deploy-go",
      "label": "A Laravel Go deploy, blue/green",
      "short": "Laravel Go",
      "speed": 1.35,
      "notes": [
        [
          1.2,
          "go build on deploy, the old binary kept for a rollback."
        ]
      ]
    }
  ]
});
