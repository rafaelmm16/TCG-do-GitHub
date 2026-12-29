"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  Layers,
  Loader2,
  RotateCw,
  Search,
  Share2,
  Shield,
  Sparkles,
  Swords,
  Trash2,
} from "lucide-react";
import { HoloCard, type FoilMode } from "./HoloCard";
import { exportCardToPng } from "@/lib/export-png";
import { fetchGitHubTCGCard, GitHubError } from "@/lib/github";
import { RARITY_CONFIG } from "@/lib/tcg-engine";
import type { TCGCard } from "@/lib/types";

const FEATURED_DEVS = [
  {
    username: "torvalds",
    label: "Linus Torvalds",
    avatar: "https://avatars.githubusercontent.com/u/1024025?v=4",
  },
  {
    username: "gaearon",
    label: "Dan Abramov",
    avatar: "https://avatars.githubusercontent.com/u/810438?v=4",
  },
  {
    username: "sindresorhus",
    label: "Sindre Sorhus",
    avatar: "https://avatars.githubusercontent.com/u/170270?v=4",
  },
  {
    username: "yyx990803",
    label: "Evan You",
    avatar: "https://avatars.githubusercontent.com/u/499550?v=4",
  },
  {
    username: "rauchg",
    label: "Guillermo Rauch",
    avatar: "https://avatars.githubusercontent.com/u/13041?v=4",
  },
];

const FEATURE_ROWS = [
  {
    id: "instant",
    title: "INVOCAÇÃO INSTANTÂNEA",
    description:
      "DIGITE QUALQUER PERFIL PÚBLICO E RECEBA SUA CARTA EM SEGUNDOS DIRETO DA API DO GITHUB.",
  },
  {
    id: "holo",
    title: "FOIL HOLOGRÁFICO 3D",
    description:
      "INCLINAÇÃO EM PERSPECTIVA REAL COM CAMADAS PRISMÁTICAS, BRILHO ESPECULAR E VERSO INTERATIVO.",
  },
  {
    id: "rpg",
    title: "MOTOR DE CLASSES RPG",
    description:
      "ALGORITMO DETERMINÍSTICO QUE TRADUZ LINGUAGENS, ESTRELAS E COMMITS EM RARIDADE, ATK E DEF.",
  },
  {
    id: "png",
    title: "EXPORTAÇÃO PNG 2X",
    description:
      "GERE E BAIXE SUA CARTA EM ALTA RESOLUÇÃO PRONTA PARA DISCORD, LINKEDIN E REDES SOCIAIS.",
  },
];

const BENTO_CLASSES = [
  {
    title: "ARQUIMAGO DO\nFRONTEND",
    description:
      "DOMINADORES DE TYPESCRIPT, REACT, CSS E SHADERS COM ALTA VELOCIDADE DE RENDERIZAÇÃO.",
    dark: false,
  },
  {
    title: "MAGO DO\nBACKEND",
    description:
      "CONJURADORES DE APIS, GO, PYTHON E MICROSSERVIÇOS COM ALTA ESCALA E LATÊNCIA MÍNIMA.",
    dark: false,
  },
  {
    title: "NECROMANTE DE\nLEGADO",
    description:
      "VETERANOS COM ANOS DE HISTÓRIA QUE MANTÊM SISTEMAS ANCESTRAIS VIVOS EM PRODUÇÃO.",
    dark: true,
  },
  {
    title: "FORJADOR DE\nSISTEMAS",
    description:
      "ESPECIALISTAS EM C, C++ E RUST QUE OPERAM EM BAIXO NÍVEL COM CONTROLE ABSOLUTO.",
    dark: false,
  },
  {
    title: "ORÁCULO DOS\nDADOS",
    description:
      "VIDENTES DE PYTHON, NOTEBOOKS E MODELOS PREDITIVOS QUE ANTECIPAM CADA JOGADA.",
    dark: false,
  },
  {
    title: "PALADINO\nFULL-STACK",
    description:
      "EQUILÍBRIO PERFEITO ENTRE PIXEL E SERVIDOR, VERSÁTEIS EM QUALQUER CAMPO DE BATALHA.",
    dark: false,
  },
];

