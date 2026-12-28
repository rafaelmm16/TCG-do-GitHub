import type {
  CardSkill,
  ElementType,
  GitHubRawProfile,
  GitHubRawRepo,
  LanguageStat,
  RarityTier,
  TCGCard,
  TCGCardMetrics,
} from "./types";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Rust: "#dea584",
  Go: "#00add8",
  Java: "#b07219",
  "C#": "#178600",
  "C++": "#f34b7d",
  C: "#555555",
  PHP: "#4f5d95",
  Ruby: "#701516",
  Swift: "#f05138",
  Kotlin: "#a97bff",
  Dart: "#00b4ab",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  HTML: "#e34c26",
  CSS: "#663399",
  SCSS: "#c6538c",
  Shell: "#89e051",
  Dockerfile: "#384d54",
  HCL: "#844fba",
  Elixir: "#6e4a7e",
  Scala: "#c22d40",
  Haskell: "#5e5086",
  Lua: "#000080",
  Zig: "#ec915c",
  "Jupyter Notebook": "#da5b0b",
  R: "#198ce7",
  SQL: "#e38c00",
  Nix: "#7e7eff",
  Assembly: "#6e4c13",
  Perl: "#0298c3",
  "Objective-C": "#438eff",
};

const FRONTEND_LANGS = new Set([
  "TypeScript",
  "JavaScript",
  "HTML",
  "CSS",
  "SCSS",
  "Vue",
  "Svelte",
  "Astro",
]);

const BACKEND_LANGS = new Set([
  "Go",
  "Java",
  "C#",
  "Python",
  "Ruby",
  "PHP",
  "Elixir",
  "Scala",
  "Kotlin",
  "Haskell",
  "Clojure",
]);

const SYSTEMS_LANGS = new Set([
  "C",
  "C++",
  "Rust",
  "Assembly",
  "Zig",
  "Makefile",
  "CMake",
]);

const LEGACY_LANGS = new Set([
  "PHP",
  "Perl",
  "Objective-C",
  "COBOL",
  "Fortran",
  "Visual Basic",
  "Delphi",
]);

const DATA_LANGS = new Set([
  "Python",
  "Jupyter Notebook",
  "R",
  "Julia",
  "MATLAB",
  "SQL",
]);

const MOBILE_LANGS = new Set(["Swift", "Kotlin", "Dart", "Objective-C"]);

const CLOUD_LANGS = new Set([
  "HCL",
  "Shell",
  "Dockerfile",
  "Nix",
  "PowerShell",
  "Bicep",
]);

export const RARITY_CONFIG: Record<
  RarityTier,
  {
    label: string;
    stars: number;
    accent: string;
    secondary: string;
    borderGradient: string;
    bgGlow: string;
  }
> = {
  common: {
    label: "Comum",
    stars: 1,
    accent: "#94a3b8",
    secondary: "#cbd5e1",
    borderGradient: "linear-gradient(135deg, #475569, #94a3b8, #334155)",
    bgGlow: "rgba(148, 163, 184, 0.25)",
  },
  rare: {
    label: "Rara",
    stars: 2,
    accent: "#38bdf8",
    secondary: "#818cf8",
    borderGradient: "linear-gradient(135deg, #0284c7, #38bdf8, #6366f1, #0369a1)",
    bgGlow: "rgba(56, 189, 248, 0.35)",
  },
  epic: {
    label: "Épica",
    stars: 3,
    accent: "#c084fc",
    secondary: "#f472b6",
    borderGradient: "linear-gradient(135deg, #7e22ce, #c084fc, #f472b6, #581c87)",
    bgGlow: "rgba(192, 132, 252, 0.42)",
  },
  legendary: {
    label: "Lendária",
    stars: 4,
    accent: "#fbbf24",
    secondary: "#fb7185",
    borderGradient: "linear-gradient(135deg, #b45309, #fde047, #f59e0b, #fb7185, #d97706)",
    bgGlow: "rgba(251, 191, 36, 0.45)",
  },
  mythic: {
    label: "Mítica",
    stars: 5,
    accent: "#34d399",
    secondary: "#f472b6",
    borderGradient:
      "linear-gradient(135deg, #22d3ee, #a855f7, #ec4899, #facc15, #34d399)",
    bgGlow: "rgba(168, 85, 247, 0.55)",
  },
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function computeLanguages(repos: GitHubRawRepo[]): LanguageStat[] {
  const counts = new Map<string, number>();

  for (const repo of repos) {
    if (!repo.language) continue;
    // Give slightly more weight to original repos and starred repos
    const weight = (repo.fork ? 0.5 : 1) + Math.min(repo.stargazers_count, 50) * 0.04;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + weight);
  }

  const total = Array.from(counts.values()).reduce((sum, v) => sum + v, 0);
  if (total === 0) {
    return [
      {
        name: "Markdown",
        count: 1,
        percentage: 100,
        color: "#94a3b8",
      },
    ];
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, count]) => ({
      name,
      count: Math.round(count),
      percentage: Math.max(1, Math.round((count / total) * 100)),
      color: LANGUAGE_COLORS[name] ?? "#a78bfa",
    }));
}

