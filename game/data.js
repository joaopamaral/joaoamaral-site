// Facts behind the career map: stops, dates, colours and the pull request list. All wording lives in texts.js.
// Career and education come from the public LinkedIn profile.
// Contributions: GitHub search `author:joaopamaral type:pr is:merged is:public -org:Automattic`.
window.PORTFOLIO = {
  player: {
    name: "Joao Amaral",
    site: "https://joaoamaral.blog/",                    // the personal site this game belongs to
    github: "joaopamaral",
    linkedin: "https://www.linkedin.com/in/joaopaamaral"
  },

  // Stops along the road, in chronological order.
  stations: [
    {
      id: "ufmg", kind: "edu", color: "#8c3b3b", years: "2006 – 2011", org: "UFMG"
    },
    {
      id: "chemtech", kind: "work", color: "#2f6f9f", years: "2009 – 2014", org: "Chemtech/Siemens"
    },
    {
      id: "embraer-eng", kind: "work", color: "#1d4e89", years: "2014 – 2019", org: "Embraer"
    },
    {
      id: "puc", kind: "edu", color: "#7a5a1e", years: "2018 – 2020", org: "PUC Minas"
    },
    {
      id: "embraer-ds", kind: "work", color: "#1d4e89", years: "2019 – 2021", org: "Embraer"
    },
    {
      id: "nextroll", kind: "work", color: "#b0562a", years: "2021 – 2022", org: "NextRoll (BairesDev)"
    },
    {
      id: "automattic", kind: "work", color: "#2a7f62", years: "2022 – ", org: "Automattic"
    },
    {
      id: "oss", kind: "oss", color: "#6b4fa0", years: "2023 – ", org: "Open Source"
    }
  ],

  // Milestones found on the road. `after` is the index of the station they follow; their text is in texts.js.
  milestones: [{ after: 1 }, { after: 2 }, { after: 3 }, { after: 4 }],

  // The page refreshes the list below from the public GitHub search API on each visit (cached for a few hours).
  // `projects` says which project a repository belongs to; the first rule that matches wins,
  // and a repository that matches none gets a group of its own.
  contributionSource: {
    query: "author:joaopamaral type:pr is:merged is:public -org:Automattic -user:joaopamaral",
    projects: [
      { name: "Apache Airflow", repo: /^apache\/airflow$/i },
      { name: "OpenMetadata", repo: /^open-metadata\//i },
      { name: "Apache Superset", repo: /^apache\/superset$/i },
      { name: "Meltano", repo: /^meltano\//i },
      { name: "SQLFluff", repo: /^sqlfluff\//i },
      { name: "Singer taps", repo: /\/(tap|target)-/i },
      { name: "sqlalchemy-redshift", repo: /^sqlalchemy-redshift\//i },
      { name: "wp-bench", repo: /\/wp-bench$/i }
    ],
    // The site's "latest projects" list also counts pull requests still open, by the day they were opened.
    // It refreshes from this search; the list is what it shows when GitHub cannot be reached.
    openQuery: "author:joaopamaral type:pr is:open is:public -org:Automattic -user:joaopamaral",
    openRepos: [
      { repo: "apache/superset", date: "2026-11-18" }, { repo: "open-metadata/OpenMetadata", date: "2026-11-10" },
      { repo: "WordPress/wp-bench", date: "2026-10-30" }, { repo: "sqlalchemy-redshift/sqlalchemy-redshift", date: "2026-09-30" },
      { repo: "apache/airflow", date: "2026-08-18" }, { repo: "singer-io/tap-intercom", date: "2026-04-03" }
    ],
    latestProjects: 6                                    // how many projects the list shows, most recent first
  },

  // Merged upstream pull requests, grouped by project. This is the fallback when GitHub cannot be reached,
  // and its titles are kept for the pull requests listed here (GitHub's raw titles are used for new ones).
  contributions: [
    { project: "Apache Airflow", items: [
      { repo: "apache/airflow", n: 42844, date: "2024-10-25", title: "Fix revoke Dag stale permission on airflow < 2.10" },
      { repo: "apache/airflow", n: 41809, date: "2024-08-28", title: "Keep FAB compatibility for versions before 1.3.0 in 2.10" },
      { repo: "apache/airflow", n: 41549, date: "2024-08-20", title: "Keep compatibility with old FAB versions" },
      { repo: "apache/airflow", n: 40703, date: "2024-08-08", title: "Allow set Dag Run resource into Dag Level permission" },
      { repo: "apache/airflow", n: 36800, date: "2024-01-15", title: "Fix airflow-scheduler exiting with code 0 on exceptions" },
      { repo: "apache/airflow", n: 36693, date: "2024-01-15", title: "Fix Callback exception when a removed task is the last one in the task instance list" },
      { repo: "apache/airflow", n: 32051, date: "2023-06-27", title: "Fix LivyHook TypeError exception on session_id log format" }
    ] },
    { project: "OpenMetadata", items: [
      { repo: "open-metadata/OpenMetadata", n: 37501, date: "2026-11-27", title: "Resolve cross-database view lineage via a scoped database-wildcard fallback" },
      { repo: "open-metadata/OpenMetadata", n: 37596, date: "2026-11-23", title: "Restrict the Trino table comments query to the filtered tables" },
      { repo: "open-metadata/OpenMetadata", n: 27111, date: "2026-07-17", title: "Native Elasticsearch vector search support" }
    ] },
    { project: "Apache Superset", items: [
      { repo: "apache/superset", n: 37574, date: "2026-06-17", title: "Check app context before session removal in Celery teardown" },
      { repo: "apache/superset", n: 37582, date: "2026-04-22", title: "Add MariaDB DDL fix for NOCYCLE syntax" }
    ] },
    { project: "Meltano", items: [
      { repo: "meltano/sdk", n: 3040, date: "2025-05-15", title: "Avoid emitting empty state value from target" },
      { repo: "meltano/meltano", n: 9258, date: "2025-05-14", title: "Avoid writing empty state after an invalid STATE message" },
      { repo: "meltano/sdk", n: 2844, date: "2025-01-29", title: "Avoid write empty state" },
      { repo: "meltano/sdk", n: 2243, date: "2024-02-15", title: "Force flattened record according to provided flattened schema" }
    ] },
    { project: "SQLFluff", items: [
      { repo: "sqlfluff/sqlfluff", n: 6382, date: "2024-10-30", title: "Show parse violations when running fix with --show-lint-violations" }
    ] },
    { project: "Singer taps", items: [
      { repo: "leag/tap-zendesk-sell", n: 4, date: "2025-04-25", title: "Add deal unqualified stream and fix some schemas" },
      { repo: "MeltanoLabs/tap-klaviyo", n: 51, date: "2024-02-17", title: "Increase schemas page size" },
      { repo: "MeltanoLabs/tap-klaviyo", n: 49, date: "2024-02-15", title: "Fix profiles schema" },
      { repo: "hotgluexyz/tap-mixpanel", n: 15, date: "2023-12-04", title: "Fix backoff strategy for 429 Too Many Requests" },
      { repo: "singer-io/tap-github", n: 196, date: "2023-06-29", title: "Fix incorrect format of discussion_url field in releases schema" }
    ] }
  ]
};
