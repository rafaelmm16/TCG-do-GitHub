import { generateTCGCard } from "./tcg-engine";
import type { GitHubRawProfile, GitHubRawRepo, TCGCard } from "./types";

const GITHUB_API = "https://api.github.com";

export class GitHubError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "GitHubError";
    this.status = status;
  }
}

interface FallbackEntry {
  profile: GitHubRawProfile;
  repos: GitHubRawRepo[];
  recentCommits: number;
}

// Curated snapshots used as instant initial card & fallback if GitHub rate-limit (403/429) is hit
const SHOWCASE_FALLBACKS: Record<string, FallbackEntry> = {
  torvalds: {
    profile: {
      login: "torvalds",
      name: "Linus Torvalds",
      avatar_url: "https://avatars.githubusercontent.com/u/1024025?v=4",
      html_url: "https://github.com/torvalds",
      bio: "Creator of Linux and Git.",
      company: "Linux Foundation",
      location: "Portland, OR",
      followers: 235000,
      following: 0,
      public_repos: 8,
      public_gists: 0,
      created_at: "2011-09-03T15:26:22Z",
    },
    repos: [
      { name: "linux", language: "C", stargazers_count: 192000, forks_count: 55000, fork: false, archived: false, size: 4000000, pushed_at: "2026-12-20T00:00:00Z" },
      { name: "uemacs", language: "C", stargazers_count: 1400, forks_count: 280, fork: false, archived: false, size: 1200, pushed_at: "2026-10-01T00:00:00Z" },
      { name: "test-tlb", language: "C", stargazers_count: 650, forks_count: 120, fork: false, archived: false, size: 500, pushed_at: "2026-08-01T00:00:00Z" },
      { name: "subsurface-for-dirk", language: "C++", stargazers_count: 420, forks_count: 90, fork: true, archived: false, size: 22000, pushed_at: "2026-06-01T00:00:00Z" },
    ],
    recentCommits: 42,
  },
  gaearon: {
    profile: {
      login: "gaearon",
      name: "Dan Abramov",
      avatar_url: "https://avatars.githubusercontent.com/u/810438?v=4",
      html_url: "https://github.com/gaearon",
      bio: "Working on Bluesky, formerly React core team.",
      company: "Bluesky",
      location: "London",
      followers: 88000,
      following: 175,
      public_repos: 268,
      public_gists: 78,
      created_at: "2011-05-25T18:18:31Z",
    },
    repos: [
      { name: "overreacted.io", language: "JavaScript", stargazers_count: 7200, forks_count: 1450, fork: false, archived: false, size: 15000, pushed_at: "2026-12-15T00:00:00Z" },
      { name: "react-hot-loader", language: "JavaScript", stargazers_count: 12100, forks_count: 1100, fork: false, archived: false, size: 8000, pushed_at: "2025-11-10T00:00:00Z" },
      { name: "whatthefuck.is", language: "TypeScript", stargazers_count: 3500, forks_count: 210, fork: false, archived: false, size: 2100, pushed_at: "2026-09-01T00:00:00Z" },
      { name: "redux-devtools", language: "TypeScript", stargazers_count: 13800, forks_count: 1200, fork: false, archived: false, size: 6500, pushed_at: "2025-07-01T00:00:00Z" },
    ],
    recentCommits: 28,
  },
  sindresorhus: {
    profile: {
      login: "sindresorhus",
      name: "Sindre Sorhus",
      avatar_url: "https://avatars.githubusercontent.com/u/170270?v=4",
      html_url: "https://github.com/sindresorhus",
      bio: "Full-Time Open-Sourcerer. Maker of macOS apps and 1000+ npm packages.",
      company: null,
      location: "Thailand",
      followers: 72000,
      following: 55,
      public_repos: 1120,
      public_gists: 110,
      created_at: "2009-12-20T22:57:02Z",
    },
    repos: [
      { name: "awesome", language: "Markdown", stargazers_count: 345000, forks_count: 28500, fork: false, archived: false, size: 1800, pushed_at: "2026-12-26T00:00:00Z" },
      { name: "got", language: "TypeScript", stargazers_count: 14500, forks_count: 1050, fork: false, archived: false, size: 9000, pushed_at: "2026-12-10T00:00:00Z" },
      { name: "ky", language: "TypeScript", stargazers_count: 13200, forks_count: 450, fork: false, archived: false, size: 2200, pushed_at: "2026-12-18T00:00:00Z" },
      { name: "Defaults", language: "Swift", stargazers_count: 4100, forks_count: 260, fork: false, archived: false, size: 4200, pushed_at: "2026-12-22T00:00:00Z" },
    ],
    recentCommits: 65,
  },
  rauchg: {
    profile: {
      login: "rauchg",
      name: "Guillermo Rauch",
      avatar_url: "https://avatars.githubusercontent.com/u/13041?v=4",
      html_url: "https://github.com/rauchg",
      bio: "CEO at Vercel. Creator of Next.js and Socket.IO.",
      company: "Vercel",
      location: "San Francisco",
      followers: 31000,
      following: 120,
      public_repos: 175,
      public_gists: 45,
      created_at: "2008-06-05T19:00:00Z",
    },
    repos: [
      { name: "blog", language: "TypeScript", stargazers_count: 2800, forks_count: 420, fork: false, archived: false, size: 3200, pushed_at: "2026-12-12T00:00:00Z" },
      { name: "slackin", language: "JavaScript", stargazers_count: 6800, forks_count: 1350, fork: false, archived: false, size: 1500, pushed_at: "2025-05-01T00:00:00Z" },
      { name: "wifi-password", language: "Shell", stargazers_count: 2400, forks_count: 210, fork: false, archived: false, size: 400, pushed_at: "2025-04-01T00:00:00Z" },
    ],
    recentCommits: 19,
  },
  yyx990803: {
    profile: {
      login: "yyx990803",
      name: "Evan You",
      avatar_url: "https://avatars.githubusercontent.com/u/499550?v=4",
      html_url: "https://github.com/yyx990803",
      bio: "Creator of Vue.js & Vite. Founder of VoidZero.",
      company: "VoidZero",
      location: "Singapore",
      followers: 102000,
      following: 95,
      public_repos: 195,
      public_gists: 60,
      created_at: "2010-11-28T01:05:40Z",
    },
    repos: [
      { name: "vue", language: "TypeScript", stargazers_count: 48000, forks_count: 8500, fork: false, archived: false, size: 22000, pushed_at: "2026-12-20T00:00:00Z" },
      { name: "vite", language: "TypeScript", stargazers_count: 71000, forks_count: 6400, fork: false, archived: false, size: 34000, pushed_at: "2026-12-24T00:00:00Z" },
      { name: "build-your-own-vue", language: "JavaScript", stargazers_count: 3900, forks_count: 510, fork: false, archived: false, size: 900, pushed_at: "2025-09-01T00:00:00Z" },
    ],
    recentCommits: 54,
  },
};