interface ClassDetermination {
  rpgClass: string;
  classSubtitle: string;
  element: ElementType;
}

function determineRpgClass(
  languages: LanguageStat[],
  metrics: TCGCardMetrics,
  bio: string | null
): ClassDetermination {
  const topLang = languages[0]?.name ?? "";
  const secondLang = languages[1]?.name ?? "";
  const bioLower = (bio ?? "").toLowerCase();

  let frontendScore = 0;
  let backendScore = 0;
  let systemsScore = 0;
  let dataScore = 0;
  let mobileScore = 0;
  let cloudScore = 0;
  let legacyScore = 0;

  for (const lang of languages) {
    const w = lang.percentage;
    if (FRONTEND_LANGS.has(lang.name)) frontendScore += w;
    if (BACKEND_LANGS.has(lang.name)) backendScore += w;
    if (SYSTEMS_LANGS.has(lang.name)) systemsScore += w;
    if (DATA_LANGS.has(lang.name)) dataScore += w;
    if (MOBILE_LANGS.has(lang.name)) mobileScore += w;
    if (CLOUD_LANGS.has(lang.name)) cloudScore += w;
    if (LEGACY_LANGS.has(lang.name)) legacyScore += w;
  }

  // Account age & legacy signals
  if (metrics.accountAgeYears >= 10 && (legacyScore >= 20 || SYSTEMS_LANGS.has(topLang))) {
    if (SYSTEMS_LANGS.has(topLang) && metrics.totalStars > 5000) {
      return {
        rpgClass: "Titã do Kernel",
        classSubtitle: "Arquiteto das Camadas Primordiais",
        element: "Aço",
      };
    }
    return {
      rpgClass: "Necromante de Legado",
      classSubtitle: "Invocador de Sistemas Ancestrais",
      element: "Sombra",
    };
  }

  if (legacyScore >= 40 || (metrics.accountAgeYears >= 9 && legacyScore >= 15)) {
    return {
      rpgClass: "Necromante de Legado",
      classSubtitle: "Mestre dos Códigos Imortais",
      element: "Sombra",
    };
  }

  if (metrics.publicRepos <= 3 && metrics.totalStars < 10 && metrics.accountAgeYears < 2) {
    return {
      rpgClass: "Aprendiz do Código",
      classSubtitle: "Viajante da Guilda Open-Source",
      element: "Cristal",
    };
  }

  if (
    bioLower.includes("ai") ||
    bioLower.includes("machine learning") ||
    bioLower.includes("data") ||
    topLang === "Jupyter Notebook" ||
    topLang === "R" ||
    (dataScore >= 55 && topLang === "Python" && secondLang === "Jupyter Notebook")
  ) {
    return {
      rpgClass: "Oráculo dos Dados",
      classSubtitle: "Vidente de Redes e Tensores",
      element: "Éter",
    };
  }

  if (systemsScore >= 45) {
    return {
      rpgClass: "Forjador de Sistemas",
      classSubtitle: "Domador de Memória e Silício",
      element: "Fogo",
    };
  }

  if (mobileScore >= 45) {
    return {
      rpgClass: "Alquimista Mobile",
      classSubtitle: "Artífice de Interfaces Portáteis",
      element: "Raio",
    };
  }

  if (cloudScore >= 35 || bioLower.includes("devops") || bioLower.includes("sre") || bioLower.includes("cloud")) {
    return {
      rpgClass: "Guardião da Nuvem",
      classSubtitle: "Sentinela de Clusters e Containers",
      element: "Éter",
    };
  }

  if (frontendScore >= 30 && backendScore >= 25) {
    return {
      rpgClass: "Paladino Full-Stack",
      classSubtitle: "Equilíbrio entre Pixel e Servidor",
      element: "Cristal",
    };
  }

  if (frontendScore >= 45) {
    return {
      rpgClass: "Arquimago do Frontend",
      classSubtitle: "Tecelão de DOM e Shaders",
      element: "Raio",
    };
  }

  if (backendScore >= 40) {
    return {
      rpgClass: "Mago do Backend",
      classSubtitle: "Conjurador de APIs e Microsserviços",
      element: "Arcano",
    };
  }

  return {
    rpgClass: "Bardo Poliglota",
    classSubtitle: "Explorador de Múltiplas Sintaxes",
    element: "Arcano",
  };
}