const FOIL_ORDER: FoilMode[] = [
  "auto",
  "holo",
  "sunpillar",
  "radiant",
  "cosmos",
  "rainbow",
  "secret",
  "off",
];
const FOIL_LABELS: Record<FoilMode, string> = {
  auto: "AUTO",
  holo: "RARE HOLO",
  sunpillar: "SUNPILLAR",
  radiant: "RADIANT",
  cosmos: "COSMOS",
  rainbow: "RAINBOW",
  secret: "GOLD SECRET",
  off: "OFF",
};

const DECK_STORAGE_KEY = "github-tcg-deck-v1";

function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(value);
}

interface TCGStudioProps {
  initialCard: TCGCard;
}

export function TCGStudio({ initialCard }: TCGStudioProps) {
  const [query, setQuery] = useState(initialCard.username);
  const [card, setCard] = useState<TCGCard>(initialCard);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foilMode, setFoilMode] = useState<FoilMode>("auto");
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [deck, setDeck] = useState<TCGCard[]>([]);
  const [activeFeature, setActiveFeature] = useState("holo");

  const searchInputRef = useRef<HTMLInputElement>(null);

  const addToDeck = useCallback((newCard: TCGCard) => {
    setDeck((prev) => {
      const filtered = prev.filter(
        (c) => c.username.toLowerCase() !== newCard.username.toLowerCase()
      );
      const updated = [newCard, ...filtered].slice(0, 8);
      try {
        localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }
      return updated;
    });
  }, []);

  const fetchCard = useCallback(
    async (targetUsername: string, updateUrl = true) => {
      const cleaned = targetUsername.trim().replace(/^@+/, "");
      if (!cleaned) return;

      setLoading(true);
      setError(null);
      setFlipped(false);

      try {
        const nextCard = await fetchGitHubTCGCard(cleaned);
        setCard(nextCard);
        setQuery(nextCard.username);
        addToDeck(nextCard);

        if (updateUrl && typeof window !== "undefined") {
          const url = new URL(window.location.href);
          url.searchParams.set("user", nextCard.username);
          window.history.replaceState({}, "", url.toString());
        }
      } catch (err) {
        if (err instanceof GitHubError) {
          setError(err.message);
        } else {
          setError("Erro de conexão ao consultar a API do GitHub.");
        }
      } finally {
        setLoading(false);
      }
    },
    [addToDeck]
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DECK_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as TCGCard[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDeck(parsed);
        } else {
          setDeck([initialCard]);
        }
      } else {
        setDeck([initialCard]);
      }
    } catch {
      setDeck([initialCard]);
    }

    const params = new URLSearchParams(window.location.search);
    const sharedUser = params.get("user");
    if (sharedUser && sharedUser.trim()) {
      setQuery(sharedUser.trim());
      void fetchCard(sharedUser.trim(), false);
    }
  }, [initialCard, fetchCard]);

  const removeFromDeck = (username: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeck((prev) => {
      const updated = prev.filter(
        (c) => c.username.toLowerCase() !== username.toLowerCase()
      );
      try {
        localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchCard(query);
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    setError(null);
    try {
      await exportCardToPng(card);
    } catch {
      setError("Não foi possível exportar o PNG desta carta.");
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("user", card.username);
    const shareUrl = url.toString();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.history.replaceState({}, "", shareUrl);
    }
  };

  const scrollToForge = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => searchInputRef.current?.focus(), 450);
  };

  const rarityInfo = RARITY_CONFIG[card.rarity];

  return (
    <div className="min-h-screen bg-[#F2F3F5] text-[#111214] flex flex-col">
      {/* ================= TOP NAVBAR (NEXACARD PILL CLUSTER) ================= */}
      <header className="w-full pt-5 pb-3 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-4">
          {/* Brand Dark Circle */}
          <a
            href="#forja"
            aria-label="GitHub TCG Home"
            className="w-9 h-9 rounded-full nexa-dark-surface flex items-center justify-center shrink-0 hover:scale-105 transition"
          >
            <span className="w-3 h-3 bg-white rotate-45 block rounded-xs" />
          </a>

          {/* Center Pill Cluster */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-1.5"
          >
            {[
              { href: "#forja", label: "FORJA", icon: Sparkles },
              { href: "#recursos", label: "RECURSOS", icon: Cpu },
              { href: "#classes", label: "CLASSES", icon: Swords },
              { href: "#deck", label: "DECK", icon: Layers },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="nexa-dark-surface pl-1.5 pr-4 py-1.5 rounded-full inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.08em] text-white uppercase hover:brightness-115 transition"
                >
                  <span className="w-5 h-5 rounded-full bg-white text-[#18191B] flex items-center justify-center">
                    <Icon className="w-3 h-3" />
                  </span>
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Right Action Circle */}
          <a
            href={card.profileUrl}
            target="_blank"
            rel="noreferrer"
            title={`Abrir @${card.username} no GitHub`}
            className="w-9 h-9 rounded-full nexa-dark-surface text-white flex items-center justify-center shrink-0 hover:scale-105 transition"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pb-14 space-y-6">
        {/* ================= HERO SECTION (3-COLUMN EDITORIAL + CAPSULE PORTAL) ================= */}
        <section id="forja" className="pt-4 pb-6 lg:pt-8 lg:pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* LEFT COLUMN: Editorial All-Caps Display + Search */}
            <div className="lg:col-span-4 flex flex-col justify-between space-y-7">
              <div className="space-y-5">
                <span className="inline-flex items-center px-3.5 py-1 rounded-full border border-[#1C1C1E] text-[10px] font-medium uppercase tracking-[0.14em] text-[#111214]">
                  GITHUB TCG · EDIÇÃO GÊNESE
                </span>

                <h1 className="text-[44px] sm:text-[54px] lg:text-[56px] font-light uppercase leading-[0.98] tracking-[-0.03em] text-[#111214]">
                  <span className="block">FORJA DE</span>
                  <span className="block">CARTAS</span>
                  <span className="block pl-12 sm:pl-16">DO SEU</span>
                  <span className="block font-normal">GITHUB</span>
                </h1>
              </div>

              <div className="space-y-4">
                <p className="text-[11px] uppercase leading-relaxed tracking-[0.04em] text-[#3A3D42] lg:text-right max-w-xs lg:ml-auto">
                  DIGITE QUALQUER USUÁRIO DO GITHUB PARA GERAR UMA CARTA
                  HOLOGRÁFICA 3D COM CLASSE RPG, RARIDADE, ATAQUE E DEFESA.
                </p>

                {/* Nexacard-styled Search Form */}
                <form onSubmit={handleSubmit} className="space-y-2.5">
                  <div className="flex items-center gap-2 p-1.5 rounded-full bg-white border border-black/10 shadow-xs focus-within:border-[#18191B] transition">
                    <div className="relative flex-1 flex items-center pl-3">
                      <Search className="w-3.5 h-3.5 text-[#52565E] shrink-0" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="USUÁRIO DO GITHUB..."
                        aria-label="Usuário do GitHub"
                        className="w-full bg-transparent pl-2.5 pr-2 py-2 text-xs font-mono uppercase tracking-wider text-[#111214] placeholder:text-[#8A8F99] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="nexa-dark-surface pl-1.5 pr-3.5 py-1.5 rounded-full inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.08em] text-white hover:brightness-115 active:scale-[0.98] transition disabled:opacity-60 cursor-pointer shrink-0"
                    >
                      <span className="w-6 h-6 rounded-full bg-white text-[#18191B] flex items-center justify-center">
                        {loading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <span>{loading ? "FORJANDO" : "INVOCAR"}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#B4F02E]" />
                    </button>
                  </div>

                  {error && (
                    <div className="px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] uppercase tracking-wide">
                      {error}
                    </div>
                  )}

                  {card.isFallbackData && (
                    <div className="px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-[10px] uppercase tracking-wide">
                      LIMITE TEMPORÁRIO DA API DO GITHUB — EXIBINDO SNAPSHOT DE @{card.username}.
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* CENTER COLUMN: Tall Vertical Capsule Portal holding the 3D HoloCard */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center">
              <div className="relative w-full max-w-97.5 rounded-full nexa-ribbed-lime p-5 sm:p-6 flex flex-col items-center justify-center shadow-2xl shadow-black/15 border border-black/10">
                <div className="pointer-events-none absolute inset-3 rounded-full nexa-portal-dots opacity-45" />
                <div
                  className="pointer-events-none absolute w-56 h-56 rounded-full blur-3xl opacity-35 transition-colors duration-500"
                  style={{ backgroundColor: rarityInfo.accent }}
                />

                <div className="relative z-10 py-3">
                  <HoloCard
                    card={card}
                    foilMode={foilMode}
                    flipped={flipped}
                    onToggleFlip={() => setFlipped((f) => !f)}
                  />
                </div>
              </div>

              {/* Minimal card micro-controls below capsule */}
              <div className="mt-4 flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="px-3 py-1.5 rounded-full bg-white border border-black/10 hover:border-black/30 text-[10px] font-medium uppercase tracking-widest text-[#111214] inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>{flipped ? "VER FRENTE" : "VIRAR CARTA"}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setFoilMode(
                      (curr) =>
                        FOIL_ORDER[(FOIL_ORDER.indexOf(curr) + 1) % FOIL_ORDER.length]
                    )
                  }
                  title="Clique para alternar o efeito poke-holo (Auto, Rare Holo, Sunpillar, Radiant, Cosmos, Rainbow, Gold Secret, Off)"
                  className={`px-3 py-1.5 rounded-full border text-[10px] font-medium uppercase tracking-widest inline-flex items-center gap-1.5 transition cursor-pointer ${
                    foilMode !== "off"
                      ? "nexa-dark-surface border-transparent text-white"
                      : "bg-white border-black/10 text-[#52565E]"
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-[#B4F02E]" />
                  <span>FOIL: {FOIL_LABELS[foilMode]}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyShareLink()}
                  className="px-3 py-1.5 rounded-full bg-white border border-black/10 hover:border-black/30 text-[10px] font-medium uppercase tracking-widest text-[#111214] inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>LINK COPIADO</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3 h-3" />
                      <span>COMPARTILHAR</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: Metrics Strip + Legend Avatars + Primary CTA */}
            <div className="lg:col-span-4 flex flex-col justify-between space-y-7">
              {/* 3-Column Metrics Strip with Acid-Lime "+" Superscript */}
              <div className="grid grid-cols-3 gap-3 border-b border-black/10 pb-5">
                <div>
                  <p className="text-2xl sm:text-3xl font-light tracking-tight text-[#111214] leading-none">
                    {card.atk}
                    <sup className="text-base font-bold text-[#84CC16] ml-0.5">+</sup>
                  </p>
                  <p className="mt-1.5 text-[9.5px] uppercase tracking-[0.08em] text-[#52565E] leading-tight">
                    PONTOS DE
                    <br />
                    ATAQUE
                  </p>
                </div>

                <div>
                  <p className="text-2xl sm:text-3xl font-light tracking-tight text-[#111214] leading-none">
                    {card.def}
                    <sup className="text-base font-bold text-[#84CC16] ml-0.5">+</sup>
                  </p>
                  <p className="mt-1.5 text-[9.5px] uppercase tracking-[0.08em] text-[#52565E] leading-tight">
                    PONTOS DE
                    <br />
                    DEFESA
                  </p>
                </div>

                <div>
                  <p className="text-2xl sm:text-3xl font-light tracking-tight text-[#111214] leading-none">
                    {formatCompactNumber(card.metrics.totalStars)}
                    <sup className="text-base font-bold text-[#84CC16] ml-0.5">+</sup>
                  </p>
                  <p className="mt-1.5 text-[9.5px] uppercase tracking-[0.08em] text-[#52565E] leading-tight">
                    ESTRELAS
                    <br />
                    NO GITHUB
                  </p>
                </div>
              </div>

              {/* Active Card Class Copy */}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#52565E]">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: rarityInfo.accent }}
                  />
                  <span>
                    {card.rpgClass} · {card.rarityLabel}
                  </span>
                </div>
                <p className="text-[11px] uppercase leading-relaxed tracking-[0.04em] text-[#3A3D42]">
                  {card.classSubtitle}. CLIQUE EM UM DOS PERFIS LENDÁRIOS ABAIXO
                  PARA TESTAR INSTANTANEAMENTE OU BAIXE A CARTA EM PNG.
                </p>
              </div>

              {/* Overlapping Avatar Stack (Interactive Quick Picks!) */}
              <div className="space-y-2.5">
                <div className="flex items-center">
                  <div className="flex -space-x-2.5">
                    {FEATURED_DEVS.map((dev) => {
                      const active =
                        card.username.toLowerCase() === dev.username.toLowerCase();
                      return (
                        <button
                          key={dev.username}
                          type="button"
                          onClick={() => void fetchCard(dev.username)}
                          disabled={loading}
                          title={`Invocar @${dev.username} (${dev.label})`}
                          className={`relative w-11 h-11 rounded-full overflow-hidden border-2 transition hover:-translate-y-1 hover:z-20 cursor-pointer ${
                            active
                              ? "border-[#B4F02E] z-10 scale-105"
                              : "border-[#F2F3F5]"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={dev.avatar}
                            alt={dev.label}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                    <div className="w-11 h-11 rounded-full nexa-dark-surface border-2 border-[#F2F3F5] text-white text-[10px] font-semibold flex items-center justify-center">
                      5+
                    </div>
                  </div>
                </div>
                <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-[#52565E]">
                  EXEMPLOS: {FEATURED_DEVS.map((d) => `@${d.username}`).join(" · ")}
                </p>
              </div>

              {/* Signature Nexacard Primary CTA Button */}
              <div>
                <button
                  type="button"
                  onClick={() => void handleDownloadPng()}
                  disabled={downloading}
                  className="nexa-dark-surface pl-2 pr-5 py-2 rounded-full inline-flex items-center gap-3.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:brightness-115 active:scale-[0.98] transition disabled:opacity-60 cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-white text-[#18191B] flex items-center justify-center">
                    {downloading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                  </span>
                  <span>{downloading ? "EXPORTANDO PNG" : "BAIXAR CARTA PNG"}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#B4F02E]" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SECTION 2: 2-COL FEATURE BENTO (NEXACARD BEST FEATURE) ================= */}
        <section id="recursos" className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Left Half: 4 Stacked Interactive Feature Rows */}
          <div className="lg:col-span-6 flex flex-col gap-2.5">
            {FEATURE_ROWS.map((row) => {
              const isActive = activeFeature === row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setActiveFeature(row.id)}
                  className={`w-full text-left rounded-[22px] p-5 sm:p-6 transition flex flex-col justify-between min-h-29.5 cursor-pointer ${
                    isActive
                      ? "nexa-dark-surface text-white"
                      : "nexa-light-surface text-[#111214] hover:border-black/15 border border-black/5"
                  }`}
                >
                  <div className="flex items-start justify-end">
                    <h3 className="text-sm sm:text-base font-normal uppercase tracking-[0.04em] text-right">
                      {row.title}
                    </h3>
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-4">
                    <p
                      className={`text-[10px] uppercase leading-relaxed tracking-wider max-w-sm ${
                        isActive ? "text-slate-300" : "text-[#52565E]"
                      }`}
                    >
                      {row.description}
                    </p>
                    <ArrowUpRight className="w-5 h-5 text-[#A3E635] shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Half: Large Visual Showcase Tile */}
          <div className="lg:col-span-6 rounded-3xl nexa-ribbed-lime p-7 sm:p-10 flex flex-col justify-between min-h-85 lg:min-h-full relative overflow-hidden">
            {/* Decorative floating glass-lime card silhouette */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center px-3 py-1 rounded-full border border-white/35 text-[10px] uppercase tracking-[0.14em] text-white/90">
                SISTEMA HOLOGRÁFICO
              </span>
              <span className="font-mono text-[11px] uppercase text-[#B4F02E]">
                {card.serialNumber}
              </span>
            </div>

            <div className="relative z-10 my-8 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white/8 border border-white/15 p-3.5 backdrop-blur-sm">
                <Code2 className="w-4 h-4 text-[#B4F02E] mb-2" />
                <p className="text-[10px] uppercase text-white/60">REPOSITÓRIOS</p>
                <p className="text-xl font-light text-white mt-0.5">
                  {card.metrics.publicRepos}
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 border border-white/15 p-3.5 backdrop-blur-sm">
                <Shield className="w-4 h-4 text-[#B4F02E] mb-2" />
                <p className="text-[10px] uppercase text-white/60">SEGUIDORES</p>
                <p className="text-xl font-light text-white mt-0.5">
                  {formatCompactNumber(card.metrics.followers)}
                </p>
              </div>
              <div className="rounded-2xl bg-white/8 border border-white/15 p-3.5 backdrop-blur-sm">
                <Sparkles className="w-4 h-4 text-[#B4F02E] mb-2" />
                <p className="text-[10px] uppercase text-white/60">PODER</p>
                <p className="text-xl font-light text-white mt-0.5">
                  {card.metrics.powerScore}/100
                </p>
              </div>
            </div>

            <div className="relative z-10 text-right space-y-3">
              <h2 className="text-3xl sm:text-5xl font-light uppercase leading-[0.98] tracking-[-0.02em] text-white">
                GITHUB TCG
                <br />
                MELHORES RECURSOS
              </h2>
              <div className="flex justify-end">
                <span className="inline-flex items-center px-3.5 py-1 rounded-full border border-white/45 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                  NOSSO MOTOR
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SECTION 3: DARK SLATE BANNER (WHY GITHUB TCG?) ================= */}
        <section
          id="classes"
          className="rounded-3xl nexa-slate-banner p-7 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="space-y-3.5">
            <h2 className="text-3xl sm:text-5xl font-light uppercase tracking-[-0.02em] text-white leading-none">
              CLASSES DO GRIMÓRIO
            </h2>
            <span className="inline-flex items-center px-3.5 py-1 rounded-full border border-white/45 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
              COMO SUA CARTA É FORJADA?
            </span>
          </div>

          <p className="text-[10.5px] uppercase tracking-[0.06em] text-white/80 max-w-xs md:text-right leading-relaxed">
            CADA PERFIL RECEBE ARQUÉTIPO, ELEMENTO E HABILIDADES ÚNICAS
            BASEADAS NAS LINGUAGENS E HISTÓRICO REAL DE COMMITS.
          </p>
        </section>

        {/* ================= SECTION 4: 3x2 OPEN-CENTER BENTO GRID ================= */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {BENTO_CLASSES.map((item) => (
            <div
              key={item.title}
              className={`rounded-[22px] p-6 sm:p-7 min-h-53.75 flex flex-col justify-between transition ${
                item.dark
                  ? "nexa-dark-surface text-white"
                  : "nexa-light-surface text-[#111214] border border-black/5"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-base sm:text-lg font-normal uppercase leading-snug tracking-[0.02em] whitespace-pre-line">
                  {item.title}
                </h3>
                <ArrowUpRight className="w-5 h-5 text-[#A3E635] shrink-0" />
              </div>

              <p
                className={`mt-10 text-[10px] uppercase leading-relaxed tracking-wider text-right max-w-60 ml-auto ${
                  item.dark ? "text-slate-300" : "text-[#52565E]"
                }`}
              >
                {item.description}
              </p>
            </div>
          ))}
        </section>

        {/* ================= SECTION 5: RECENT DECK BENTO ================= */}
        {deck.length > 0 && (
          <section id="deck" className="pt-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center px-3 py-1 rounded-full border border-[#1C1C1E] text-[10px] font-medium uppercase tracking-[0.14em] text-[#111214]">
                  SEU DECK ({deck.length})
                </span>
                <span className="text-[10px] uppercase tracking-[0.08em] text-[#52565E] hidden sm:inline">
                  SALVO LOCALMENTE NO NAVEGADOR
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {deck.map((item) => {
                const itemRarity = RARITY_CONFIG[item.rarity];
                const isSelected =
                  item.username.toLowerCase() === card.username.toLowerCase();
                return (
                  <div
                    key={item.username}
                    onClick={() => {
                      setCard(item);
                      setQuery(item.username);
                      setFlipped(false);
                      setError(null);
                      const url = new URL(window.location.href);
                      url.searchParams.set("user", item.username);
                      window.history.replaceState({}, "", url.toString());
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setCard(item);
                        setQuery(item.username);
                        setFlipped(false);
                      }
                    }}
                    className={`group rounded-[20px] p-4 transition cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? "nexa-dark-surface text-white"
                        : "nexa-light-surface text-[#111214] border border-black/5 hover:border-black/20"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.avatarUrl}
                        alt={item.username}
                        className="w-10 h-10 rounded-full object-cover shrink-0 border-2"
                        style={{ borderColor: itemRarity.accent }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-wide truncate">
                          {item.displayName}
                        </p>
                        <p
                          className="text-[10px] uppercase font-medium truncate"
                          style={{ color: isSelected ? "#B4F02E" : "#52565E" }}
                        >
                          {item.rpgClass}
                        </p>
                        <p
                          className={`text-[10px] font-mono ${
                            isSelected ? "text-slate-300" : "text-[#6B7280]"
                          }`}
                        >
                          ATK {item.atk} · DEF {item.def}
                        </p>
                      </div>
                    </div>

                    {deck.length > 1 ? (
                      <button
                        type="button"
                        onClick={(e) => removeFromDeck(item.username, e)}
                        title="Remover do deck"
                        className={`p-1.5 rounded-full transition cursor-pointer ${
                          isSelected
                            ? "text-slate-400 hover:text-rose-400 hover:bg-white/10"
                            : "text-slate-400 hover:text-rose-600 hover:bg-black/5"
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-[#A3E635] shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= SECTION 6: BOTTOM CTA BANNER ================= */}
        <section className="rounded-3xl nexa-ribbed-lime px-6 py-14 sm:py-16 text-center flex flex-col items-center justify-center gap-7">
          <h2 className="text-3xl sm:text-5xl font-light uppercase tracking-[-0.02em] text-white max-w-2xl leading-[1.02]">
            INVOQUE SUA CARTA GITHUB AGORA
          </h2>

          <button
            type="button"
            onClick={scrollToForge}
            className="nexa-dark-surface pl-2 pr-5 py-2 rounded-full inline-flex items-center gap-3.5 text-xs font-medium uppercase tracking-[0.12em] text-white border border-white/15 hover:brightness-125 active:scale-[0.98] transition cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-white text-[#18191B] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
            <span>FORJAR NOVA CARTA</span>
            <ArrowUpRight className="w-4 h-4 text-[#B4F02E]" />
          </button>
        </section>
      </main>

      {/* ================= MINIMAL FOOTER MIRRORING NAVBAR ================= */}
      <footer className="w-full py-6 px-4 sm:px-8 max-w-7xl mx-auto border-t border-black/5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <a
            href="#forja"
            aria-label="Voltar ao topo"
            className="w-8 h-8 rounded-full nexa-dark-surface flex items-center justify-center"
          >
            <span className="w-2.5 h-2.5 bg-white rotate-45 block rounded-[1px]" />
          </a>

          <div className="flex items-center flex-wrap justify-center gap-1.5">
            {[
              { href: "#forja", label: "FORJA" },
              { href: "#recursos", label: "RECURSOS" },
              { href: "#classes", label: "CLASSES" },
              { href: "#deck", label: "DECK" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nexa-dark-surface px-3.5 py-1.5 rounded-full text-[10px] font-medium uppercase tracking-widest text-white hover:brightness-115 transition"
              >
                {item.label}
              </a>
            ))}
          </div>

          <span className="text-[10px] font-mono uppercase tracking-widest text-[#52565E]">
            GITHUB TCG · 2026
          </span>
        </div>
      </footer>
    </div>
  );
}
