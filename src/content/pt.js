// Brazilian Portuguese copy. Same shape as src/content/en.js (a test checks it) and the same facts:
// the text comes from Eridan's reviewed Portuguese resumes (Backend and Plataforma), trimmed to say
// exactly what the English line says. Strings with no Portuguese source are literal translations of
// the English. Source of every string: tasks/v3-copy-review.md (not in git). Do not paraphrase here.

// Google Drive "anyone with the link" URLs of the two Portuguese resumes
// (Eridan-Winckler-Curriculo-Backend.pdf, Eridan-Winckler-Curriculo-Plataforma.pdf). If one is ever
// null, the page links the English resume of the same variant instead (see selectVariant).
export const PT_RESUME = {
  backend: "https://drive.google.com/file/d/1W8j3niRljmbwpr6A0XaRMXGexxY8BNGJ/view?usp=share_link",
  plataforma: "https://drive.google.com/file/d/1Ld2JWAVQvjYuGbpB3wwECLdvxotzVCHF/view?usp=share_link",
};

const pt = {
  meta: {
    title: "Eridan Winckler - Engenheiro de Backend e Plataforma",
    description:
      "Eridan Winckler é engenheiro de backend e plataforma no Brasil e trabalha remotamente (UTC-3) com Java e Spring Boot, integrações ERP, Ansible, Docker, GitLab CI/CD e AWS.",
    ogImageAlt: "Eridan Winckler, Engenheiro de Backend e Plataforma",
    jobTitle: "Engenheiro de Software",
    blogTitle: "Blog - Eridan Winckler",
    blogDescription: "Posts de Eridan Winckler sobre engenharia de software e as ferramentas com que ele trabalha.",
  },

  ui: {
    skipLink: "Pular para o conteúdo",
    nav: {
      label: "Principal",
      menu: "Menu",
      logoAlt: "Eridan Winckler, início",
      links: {
        about: "Sobre",
        experience: "Experiência",
        skills: "Habilidades",
        education: "Formação",
        blog: "Blog",
        contact: "Contato",
      },
      switchLanguage: "English",
      switchCode: "EN",
    },
    header: {
      resume: "Currículo",
      scrollDown: "Rolar até Sobre",
      pauseAnimation: "Pausar animação",
      playAnimation: "Reproduzir animação",
    },
    about: {
      heading: "Sobre mim",
      photoAlt: "Eridan Winckler",
      contactHeading: "Dados de contato",
      downloadResume: "Baixar currículo",
    },
    experience: { heading: "Experiência" },
    skills: { heading: "Habilidades", coreHeading: "Principais habilidades", groupsHeading: "Também trabalhei com" },
    education: {
      heading: "Formação e Certificações",
      education: "Formação",
      certifications: "Certificações",
    },
    contact: { heading: "Contato", email: "Envie um e-mail" },
    footer: { backToTop: "Voltar ao topo" },
    blog: {
      heading: "Blog",
      latestHeading: "Últimos posts",
      seeAll: "Ver todos os posts",
      allPosts: "Todos os posts",
      readingTime: "{minutes} min de leitura",
      draft: "Rascunho",
      inEnglish: "em inglês",
      discuss: "Comentar no LinkedIn",
      readInOther: "Ler em inglês",
      empty: "Nenhum post ainda.",
      feedTitle: "Blog de Eridan Winckler",
    },
  },

  variants: {
    default: {
      headline:
        "Engenheiro de Backend e Plataforma: Java/Spring Boot, integrações ERP, Ansible, Docker, GitLab CI/CD, AWS",
      intro:
        "Engenheiro de backend e plataforma no Brasil, com mais de quatro anos de desenvolvimento profissional em Java e Spring Boot (desde jun 2022) em um time norte-americano 100% remoto.",
      highlights: [
        "Desenvolve plataformas de gestão de conteúdo corporativo (ECM, ELO Digital Office) e de integração ERP, e a automação que as provisiona, implanta e publica (Ansible, Docker, GitLab CI/CD, AWS).",
        "Transformou uma configuração de servidor de ~50 passos em uma única execução Ansible.",
        "Elaborou a recomendação de CI/CD, adotada em maio de 2026, que está migrando a empresa do Jenkins para o GitLab.",
        "Entrega projetos de cliente de ponta a ponta, da instalação em VM limpa à resposta a incidentes em produção.",
        "Documenta por padrão para a passagem de conhecimento (65 páginas no Confluence, 22 registros de decisão).",
      ],
    },
    backend: {
      headline:
        "Engenheiro Backend | Java 17/21, Spring Boot, APIs REST, Integrações ERP, Docker, AWS",
      intro:
        "Engenheiro backend no Brasil, com mais de quatro anos de desenvolvimento profissional em Java e Spring Boot (desde jun 2022) em um time norte-americano 100% remoto.",
      highlights: [
        "Desenvolve serviços Java/Spring Boot, incluindo um serviço de sincronização testado com Testcontainers que alimenta uma base de conhecimento AWS Bedrock.",
        "Mantém integrações com APIs REST entre a gestão de conteúdo corporativo (ECM, ELO Digital Office) e plataformas ERP/SaaS (Business Central, QuickBooks Online, SAP Business One, DocuSign).",
        "Desenvolve a automação que provisiona, implanta e publica a plataforma (Ansible, Docker, GitLab CI/CD, AWS).",
        "Elaborou a recomendação de CI/CD, adotada em maio de 2026, que está migrando a empresa do Jenkins para o GitLab.",
        "Entrega projetos de cliente de ponta a ponta, da instalação em VM limpa à resposta a incidentes em produção.",
        "Documenta por padrão para a passagem de conhecimento (65 páginas no Confluence, 22 registros de decisão).",
      ],
    },
    platform: {
      headline:
        "Engenheiro de Plataforma e DevOps | Ansible (IaC), GitLab CI/CD, Docker, AWS, Linux, Bash, Java",
      intro:
        "Engenheiro de plataforma e backend no Brasil, em um time norte-americano 100% remoto (desde jun 2022), com mais de quatro anos de desenvolvimento profissional em Java e Spring Boot.",
      highlights: [
        "Automatiza o provisionamento, o deploy e o release de plataformas de gestão de conteúdo corporativo (ECM, ELO Digital Office) e de integração ERP: infraestrutura como código com Ansible, pipelines GitLab CI/CD, Docker, administração Linux e AWS.",
        "Transformou uma configuração de servidor de ~50 passos em uma única execução Ansible.",
        "Elaborou a recomendação de CI/CD, adotada em maio de 2026, que está migrando a empresa do Jenkins para o GitLab.",
        "Entrega projetos de cliente de ponta a ponta, da instalação em VM limpa à resposta a incidentes em produção.",
        "Documenta por padrão para a passagem de conhecimento (65 páginas no Confluence, 22 registros de decisão).",
      ],
    },
  },

  content: {
    name: "Eridan Winckler",
    location: "Brasil | Remoto, UTC-3, com sobreposição ao horário comercial da Costa Leste dos EUA",
    contactLocation: "Brasil, remoto (UTC-3)",
    experience: {
      employer: "Ovitas Inc.",
      employerLocation: "Burlington, MA, EUA (100% remoto)",
      roles: [
        {
          title: "Engenheiro de Software",
          dates: "jun 2024 - atual",
          bullets: [
            "Substituí uma configuração manual de ambiente de ~50 passos por um sistema de provisionamento Ansible com 13 roles (gestão de configuração e administração Linux como código) que leva uma VM Linux limpa na AWS a uma plataforma ECM e de integração funcional em uma única execução, com um playbook final de ~60 verificações; distribuído como imagem Docker, sem exigir Ansible, Java ou Python locais. Reconstruí a ferramenta de deploy que ele executa como um orquestrador de fases modular e reexecutável.",
            "Elaborei a recomendação de CI/CD que definiu a migração da empresa do Jenkins para o GitLab (adotada em maio de 2026); registrei o primeiro GitLab runner da empresa e entreguei seus três primeiros pipelines: sincronização da configuração de ambientes, sincronização de schema por sprint e build/publicação de pacotes com detecção de drift. Assumi a engenharia de releases: automação em Python que gera notas de release no Confluence a partir das sprints do Jira, mais os gates de versão, documentação e varredura de segurança.",
            "Desenvolvi um serviço de sincronização de dados mestre em Java 17 / Spring Boot que replica dados do SQL Server (alimentados pelo SAP) em JSON para uma base de conhecimento AWS Bedrock: somente leitura no schema do cliente, recuperação de falhas verificada, ~8.000 linhas/s medidas, 34 testes de integração com Testcontainers.",
            "Desenvolvi sozinho uma stack local da plataforma com um único comando (~11 contêineres Docker atrás de um proxy reverso Apache com TLS, no ar em ~25 minutos em um laptop), criada para acabar com a disputa por VMs de desenvolvimento compartilhadas acessíveis só por VPN; seus perfis por cliente reproduzem o ambiente de um cliente específico sem mudanças de código.",
            "Mantive e evoluí integrações com APIs REST de terceiros em plataformas ERP/SaaS: Dynamics 365 Business Central (OAuth2, sincronização incremental via OData), QuickBooks Online, SAP Business One, DocuSign e publicação no WordPress.",
          ],
        },
        {
          title: "Engenheiro de Software Júnior",
          dates: "jun 2022 - jun 2024",
          bullets: [
            "Eliminei uma classe inteira de erros de concorrência (ConcurrentModificationException por conexões SDK multi-thread em plugins) ao projetar um wrapper de conexão Java compartilhado e refatorar 283 arquivos em todos os módulos e plugins de uma grande plataforma Java multimódulo.",
            "Substituí etapas manuais de deploy pela primeira ferramenta de deploy em Java da plataforma (ServiceManager, geração e comparação de keystores, geração de YAML com backups automáticos; 83 arquivos), ainda em uso hoje como fase do sistema de provisionamento Ansible.",
            "Tornei o Docker o modelo padrão de deploy dos serviços de integração Java: conteinerizei os serviços e conduzi a adoção, documentada em um programa de 14 páginas.",
          ],
        },
      ],
    },
    // The eight skills Eridan leads with, in this order (shown as plain tags, no ratings).
    coreSkills: ["Java", "Spring Boot", "GitLab CI/CD", "Linux", "Docker", "Ansible", "AWS", "SQL"],
    skillGroups: [
      {
        label: "Linguagens de Programação",
        items: "Java 21, Java 17, Python, JavaScript, TypeScript, Bash, SQL",
      },
      {
        label: "Backend",
        items:
          "Spring Boot, Spring WebFlux (WebClient), R2DBC, APIs REST, OAuth2, webhooks, plugins OSGi, Apache Tomcat, Maven, Gradle, microsserviços",
      },
      {
        label: "DevOps e CI/CD",
        items:
          "Ansible (gestão de configuração, infraestrutura como código), GitLab CI/CD, Jenkins, Docker, Docker Compose, Git, YAML, configuração como código, Windows Server e contêineres Windows",
      },
      {
        label: "Cloud e Infraestrutura",
        items:
          "AWS (EC2, S3, CloudWatch, Lambda, bases de conhecimento Bedrock), administração Linux (Amazon Linux 2023, Ubuntu), Apache HTTP Server (proxy reverso), TLS/SSL, Certbot/Let's Encrypt",
      },
      {
        label: "Bancos de Dados e Busca",
        items: "PostgreSQL, Microsoft SQL Server, MySQL, DynamoDB, Elasticsearch",
      },
      {
        label: "Ferramentas de IA",
        items:
          "Desenvolvimento de servidores Model Context Protocol (MCP), comandos personalizados do Claude Code, OpenAI API",
      },
      {
        label: "Testes, Processos e Documentação",
        items:
          "Testes unitários e de integração (JUnit, Testcontainers), testes de mutação, Agile/Scrum, Jira, Confluence, MkDocs, gestão de segredos (Jasypt, 1Password)",
      },
    ],
    education: [
      {
        school: "Uninter International",
        course: "Bacharelado em Engenharia de Software",
        years: "2022",
        description:
          "Bacharelado que cobre os princípios da engenharia de software e todo o ciclo de vida do desenvolvimento de software.",
      },
      {
        school: "Pontifícia Universidade Católica do Paraná (PUCPR)",
        course: "Estudos em Direito",
        years: "2008 - 2013",
      },
    ],
    certifications: [
      {
        title: "Model Context Protocol",
        issuer: "Anthropic Academy",
        date: "Concluído em abr 2026",
        url: "https://verify.skilljar.com/c/dxo6ua4davyk",
      },
      {
        title: "Claude Code in Action",
        issuer: "Anthropic Academy",
        date: "Concluído em abr 2026",
        url: "https://verify.skilljar.com/c/jvr3656mcjmz",
      },
      {
        title: "Building with the Claude API",
        issuer: "Anthropic Academy",
        date: "Concluído em abr 2026",
        url: "https://verify.skilljar.com/c/tbfctmq6tqe9",
      },
      {
        title: "Agent Skills",
        issuer: "Anthropic Academy",
        date: "Concluído em mar 2026",
        url: "https://verify.skilljar.com/c/86mxkd2hz57a",
      },
    ],
    contactText: "A melhor forma de falar comigo é por e-mail ou pelo LinkedIn.",
  },

  // Same keys as en.resumeUrls. `default` is the Backend resume (the Portuguese default variant).
  resumeUrls: {
    default: PT_RESUME.backend,
    backend: PT_RESUME.backend,
    platform: PT_RESUME.plataforma,
  },
};

export default pt;