function determineRarity(powerScore: number): RarityTier {
  if (powerScore >= 86) return "mythic";
  if (powerScore >= 68) return "legendary";
  if (powerScore >= 48) return "epic";
  if (powerScore >= 26) return "rare";
  return "common";
}

function buildSkills(
  languages: LanguageStat[],
  metrics: TCGCardMetrics,
  rpgClass: string,
  rarity: RarityTier
): [CardSkill, CardSkill] {
  const topLang = languages[0]?.name ?? "Código";
  const secondLang = languages[1]?.name;

  // Primary skill based on main language / class
  const primaryPower = Math.round(35 + metrics.powerScore * 1.15);
  let primarySkill: CardSkill;

  if (rpgClass === "Necromante de Legado") {
    primarySkill = {
      name: "Ressurreição de Produção",
      cost: 3,
      power: `${primaryPower}`,
      description: `Revive um serviço em ${topLang} sem quebrar compatibilidade retroativa.`,
      icon: "skull",
    };
  } else if (rpgClass === "Arquimago do Frontend") {
    primarySkill = {
      name: `Prisma de ${topLang}`,
      cost: 2,
      power: `${primaryPower}`,
      description: "Renderiza 60 FPS instantâneos e cega o oponente com brilho holográfico.",
      icon: "sparkles",
    };
  } else if (rpgClass === "Forjador de Sistemas" || rpgClass === "Titã do Kernel") {
    primarySkill = {
      name: `Golpe Zero-Cost (${topLang})`,
      cost: 3,
      power: `${primaryPower}`,
      description: "Ignora a armadura de garbage collection e causa dano direto em baixo nível.",
      icon: "flame",
    };
  } else if (rpgClass === "Oráculo dos Dados") {
    primarySkill = {
      name: "Inferência Profética",
      cost: 3,
      power: `${primaryPower}`,
      description: `Prevê o próximo movimento inimigo usando modelos em ${topLang}.`,
      icon: "zap",
    };
  } else if (rpgClass === "Mago do Backend") {
    primarySkill = {
      name: `Selo Assíncrono (${topLang})`,
      cost: 2,
      power: `${primaryPower}`,
      description: "Dispara rajada concorrente de requisições com latência sub-milissegundo.",
      icon: "code",
    };
  } else {
    primarySkill = {
      name: `Domínio de ${topLang}`,
      cost: 2,
      power: `${primaryPower}`,
      description: secondLang
        ? `Combina ${topLang} e ${secondLang} em um ataque híbrido implacável.`
        : `Canaliza todo o potencial de ${topLang} em um golpe preciso.`,
      icon: "code",
    };
  }

  // Secondary skill based on standout GitHub metric
  const secondaryPower = Math.round(25 + metrics.powerScore * 0.85);
  let secondarySkill: CardSkill;

  if (metrics.totalStars >= 500) {
    secondarySkill = {
      name: "Supernova Open-Source",
      cost: 4,
      power: `+${Math.min(99, Math.round(Math.log10(metrics.totalStars + 1) * 22))}`,
      description: `Canaliza ${metrics.totalStars.toLocaleString("pt-BR")} estrelas para amplificar o poder da equipe.`,
      icon: "crown",
    };
  } else if (metrics.recentCommits >= 15) {
    secondarySkill = {
      name: "Tempestade de Commits",
      cost: 2,
      power: `${secondaryPower}`,
      description: `Rajada contínua de ${metrics.recentCommits} pushes recentes que acelera o ritmo do duelo.`,
      icon: "git",
    };
  } else if (metrics.accountAgeYears >= 6) {
    secondarySkill = {
      name: "Égide do Veterano",
      cost: 2,
      power: `DEF +${Math.min(40, metrics.accountAgeYears * 4)}`,
      description: `${metrics.accountAgeYears} anos de batalhas no GitHub concedem resistência a bugs críticos.`,
      icon: "shield",
    };
  } else if (metrics.followers >= 50) {
    secondarySkill = {
      name: "Legião de Seguidores",
      cost: 3,
      power: `${secondaryPower}`,
      description: `Convoca ${metrics.followers.toLocaleString("pt-BR")} aliados para reforçar a linha de frente.`,
      icon: "sparkles",
    };
  } else {
    const bonus = rarity === "mythic" || rarity === "legendary" ? 30 : 15;
    secondarySkill = {
      name: "Deploy na Sexta-Feira",
      cost: 1,
      power: `+${bonus}%`,
      description: "Aposta audaciosa: ganha iniciativa máxima no turno atual sem olhar para trás.",
      icon: "zap",
    };
  }

  return [primarySkill, secondarySkill];
}

