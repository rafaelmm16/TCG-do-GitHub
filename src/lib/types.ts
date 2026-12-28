export type RarityTier = "common" | "rare" | "epic" | "legendary" | "mythic";

export type ElementType =
  | "Arcano"
  | "Fogo"
  | "Sombra"
  | "Aço"
  | "Éter"
  | "Raio"
  | "Cristal";

export interface LanguageStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface CardSkill {
  name: string;
  cost: number;
  power: string;
  description: string;
  icon: "flame" | "shield" | "zap" | "sparkles" | "code" | "crown" | "git" | "skull";
}

export interface GitHubRawProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  followers: number;
  following: number;
  public_repos: number;
  public_gists: number;
  created_at: string;
}

export interface GitHubRawRepo {
  name: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  size: number;
  pushed_at: string | null;
  topics?: string[];
}

export interface TCGCardMetrics {
  totalStars: number;
  totalForks: number;
  publicRepos: number;
  originalRepos: number;
  followers: number;
  recentCommits: number;
  accountAgeYears: number;
  powerScore: number;
}

export interface TCGCard {
  username: string;
  displayName: string;
  avatarUrl: string;
  profileUrl: string;
  rpgClass: string;
  classSubtitle: string;
  element: ElementType;
  rarity: RarityTier;
  rarityLabel: string;
  manaCost: number;
  level: number;
  atk: number;
  def: number;
  hp: number;
  languages: LanguageStat[];
  skills: [CardSkill, CardSkill];
  flavorText: string;
  serialNumber: string;
  edition: string;
  metrics: TCGCardMetrics;
  isFallbackData?: boolean;
}
