"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Download,
  ExternalLink,
  Layers,
  Loader2,
  RotateCw,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { HoloCard } from "./HoloCard";
import { exportCardToPng } from "@/lib/export-png";
import { fetchGitHubTCGCard, GitHubError } from "@/lib/github";
import { RARITY_CONFIG } from "@/lib/tcg-engine";
import type { TCGCard } from "@/lib/types";

const FEATURED_DEVS = [
  { username: "torvalds", label: "torvalds" },
  { username: "gaearon", label: "gaearon" },
  { username: "sindresorhus", label: "sindresorhus" },
  { username: "yyx990803", label: "yyx990803" },
  { username: "rauchg", label: "rauchg" },
];

const DECK_STORAGE_KEY = "github-tcg-deck-v1";

interface TCGStudioProps {
  initialCard: TCGCard;
}

export function TCGStudio({ initialCard }: TCGStudioProps) {
  const [query, setQuery] = useState(initialCard.username);
  const [card, setCard] = useState<TCGCard>(initialCard);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [holoEnabled, setHoloEnabled] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [deck, setDeck] = useState<TCGCard[]>([]);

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

  // Load saved deck from localStorage and check ?user= query param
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

  const rarityInfo = RARITY_CONFIG[card.rarity];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="w-full border-b border-white/10 bg-black/30 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-linear-to-br from-violet-500 via-fuchsia-500 to-amber-400 p-[1.5px] shadow-lg shadow-violet-500/20">
              <div className="w-full h-full rounded-[10px] bg-[#0b0e19] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
            </div>
            <div>
              <h1 className="font-display text-base sm:text-lg font-bold tracking-wider text-white leading-none">
                GITHUB TCG
              </h1>
              <p className="text-[11px] text-slate-400">
                Forja de Cartas Colecionáveis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              API GitHub + Foil 3D + Export PNG
            </span>
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Search, Info & Controls */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-200 text-xs font-medium">
                <Wand2 className="w-3.5 h-3.5" />
                <span>Passe o mouse na carta para ativar o efeito holográfico 3D</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.12]">
                Transforme perfis do GitHub em{" "}
                <span className="bg-linear-to-r from-amber-300 via-fuchsia-400 to-sky-400 bg-clip-text text-transparent">
                  Cartas RPG
                </span>
              </h2>
              <p className="text-slate-300/90 text-sm sm:text-base leading-relaxed max-w-xl">
                Digite qualquer usuário do GitHub para gerar dinamicamente sua
                classe, raridade, pontos de ataque e defesa, habilidades
                elementais e imagem PNG pronta para compartilhar.
              </p>
            </div>

            {/* Search Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ex: torvalds, gaearon ou seu usuário..."
                    aria-label="Usuário do GitHub"
                    className="w-full h-12 pl-10 pr-4 rounded-xl bg-white/6 border border-white/15 text-white placeholder:text-slate-400 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/70 focus:border-violet-400/60 transition"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-12 px-6 rounded-xl font-semibold text-sm text-slate-950 bg-linear-to-r from-amber-300 via-amber-400 to-orange-400 hover:brightness-110 active:scale-[0.98] transition disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-lg shadow-amber-500/20"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Forjando...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Invocar Carta</span>
                    </>
                  )}
                </button>
              </div>

              {/* Quick picks */}
              <div className="flex items-center flex-wrap gap-2 pt-1">
                <span className="text-xs text-slate-400">Exemplos lendários:</span>
                {FEATURED_DEVS.map((dev) => (
                  <button
                    key={dev.username}
                    type="button"
                    onClick={() => void fetchCard(dev.username)}
                    disabled={loading}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition cursor-pointer ${
                      card.username.toLowerCase() === dev.username.toLowerCase()
                        ? "bg-violet-500/25 border-violet-400/50 text-violet-100"
                        : "bg-white/4 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    @{dev.label}
                  </button>
                ))}
              </div>
            </form>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-sm">
                {error}
              </div>
            )}

            {card.isFallbackData && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/25 text-amber-200/90 text-xs">
                Aviso: Limite temporário da API pública do GitHub atingido — exibindo
                dados de snapshot em cache para @{card.username}.
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="px-3.5 py-2.5 rounded-xl bg-white/6 hover:bg-white/11 border border-white/10 text-xs font-medium text-slate-100 flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5 text-sky-300" />
                  <span>{flipped ? "Ver Frente" : "Virar Carta"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHoloEnabled((h) => !h)}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    holoEnabled
                      ? "bg-violet-500/20 border-violet-400/40 text-violet-100"
                      : "bg-white/4 border-white/10 text-slate-400"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Foil: {holoEnabled ? "ON" : "OFF"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleDownloadPng()}
                  disabled={downloading}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-xs font-medium text-emerald-100 flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                >
                  {downloading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Baixar PNG</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyShareLink()}
                  className="px-3.5 py-2.5 rounded-xl bg-white/6 hover:bg-white/11 border border-white/10 text-xs font-medium text-slate-100 flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5 text-amber-300" />
                      <span>Compartilhar</span>
                    </>
                  )}
                </button>
              </div>

              {/* Current card quick summary strip */}
              <div className="rounded-xl bg-white/3 border border-white/10 p-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Classe atribuída</p>
                  <p
                    className="font-display text-sm font-bold truncate"
                    style={{ color: rarityInfo.accent }}
                  >
                    {card.rpgClass} · {card.rarityLabel}
                  </p>
                </div>
                <a
                  href={card.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 transition shrink-0"
                >
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: 3D Holographic Card Showcase */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center py-4">
              {/* Ambient glow behind card */}
              <div
                className="pointer-events-none absolute w-72 h-72 rounded-full blur-3xl opacity-45 transition-colors duration-500"
                style={{ backgroundColor: rarityInfo.accent }}
              />
              <HoloCard
                card={card}
                holoEnabled={holoEnabled}
                flipped={flipped}
                onToggleFlip={() => setFlipped((f) => !f)}
              />
            </div>
            <p className="mt-3 text-xs text-slate-400 text-center">
              Mova o cursor sobre a carta para inclinar em 3D · Clique para ver as
              estatísticas no verso
            </p>
          </div>
        </div>

        {/* Collectible Deck Tray */}
        {deck.length > 0 && (
          <section className="mt-16 pt-8 border-t border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-violet-400" />
                <h3 className="font-display text-sm font-bold uppercase tracking-widest text-slate-200">
                  Seu Deck Recente ({deck.length})
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                Salvo localmente no navegador
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                    className={`group relative rounded-xl p-3 border transition cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? "bg-white/9 border-white/30"
                        : "bg-white/3 border-white/10 hover:bg-white/7"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.avatarUrl}
                      alt={item.username}
                      className="w-10 h-10 rounded-full object-cover shrink-0 border-2"
                      style={{ borderColor: itemRarity.accent }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white truncate">
                        {item.displayName}
                      </p>
                      <p
                        className="text-[10px] font-semibold truncate"
                        style={{ color: itemRarity.accent }}
                      >
                        {item.rpgClass}
                      </p>
                      <p className="text-[10px] font-mono text-slate-400">
                        ATK {item.atk} · DEF {item.def}
                      </p>
                    </div>
                    {deck.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => removeFromDeck(item.username, e)}
                        title="Remover do deck"
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-white/10 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