function buildFlavorText(
  profile: GitHubRawProfile,
  rpgClass: string,
  metrics: TCGCardMetrics
): string {
  if (profile.bio && profile.bio.trim().length > 0) {
    const cleaned = profile.bio.replace(/\s+/g, " ").trim();
    const truncated = cleaned.length > 108 ? `${cleaned.slice(0, 105).trim()}...` : cleaned;
    return `"${truncated}"`;
  }

  const fallbacks = [
    `"Forjado em ${metrics.publicRepos} repositórios, um ${rpgClass} nunca recua diante de um conflito de merge."`,
    `"Onde outros veem stack traces, este ${rpgClass} enxerga runas antigas prontas para compilação."`,
    `"Dizem que seus commits ecoam através das branches desde ${new Date(profile.created_at).getFullYear()}."`,
  ];
  return fallbacks[hashString(profile.login) % fallbacks.length];
}

export function generateTCGCard(
  profile: GitHubRawProfile,
  repos: GitHubRawRepo[],
  recentCommits: number,
  isFallbackData = false
): TCGCard {
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count ?? 0), 0);
  const originalRepos = repos.filter((r) => !r.fork).length;

  const createdYear = new Date(profile.created_at).getFullYear();
  const currentYear = new Date().getFullYear();
  const accountAgeYears = Math.max(1, currentYear - createdYear);

  // Logarithmic power score (0 - 100) so normal devs feel fun & superstars hit Mythic
  const starScore = Math.min(34, Math.log10(totalStars + 1) * 9.5);
  const followerScore = Math.min(26, Math.log10(profile.followers + 1) * 7.5);
  const repoScore = Math.min(18, Math.log10(profile.public_repos + 1) * 9.0);
  const forkScore = Math.min(10, Math.log10(totalForks + 1) * 3.5);
  const commitScore = Math.min(8, Math.log10(recentCommits + 1) * 4.5);
  const ageScore = Math.min(8, accountAgeYears * 0.85);

  const powerScore = clamp(
    Math.round(starScore + followerScore + repoScore + forkScore + commitScore + ageScore),
    8,
    100
  );

  const metrics: TCGCardMetrics = {
    totalStars,
    totalForks,
    publicRepos: profile.public_repos,
    originalRepos,
    followers: profile.followers,
    recentCommits,
    accountAgeYears,
    powerScore,
  };

  const languages = computeLanguages(repos);
  const { rpgClass, classSubtitle, element } = determineRpgClass(
    languages,
    metrics,
    profile.bio
  );
  const rarity = determineRarity(powerScore);
  const rarityLabel = RARITY_CONFIG[rarity].label;

  // RPG stats scaled cleanly for TCG feel (ATK 120-990, DEF 120-990, HP 60-320)
  const rawAtk =
    140 +
    Math.log10(totalStars + 1) * 165 +
    Math.log10(recentCommits + 1) * 95 +
    Math.log10(originalRepos + 1) * 110;
  const rawDef =
    140 +
    Math.log10(profile.followers + 1) * 160 +
    Math.log10(totalForks + 1) * 110 +
    accountAgeYears * 22 +
    Math.log10(profile.public_repos + 1) * 70;

  const atk = clamp(Math.round(rawAtk / 5) * 5, 120, 995);
  const def = clamp(Math.round(rawDef / 5) * 5, 120, 995);
  const hp = clamp(Math.round((60 + powerScore * 2.4) / 10) * 10, 60, 320);
  const level = clamp(Math.round(1 + powerScore * 0.98), 1, 99);
  const manaCost = clamp(Math.round(1 + (powerScore / 100) * 8), 1, 10);

  const skills = buildSkills(languages, metrics, rpgClass, rarity);
  const flavorText = buildFlavorText(profile, rpgClass, metrics);

  const serialNum = String((hashString(profile.login.toLowerCase()) % 8999) + 1000);
  const serialNumber = `GH-${currentYear} #${serialNum}`;
  const edition = rarity === "mythic" ? "1ª Edição Cósmica" : "Edição Gênese";

  return {
    username: profile.login,
    displayName: profile.name?.trim() || profile.login,
    avatarUrl: profile.avatar_url,
    profileUrl: profile.html_url,
    rpgClass,
    classSubtitle,
    element,
    rarity,
    rarityLabel,
    manaCost,
    level,
    atk,
    def,
    hp,
    languages,
    skills,
    flavorText,
    serialNumber,
    edition,
    metrics,
    isFallbackData,
  };
}
