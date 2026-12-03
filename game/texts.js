// Every piece of text on the site, in one place. Each entry is an { en, pt } pair; English is the default.
// A plain string (a year, a place name) is shown as is in both languages.
// Edit the wording here: nothing else needs to change. Keep the keys and the {placeholders} as they are.
window.TEXTS = {
  // Line under the name at the top of the page.
  headline: {
    en: "Senior Data Engineer. Data platforms: orchestration, ELT, metadata and lineage.",
    pt: "Engenheiro de Dados Sênior. Plataformas de dados: orquestração, ELT, metadados e linhagem."
  },

  // Title shown before the first stop.
  startTitle: {
    en: "Newcomer",
    pt: "Novato"
  },

  // One entry per stop on the map, in the order they are visited.
  //   role    what is shown next to the organisation name
  //   title   the level title the player gets after this stop
  //   skills  skill names added to the inventory (same in both languages)
  //   greet   first line the person at the door says
  //   bullets the lines that follow, also shown in the side panel (`gameOnly: true` marks a line that only makes sense inside the game)
  stations: {
    ufmg: {
      role: {
        en: "BSc, Control and Automation Engineering",
        pt: "Graduação em Engenharia de Controle e Automação"
      },
      title: {
        en: "Student",
        pt: "Estudante"
      },
      skills: ["Automation", "Programming"],
      greet: {
        en: "Welcome to UFMG. Five years of control theory, code and automation start here.",
        pt: "Bem-vindo à UFMG. Cinco anos de teoria de controle, código e automação começam aqui."
      },
      bullets: [
        {
          en: "Universidade Federal de Minas Gerais, Belo Horizonte.",
          pt: "Universidade Federal de Minas Gerais, Belo Horizonte."
        },
        {
          en: "Where it started: control systems, programming and automation.",
          pt: "Onde tudo começou: sistemas de controle, programação e automação."
        }
      ]
    },
    chemtech: {
      role: {
        en: "Intern, then Software Development Engineer",
        pt: "Estagiário, depois Engenheiro de Desenvolvimento de Software"
      },
      title: {
        en: "Software Engineer",
        pt: "Engenheiro de Software"
      },
      skills: ["MES", "PIMS", "ITIL", "Requirements"],
      greet: {
        en: "Chemtech (a Siemens Company). We deliver engineering projects for mining, oil and gas, and other industries.",
        pt: "Chemtech (a Siemens Company). Desenvolvemos projetos de engenharia para mineradoras, petrolíferas e outras indústrias."
      },
      bullets: [
        {
          en: "Took part in industrial IT projects: MES and PIMS systems for mining and heavy industry.",
          pt: "Participou de projetos de TI industrial: sistemas MES e PIMS para mineração e indústria pesada."
        },
        {
          en: "Led requirements for the stockyard module of a MES rollout.",
          pt: "Liderou os requisitos do módulo de pátio de estocagem em um rollout de MES."
        },
        {
          en: "Built tools that automated engineering project work.",
          pt: "Criou ferramentas que automatizaram o trabalho de projetos de engenharia."
        },
        {
          en: "Set up ITIL-based governance for an automation team.",
          pt: "Implantou governança baseada em ITIL para um time de automação."
        }
      ]
    },
    "embraer-eng": {
      role: {
        en: "Product Development Engineer",
        pt: "Engenheiro de Desenvolvimento de Produto"
      },
      title: {
        en: "Product Engineer",
        pt: "Engenheiro de Produto"
      },
      skills: ["Optimization", "Simulation", "Python", "Teaching"],
      greet: {
        en: "Embraer, product development. Systems for simulation and technology development.",
        pt: "Embraer, desenvolvimento de produto. Sistemas para simulação e desenvolvimento tecnológico."
      },
      bullets: [
        {
          en: "Optimization model for airline disruption recovery decisions.",
          pt: "Modelo de otimização para decisões de recuperação de disrupções em companhias aéreas."
        },
        {
          en: "Designed a system to support warehouse management decisions.",
          pt: "Concebeu um sistema de apoio a decisões de gestão de armazéns."
        },
        {
          en: "Maintained software that automates aircraft fault tree development.",
          pt: "Manteve o software que automatiza a criação de árvores de falha de aeronaves."
        },
        {
          en: "Taught Python and data analysis to Embraer colleagues.",
          pt: "Deu aulas de Python e análise de dados para colegas da Embraer."
        }
      ]
    },
    puc: {
      role: {
        en: "Specialization, Data Science and Big Data",
        pt: "Especialização em Ciência de Dados e Big Data"
      },
      title: {
        en: "Data Science Specialist",
        pt: "Especialista em Ciência de Dados"
      },
      skills: ["Data Science", "Machine Learning"],
      greet: {
        en: "PUC Minas, evening classes while the day job goes on. Time to turn engineering instinct into data science.",
        pt: "PUC Minas, aulas à noite enquanto o trabalho continua. Hora de transformar instinto de engenharia em ciência de dados."
      },
      bullets: [
        {
          en: "Final project: a model to detect pilot distraction behaviours.",
          pt: "TCC: modelo para detecção de comportamentos de distração de pilotos."
        },
        {
          en: "The turn from engineering software to data.",
          pt: "A virada de software de engenharia para dados."
        }
      ]
    },
    "embraer-ds": {
      role: {
        en: "Data Scientist",
        pt: "Cientista de Dados"
      },
      title: {
        en: "Data Scientist",
        pt: "Cientista de Dados"
      },
      skills: ["Data Governance", "Google Cloud", "Data Catalog"],
      greet: {
        en: "Same company, new desk: the data side of Embraer. Governance first, then the lake.",
        pt: "Mesma empresa, mesa nova: o lado dos dados da Embraer. Primeiro governança, depois o lake."
      },
      bullets: [
        {
          en: "Defined data governance processes following DAMA-DMBOK.",
          pt: "Definiu processos de governança de dados seguindo o DAMA-DMBOK."
        },
        {
          en: "Built and supported a data lake on Google Cloud.",
          pt: "Construiu e sustentou um data lake no Google Cloud."
        },
        {
          en: "Developed data catalog tooling.",
          pt: "Desenvolveu ferramentas de catálogo de dados."
        }
      ]
    },
    nextroll: {
      role: {
        en: "Senior Big Data Engineer",
        pt: "Engenheiro de Big Data Sênior"
      },
      title: {
        en: "Big Data Engineer",
        pt: "Engenheiro de Big Data"
      },
      skills: ["Spark", "Scala", "Hadoop", "Airflow"],
      greet: {
        en: "NextRoll data team. Terabytes arrive every day and the jobs must keep up.",
        pt: "Time de dados da NextRoll. Terabytes chegam todo dia e os jobs precisam acompanhar."
      },
      bullets: [
        {
          en: "ETL jobs processing terabytes of data every day.",
          pt: "Jobs de ETL processando terabytes de dados por dia."
        },
        {
          en: "Migrated Hadoop MapReduce jobs in Java to Spark in Scala.",
          pt: "Migrou jobs Hadoop MapReduce em Java para Spark em Scala."
        },
        {
          en: "Moved batch and EMR orchestration to Airflow.",
          pt: "Levou a orquestração de batches e EMR para o Airflow."
        },
        {
          en: "Interviewed engineering candidates for the data team.",
          pt: "Entrevistou candidatos de engenharia para o time de dados."
        }
      ]
    },
    automattic: {
      role: {
        en: "Senior Data Engineer, data platform",
        pt: "Engenheiro de Dados Sênior, plataforma de dados"
      },
      title: {
        en: "Senior Data Engineer at Automattic",
        pt: "Engenheiro de Dados Sênior na Automattic"
      },
      skills: ["OpenMetadata", "Airflow 3", "Meltano", "Trino", "Iceberg", "AI Agents", "MCP", "Agentic Coding"],
      greet: {
        en: "Automattic, fully remote. The data platform here serves analysts, scientists and AI agents.",
        pt: "Automattic, totalmente remota. A plataforma de dados daqui atende analistas, cientistas e agentes de IA."
      },
      bullets: [
        {
          en: "Orchestration, ELT, metadata and BI for the company data lake.",
          pt: "Orquestração, ELT, metadados e BI para o data lake da empresa."
        },
        {
          en: "Led the company-wide data catalog on OpenMetadata: 33k assets with lineage.",
          pt: "Liderou o catálogo de dados da empresa em OpenMetadata: 33 mil ativos com linhagem."
        },
        {
          en: "Led the Apache Airflow 3 migration.",
          pt: "Liderou a migração para o Apache Airflow 3."
        },
        {
          en: "Built the ELT platform on Meltano; maintains about 15 open source taps and targets.",
          pt: "Construiu a plataforma de ELT em Meltano; mantém cerca de 15 taps e targets open source."
        },
        {
          gameOnly: true,
          en: "Where AI agents joined the daily work: talk to the robot outside for the details.",
          pt: "Onde os agentes de IA entraram no dia a dia: fale com o robô lá fora para os detalhes."
        }
      ]
    },
    oss: {
      role: {
        en: "Upstream contributor",
        pt: "Contribuidor upstream"
      },
      title: {
        en: "Senior Data Engineer at Automattic",
        pt: "Engenheiro de Dados Sênior na Automattic"
      },
      skills: ["Upstream PRs"],
      greet: {
        en: "Open source, right next door to the day job. When a fix belongs upstream, it goes upstream.",
        pt: "Open source, bem ao lado do trabalho. Quando a correção pertence ao upstream, ela vai para o upstream."
      },
      bullets: [
        {
          en: "Fixes go upstream when they belong there, not in a fork.",
          pt: "Correções vão para o upstream quando o lugar delas é lá, não em um fork."
        },
        {
          en: "Merged pull requests in Apache Airflow, Apache Superset, OpenMetadata, Meltano and SQLFluff.",
          pt: "Pull requests mergeados em Apache Airflow, Apache Superset, OpenMetadata, Meltano e SQLFluff."
        },
        {
          gameOnly: true,
          en: "Open the panel next to this house to see them by project. The full list is also below the map.",
          pt: "Abra o painel ao lado desta casa para ver por projeto. A lista completa também está abaixo do mapa."
        }
      ]
    }
  },

  // What the robot next to the Automattic building says: the AI work. One entry per line of dialogue.
  ai: {
    title: {
      en: "AI at work",
      pt: "IA no trabalho"
    },
    items: [
      {
        en: "Native vector search for the OpenMetadata catalog on Elasticsearch, merged upstream: the base for semantic search over data assets.",
        pt: "Busca vetorial nativa para o catálogo OpenMetadata no Elasticsearch, mergeada upstream: a base da busca semântica sobre ativos de dados."
      },
      {
        en: "Opened the data platform to AI agents through MCP servers: catalog, orchestration, BI and SQL.",
        pt: "Abriu a plataforma de dados a agentes de IA por servidores MCP: catálogo, orquestração, BI e SQL."
      },
      {
        en: "Helped write the instructions and workflows that let coding agents develop and test data transformations in the team repository.",
        pt: "Ajudou a escrever as instruções e fluxos que permitem a agentes de código desenvolver e testar transformações de dados no repositório do time."
      },
      {
        en: "Wrote instructions for agents to optimise Spark queries from the execution plan and the run history.",
        pt: "Escreveu instruções para agentes otimizarem queries Spark com base no plano e no histórico de execução."
      },
      {
        en: "Built an environment where AI agents prototype interactive interfaces and dashboards, connected to the data and its context.",
        pt: "Desenvolveu um ambiente para prototipação de interfaces e dashboards interativos por agentes de IA, integrado aos dados e ao contexto."
      }
    ]
  },

  // Chests found on the road, in map order. `skills` are added to the inventory when the chest is opened.
  milestones: [
    {
      year: {
        en: "Chemtech years",
        pt: "Época Chemtech"
      },
      title: {
        en: "Published paper",
        pt: "Artigo publicado"
      },
      text: {
        en: "Custom tools for engineering project automation, at the ABM industrial automation and IT seminar.",
        pt: "Ferramentas customizadas para automação de projetos, no Seminário de Automação e TI Industrial da ABM."
      },
      skills: ["Publication"]
    },
    {
      year: "2018",
      title: {
        en: "ICAS congress volunteer",
        pt: "Voluntário no congresso ICAS"
      },
      text: {
        en: "Local secretariat of the 31st ICAS congress; coordinated the media desk.",
        pt: "Secretaria local do 31º congresso ICAS; coordenou o media desk."
      },
      skills: ["Community"]
    },
    {
      year: "2019",
      title: {
        en: "Udacity scholarships",
        pt: "Bolsas da Udacity"
      },
      text: {
        en: "Deep Learning and Deep Reinforcement Learning nanodegrees, on Facebook and Udacity scholarships.",
        pt: "Nanodegrees de Deep Learning e Deep Reinforcement Learning, com bolsas do Facebook e da Udacity."
      },
      skills: ["Deep Learning"]
    },
    {
      year: "2021",
      title: {
        en: "Patent issued",
        pt: "Patente concedida"
      },
      text: {
        en: "Co-inventor of Multi-Echelon Global Network Analysis, a logistics optimization method (BR2019000040).",
        pt: "Coinventor de Multi-Echelon Global Network Analysis, um método de otimização logística (BR2019000040)."
      },
      skills: ["Innovation"]
    }
  ],

  // Captions above the scenery, by scenery type.
  labels: {
    serra: "Serra do Curral",
    church: "Igrejinha da Pampulha",
    plant: "MES · PIMS",
    pool: {
      en: "Data lake → ads",
      pt: "Data lake → anúncios"
    },
    ai: {
      en: "AI agents · MCP",
      pt: "Agentes de IA · MCP"
    }
  },

  // Product names on the signpost next to the Automattic building, with the sign colour.
  brands: [["WordPress.com", "#3858e9"], ["WooCommerce", "#7f54b3"], ["Tumblr", "#001935"], ["Jetpack", "#069e08"]],

  // The site around the game (the pages built by tools/build.js).
  site: {
    hello: {
      en: "Hi, I'm Joao.",
      pt: "Oi, eu sou o Joao."
    },
    kicker: {
      en: "Senior Data Engineer · Automattic",
      pt: "Engenheiro de Dados Sênior · Automattic"
    },
    about: {
      en: "I build data platforms: the orchestration, ELT, metadata and lineage that analysts, scientists and AI agents rely on.",
      pt: "Construo plataformas de dados: a orquestração, o ELT, os metadados e a linhagem de que analistas, cientistas e agentes de IA dependem."
    },
    play: {
      en: "Play my career",
      pt: "Jogue a minha carreira"
    },
    playSub: {
      en: "A small RPG: walk from university to today.",
      pt: "Um pequeno RPG: caminhe da universidade até hoje."
    },
    read: {
      en: "About me",
      pt: "Sobre mim"
    },
    // The About page: a few paragraphs in the first person. The career itself is in the game and on LinkedIn.
    bio: [
      {
        en: "I'm a data engineer. I studied control and automation engineering in Belo Horizonte, wrote industrial software for the mining industry, and then spent years at Embraer, where engineering software slowly turned into data work.",
        pt: "Sou engenheiro de dados. Estudei engenharia de controle e automação em Belo Horizonte, escrevi software industrial para a indústria de mineração e depois passei anos na Embraer, onde o software de engenharia foi virando trabalho com dados."
      },
      {
        en: "Today I work on the data platform at Automattic: orchestration, ELT, metadata and lineage. Over these years I have contributed to a lot of open source projects, fixing bugs we ran into and building new features that are now available to everyone.",
        pt: "Hoje trabalho na plataforma de dados da Automattic: orquestração, ELT, metadados e linhagem. Nesses anos contribuí com vários projetos open source, corrigindo bugs que encontramos e desenvolvendo novas funcionalidades que ficam disponíveis para todos."
      },
      {
        en: "The short version of my career is a game you can play. The long version is on LinkedIn.",
        pt: "A versão curta da minha carreira é um jogo que você pode jogar. A versão longa está no LinkedIn."
      }
    ],
    linkedinFull: {
      en: "Full career on LinkedIn",
      pt: "Carreira completa no LinkedIn"
    },
    navOss: {
      en: "Open source",
      pt: "Open source"
    },
    navWriting: {
      en: "Writing",
      pt: "Artigos"
    },
    aiTitle: {
      en: "Working with AI agents",
      pt: "Trabalhando com agentes de IA"
    },
    ossLead: {
      en: "When a fix belongs upstream, it goes upstream. Merged pull requests, straight from GitHub.",
      pt: "Quando a correção pertence ao upstream, ela vai para o upstream. Pull requests mergeados, direto do GitHub."
    },
    ossCount: {
      en: "Merged pull requests",
      pt: "Pull requests mergeados"
    },
    ossProjects: {
      en: "Latest projects I contributed to",
      pt: "Últimos projetos com que contribuí"
    },
    writingTitle: {
      en: "Writing",
      pt: "Artigos"
    },
    writingSoon: {
      en: "More on the way: articles on the contributions that taught me the most.",
      pt: "Mais a caminho: artigos sobre as contribuições que mais me ensinaram."
    },
    // Articles shown on the home page, newest first. `title` stays in the language it was published in.
    posts: [
      {
        url: "https://data.blog/2026/05/08/bringing-metadata-to-life-at-automattic-with-openmetadata/",
        where: "data.blog",
        date: "2026-05-08",
        title: "Bringing Metadata to Life at Automattic with OpenMetadata",
        summary: {
          en: "Why we chose OpenMetadata to bring tables, dashboards, owners, quality checks and lineage into one catalog, why AI agents need that metadata, and how we keep 33k+ assets fresh.",
          pt: "Por que escolhemos o OpenMetadata para reunir tabelas, dashboards, donos, checagens de qualidade e linhagem em um só catálogo, por que agentes de IA precisam desses metadados e como mantemos mais de 33 mil ativos atualizados."
        }
      }
    ],
    readPost: {
      en: "Read the article",
      pt: "Ler o artigo"
    },
    navAbout: {
      en: "About",
      pt: "Sobre"
    },
    aboutTitle: {
      en: "About me",
      pt: "Sobre mim"
    },
    ossAll: {
      en: "See every pull request",
      pt: "Ver todos os pull requests"
    },
    ossLatest: {
      en: "Latest merged",
      pt: "Últimos mergeados"
    },
    powered: {
      en: "Proudly powered by WordPress",
      pt: "Orgulhosamente mantido com WordPress"
    },
    backHome: {
      en: "Home",
      pt: "Início"
    },
    contactTitle: {
      en: "Say hello",
      pt: "Diga olá"
    },
    gameTitle: {
      en: "Career RPG",
      pt: "RPG da carreira"
    },
    gameHint: {
      en: "Arrow keys or WASD to walk, E to talk, or just tap.",
      pt: "Setas ou WASD para andar, E para conversar, ou só toque."
    },
    gameClose: {
      en: "Close",
      pt: "Fechar"
    },
    gameNewTab: {
      en: "Open in a new tab",
      pt: "Abrir em nova aba"
    },
    otherLang: {
      en: "Português",
      pt: "English"
    },
    milestone: {
      en: "Milestone",
      pt: "Marco"
    }
  },

  // Interface: buttons, hints, the title and ending screens, section headings.
  ui: {
    intro: {
      en: "Explore the map from university to today. Arrow keys / WASD to walk; E, Space or Enter to talk; or just tap. Each gate opens after you talk to everyone in that area. Press I for the inventory.",
      pt: "Explore o mapa da universidade até hoje. Setas / WASD para andar; E, Espaço ou Enter para conversar; ou só toque. Cada portão abre depois de conversar com todos daquela área. Aperte I para o inventário."
    },
    titleSub: {
      en: "A career RPG: from university to today",
      pt: "Um RPG de carreira: da universidade até hoje"
    },
    howTitle: {
      en: "HOW TO PLAY",
      pt: "COMO JOGAR"
    },
    keyGoal: {
      en: "Goal",
      pt: "Objetivo"
    },
    howWalk: {
      en: "Walk around the map (or tap where you want to go)",
      pt: "Ande pelo mapa (ou toque aonde quer ir)"
    },
    howTalk: {
      en: "Talk to people, open chests, read the panel",
      pt: "Converse com as pessoas, abra baús, leia o painel"
    },
    howInv: {
      en: "Open the inventory: experiences and skills earned",
      pt: "Abra o inventário: experiências e habilidades ganhas"
    },
    howGoal: {
      en: "Talk to everyone in an area to open the gate to the next one",
      pt: "Converse com todos da área para abrir o portão da próxima"
    },
    titleStart: {
      en: "E · Start",
      pt: "E · Começar"
    },
    titleContinue: {
      en: "E · Continue",
      pt: "E · Continuar"
    },
    titleLang: {
      en: "Prefere português? Use o botão \"Português\" acima do jogo.",
      pt: "Prefer English? Use the \"English\" button above the game."
    },
    endTitle: {
      en: "GAME COMPLETE!",
      pt: "JOGO ZERADO!"
    },
    endSub: {
      en: "From university to today: every stop visited.",
      pt: "Da universidade até hoje: todas as paradas visitadas."
    },
    endChests: {
      en: "Chests still closed: {n}. Go back for them.",
      pt: "Baús ainda fechados: {n}. Volte para buscá-los."
    },
    endAll: {
      en: "Every chest opened. 100%.",
      pt: "Todos os baús abertos. 100%."
    },
    endOss: {
      en: "O · Contributions",
      pt: "O · Contribuições"
    },
    endLinkedin: {
      en: "L · LinkedIn",
      pt: "L · LinkedIn"
    },
    endGithub: {
      en: "G · GitHub",
      pt: "G · GitHub"
    },
    endKeep: {
      en: "E · Keep exploring",
      pt: "E · Continuar explorando"
    },
    hudExp: {
      en: "Experiences",
      pt: "Experiências"
    },
    hudChests: {
      en: "Chests",
      pt: "Baús"
    },
    invTitle: {
      en: "Inventory",
      pt: "Inventário"
    },
    invClose: {
      en: "I / Esc / tap to close",
      pt: "I / Esc / toque para fechar"
    },
    level: {
      en: "Lv",
      pt: "Nv"
    },
    questLabel: {
      en: "Quest",
      pt: "Missão"
    },
    skillsLabel: {
      en: "Skills",
      pt: "Habilidades"
    },
    lastLabel: {
      en: "Last read",
      pt: "Última leitura"
    },
    noSkills: {
      en: "None yet.",
      pt: "Nenhuma ainda."
    },
    empty: {
      en: "Nothing yet. Talk to the person in front of the university.",
      pt: "Nada ainda. Converse com a pessoa em frente à universidade."
    },
    questFind: {
      en: "Find {who} and talk to them.",
      pt: "Encontre {who} e converse."
    },
    finalGate: {
      en: "the end of the game",
      pt: "o final do jogo"
    },
    exitLabel: {
      en: "FINISH",
      pt: "FIM"
    },
    questExit: {
      en: "Go through the golden gate at the end of the road to finish.",
      pt: "Passe pelo portão dourado no fim da estrada para terminar."
    },
    questDone: {
      en: "Complete. You reached the present.",
      pt: "Completa. Você chegou ao presente."
    },
    doneLink: {
      en: "See the open source contributions",
      pt: "Ver as contribuições open source"
    },
    reward: {
      en: "+{xp} XP. New skills: {skills}.",
      pt: "+{xp} XP. Novas habilidades: {skills}."
    },
    rewardTitle: {
      en: "New title: {title}.",
      pt: "Novo título: {title}."
    },
    gateOpen: {
      en: "The gate to {org} is now open.",
      pt: "O portão para {org} está aberto."
    },
    contribHint: {
      en: "Click or tap a pull request to open it on GitHub.  ← → change project.",
      pt: "Clique ou toque em um pull request para abrir no GitHub.  ← → troca de projeto."
    },
    contribClose: {
      en: "Esc · Close",
      pt: "Esc · Fechar"
    },
    panelLabel: {
      en: "Contributions made",
      pt: "Contribuições realizadas"
    },
    srcLive: {
      en: "Updated from GitHub on this visit.",
      pt: "Atualizado do GitHub nesta visita."
    },
    srcCache: {
      en: "Updated from GitHub in the last few hours.",
      pt: "Atualizado do GitHub nas últimas horas."
    },
    srcSaved: {
      en: "Saved list (GitHub was not reachable).",
      pt: "Lista salva (GitHub indisponível)."
    },
    moreOn: {
      en: "+{n} more on GitHub",
      pt: "+{n} no GitHub"
    },
    contribTitle: {
      en: "Open source contributions (merged PRs)",
      pt: "Contribuições Open Source (PRs mergeados)"
    },
    prs: {
      en: "merged PRs",
      pt: "PRs mergeados"
    },
    prompt: {
      en: "E / tap",
      pt: "E / toque"
    },
    milestone: {
      en: "Milestone",
      pt: "Marco"
    },
    chest: {
      en: "Chest",
      pt: "Baú"
    },
    reset: {
      en: "start over",
      pt: "recomeçar"
    },
    ossTitle: {
      en: "Open source contributions",
      pt: "Contribuições open source"
    },
    ossSub: {
      en: "Pull requests merged upstream, newest first within each project.",
      pt: "Pull requests mergeados upstream, mais recentes primeiro em cada projeto."
    },
    present: {
      en: "present",
      pt: "hoje"
    },
    merged: {
      en: "merged",
      pt: "mergeado em"
    },
    canvas: {
      en: "Top-down role-playing map of a career, from university to today",
      pt: "Mapa de RPG visto de cima de uma carreira, da universidade até hoje"
    },
    siteLink: {
      en: "← Back to joaoamaral.blog",
      pt: "← Voltar para joaoamaral.blog"
    },
    switchTo: {
      en: "Português",
      pt: "English"
    },
    switchLabel: {
      en: "Mudar para português",
      pt: "Switch to English"
    }
  }
};