export function getDefaultCard(username = "torvalds"): TCGCard {
  const entry = SHOWCASE_FALLBACKS[username.toLowerCase()] ?? SHOWCASE_FALLBACKS.torvalds;
  return generateTCGCard(entry.profile, entry.repos, entry.recentCommits, false);
}

export function sanitizeUsername(raw: string): string {
  return raw.trim().replace(/^@+/, "").replace(/[^a-zA-Z0-9-]/g, "");
}

const memoryCache = new Map<string, { card: TCGCard; timestamp: number }>();
const CACHE_TTL_MS = 10 * 60 * 1000;

export async function fetchGitHubTCGCard(rawUsername: string): Promise<TCGCard> {
  const username = sanitizeUsername(rawUsername);
  if (!username) {
    throw new GitHubError("Digite um nome de usuário do GitHub válido.", 400);
  }

  const cacheKey = username.toLowerCase();
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.card;
  }

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
  };

  try {
    const profileRes = await fetch(`${GITHUB_API}/users/${encodeURIComponent(username)}`, {
      headers,
    });

    if (profileRes.status === 404) {
      throw new GitHubError(`Usuário "@${username}" não encontrado no GitHub.`, 404);
    }

    if (profileRes.status === 403 || profileRes.status === 429) {
      const fallback = SHOWCASE_FALLBACKS[cacheKey];
      if (fallback) {
        return generateTCGCard(
          fallback.profile,
          fallback.repos,
          fallback.recentCommits,
          true
        );
      }
      throw new GitHubError(
        "Limite temporário da API pública do GitHub atingido (60 req/hora por IP). Tente novamente em alguns minutos.",
        429
      );
    }

    if (!profileRes.ok) {
      throw new GitHubError(`Erro ao consultar GitHub (HTTP ${profileRes.status}).`, profileRes.status);
    }

    const profile = (await profileRes.json()) as GitHubRawProfile;

    const [reposRes, eventsRes] = await Promise.all([
      fetch(
        `${GITHUB_API}/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
        { headers }
      ),
      fetch(
        `${GITHUB_API}/users/${encodeURIComponent(username)}/events/public?per_page=60`,
        { headers }
      ).catch(() => null),
    ]);

    const repos: GitHubRawRepo[] = reposRes.ok
      ? ((await reposRes.json()) as GitHubRawRepo[])
      : [];

    let recentCommits = 0;
    if (eventsRes && eventsRes.ok) {
      const events = (await eventsRes.json()) as Array<{
        type?: string;
        payload?: { size?: number; commits?: unknown[] };
      }>;
      for (const ev of events) {
        if (ev.type === "PushEvent") {
          recentCommits += ev.payload?.size ?? ev.payload?.commits?.length ?? 1;
        }
      }
    }

    const card = generateTCGCard(profile, repos, recentCommits, false);
    memoryCache.set(cacheKey, { card, timestamp: Date.now() });
    return card;
  } catch (err) {
    if (err instanceof GitHubError) {
      throw err;
    }
    const fallback = SHOWCASE_FALLBACKS[cacheKey];
    if (fallback) {
      return generateTCGCard(
        fallback.profile,
        fallback.repos,
        fallback.recentCommits,
        true
      );
    }
    throw new GitHubError("Não foi possível conectar à API do GitHub.", 502);
  }
}
