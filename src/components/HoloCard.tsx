"use client";

import React, { useRef, useState } from "react";
import {
  Code2,
  Crown,
  Flame,
  GitCommitHorizontal,
  Shield,
  Skull,
  Sparkles,
  Star,
  Swords,
  Zap,
  Users,
  GitFork,
  BookOpen,
  Calendar,
} from "lucide-react";
import type { CardSkill, RarityTier, TCGCard } from "@/lib/types";
import { RARITY_CONFIG } from "@/lib/tcg-engine";

interface HoloCardProps {
  card: TCGCard;
  holoEnabled?: boolean;
  flipped?: boolean;
  onToggleFlip?: () => void;
}

const RARITY_HOLO_INTENSITY: Record<
  RarityTier,
  { foil: number; lines: number; sparkle: number }
> = {
  common: { foil: 0.14, lines: 0.12, sparkle: 0 },
  rare: { foil: 0.32, lines: 0.22, sparkle: 0.15 },
  epic: { foil: 0.46, lines: 0.28, sparkle: 0.35 },
  legendary: { foil: 0.62, lines: 0.34, sparkle: 0.65 },
  mythic: { foil: 0.78, lines: 0.42, sparkle: 0.95 },
};

function SkillIcon({ icon, className }: { icon: CardSkill["icon"]; className?: string }) {
  const props = { className: className ?? "w-3.5 h-3.5" };
  switch (icon) {
    case "flame":
      return <Flame {...props} />;
    case "shield":
      return <Shield {...props} />;
    case "zap":
      return <Zap {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "crown":
      return <Crown {...props} />;
    case "git":
      return <GitCommitHorizontal {...props} />;
    case "skull":
      return <Skull {...props} />;
    default:
      return <Code2 {...props} />;
  }
}

export function HoloCard({
  card,
  holoEnabled = true,
  flipped = false,
  onToggleFlip,
}: HoloCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [resting, setResting] = useState(true);
  const [vars, setVars] = useState({
    rx: 0,
    ry: 0,
    mx: 50,
    my: 50,
    px: 0,
    py: 0,
    glare: 0,
    scale: 1,
  });

  const rarityStyle = RARITY_CONFIG[card.rarity];
  const intensity = RARITY_HOLO_INTENSITY[card.rarity];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const px = (x / rect.width) * 2 - 1; // -1 to 1
    const py = (y / rect.height) * 2 - 1; // -1 to 1

    const maxTilt = 16;
    const ry = px * maxTilt;
    const rx = -py * maxTilt;

    setResting(false);
    setVars({
      rx,
      ry,
      mx: (x / rect.width) * 100,
      my: (y / rect.height) * 100,
      px,
      py,
      glare: 0.72,
      scale: 1.03,
    });
  };

  const handlePointerLeave = () => {
    setResting(true);
    setVars({
      rx: 0,
      ry: 0,
      mx: 50,
      my: 50,
      px: 0,
      py: 0,
      glare: 0,
      scale: 1,
    });
  };

  const cssVars = {
    "--rx": `${vars.rx.toFixed(2)}deg`,
    "--ry": `${vars.ry.toFixed(2)}deg`,
    "--mx": `${vars.mx.toFixed(1)}%`,
    "--my": `${vars.my.toFixed(1)}%`,
    "--px": vars.px.toFixed(3),
    "--py": vars.py.toFixed(3),
    "--scale": vars.scale,
    "--glare-opacity": vars.glare,
    "--holo-opacity": resting ? intensity.foil * 0.45 : intensity.foil,
    "--holo-lines-opacity": intensity.lines,
    "--sparkle-opacity": resting ? intensity.sparkle * 0.4 : intensity.sparkle,
    "--holo-enabled": holoEnabled ? 1 : 0,
    "--card-glow": rarityStyle.bgGlow,
  } as React.CSSProperties;

  return (
    <div className="tcg-scene select-none">
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={onToggleFlip}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleFlip?.();
          }
        }}
        aria-label={`Carta TCG de ${card.displayName}. Clique para virar.`}
        data-resting={resting}
        data-flipped={flipped}
        style={cssVars}
        className="tcg-card-rotator cursor-pointer focus:outline-none"
      >
        {/* ================= FRONT FACE ================= */}
        <div
          className={`tcg-face tcg-shell ${card.rarity === "mythic" ? "tcg-mythic-aura" : ""}`}
          style={{ background: rarityStyle.borderGradient }}
        >
          <div className="relative h-full w-full rounded-[19px] bg-[#0b0e19] flex flex-col justify-between overflow-hidden">
            {/* Subtle radial inner backdrop */}
            <div
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                background: `radial-gradient(circle at 50% 24%, ${rarityStyle.accent}33, transparent 62%)`,
              }}
            />

            {/* Holographic Foil Overlays */}
            <div className="tcg-holo-foil" />
            <div className="tcg-holo-lines" />
            <div className="tcg-glare" />
            <div className="tcg-sparkle" />

            {/* Top Header */}
            <div className="relative z-10 px-4 pt-3.5 pb-2 flex items-center justify-between gap-2 border-b border-white/10 bg-black/30">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: rarityStyle.accent,
                      boxShadow: `0 0 8px ${rarityStyle.accent}`,
                    }}
                  />
                  <h2 className="font-display text-[15px] font-bold tracking-wide text-white truncate">
                    {card.displayName}
                  </h2>
                </div>
                <p className="text-[11px] font-mono text-slate-400 truncate">
                  @{card.username} · NV. {card.level}
                </p>
              </div>

              {/* Mana & HP pill */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="px-2 py-0.5 rounded-full bg-white/5 border border-white/15 flex items-center gap-1">
                  <span className="text-[10px] font-mono text-rose-300 font-semibold">
                    HP {card.hp}
                  </span>
                </div>
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center font-display text-xs font-extrabold text-slate-950 shadow-inner"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, #ffffff, ${rarityStyle.accent})`,
                    boxShadow: `0 0 12px ${rarityStyle.accent}88`,
                  }}
                  title={`Custo de Mana: ${card.manaCost}`}
                >
                  {card.manaCost}
                </div>
              </div>
            </div>

            {/* Artwork / Avatar Stage */}
            <div className="relative z-10 px-4 pt-3 pb-2">
              <div
                className="relative h-[168px] rounded-xl overflow-hidden border border-white/15 bg-gradient-to-br from-slate-900 via-[#12162b] to-slate-950 flex items-center justify-center"
                style={{
                  boxShadow: `inset 0 0 32px ${rarityStyle.accent}28`,
                }}
              >
                {/* Geometric rune rings behind avatar */}
                <div
                  className="absolute w-44 h-44 rounded-full border border-white/10"
                  style={{ borderStyle: "dashed" }}
                />
                <div
                  className="absolute w-32 h-32 rounded-full border opacity-35"
                  style={{ borderColor: rarityStyle.accent }}
                />

                {/* Top-left Element Tag */}
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-black/60 border border-white/15 text-slate-200 backdrop-blur-sm">
                  {card.element}
                </span>

                {/* Top-right Rarity Stars */}
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/60 border border-white/15 flex items-center gap-0.5 backdrop-blur-sm">
                  {Array.from({ length: rarityStyle.stars }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-2.5 h-2.5 fill-current"
                      style={{ color: rarityStyle.accent }}
                    />
                  ))}
                  <span
                    className="ml-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: rarityStyle.accent }}
                  >
                    {card.rarityLabel}
                  </span>
                </div>

                {/* Avatar Portrait */}
                <div
                  className="relative w-24 h-24 rounded-full p-[3px] shadow-2xl"
                  style={{ background: rarityStyle.borderGradient }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.avatarUrl}
                    alt={card.displayName}
                    className="w-full h-full rounded-full object-cover bg-slate-900"
                    crossOrigin="anonymous"
                  />
                </div>

                {/* Class Banner Overlay */}
                <div className="absolute bottom-0 inset-x-0 px-3 py-1.5 bg-gradient-to-t from-black/95 via-black/75 to-transparent text-center">
                  <p
                    className="font-display text-xs font-bold uppercase tracking-widest"
                    style={{ color: rarityStyle.accent }}
                  >
                    {card.rpgClass}
                  </p>
                </div>
              </div>

              {/* Language Elemental Gems */}
              <div className="mt-2.5 flex items-center justify-center flex-wrap gap-1.5">
                {card.languages.slice(0, 3).map((lang) => (
                  <span
                    key={lang.name}
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/[0.05] border border-white/10 text-slate-200"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: lang.color }}
                    />
                    {lang.name}
                    <span className="text-slate-400">{lang.percentage}%</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Skills Section */}
            <div className="relative z-10 px-4 py-1.5 flex-1 flex flex-col justify-center gap-2">
              {card.skills.map((skill, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-2 backdrop-blur-[1px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${rarityStyle.accent}22`,
                          color: rarityStyle.accent,
                        }}
                      >
                        <SkillIcon icon={skill.icon} className="w-3 h-3" />
                      </span>
                      <span className="text-xs font-bold text-slate-100 truncate">
                        {skill.name}
                      </span>
                    </div>
                    <span
                      className="font-mono text-xs font-bold shrink-0"
                      style={{ color: rarityStyle.accent }}
                    >
                      {skill.power}
                    </span>
                  </div>
                  <p className="mt-1 text-[10.5px] leading-snug text-slate-300/90 line-clamp-2">
                    {skill.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Flavor Quote */}
            <div className="relative z-10 px-4 pb-1.5">
              <p className="text-[10px] italic text-slate-400 text-center line-clamp-2 leading-tight">
                {card.flavorText}
              </p>
            </div>

            {/* Bottom ATK / DEF & Serial Bar */}
            <div className="relative z-10 px-4 py-2.5 border-t border-white/10 bg-black/45 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/15 border border-rose-400/30">
                  <Swords className="w-3.5 h-3.5 text-rose-400" />
                  <span className="text-[10px] font-mono text-rose-200 uppercase">ATK</span>
                  <span className="text-xs font-mono font-extrabold text-white">
                    {card.atk}
                  </span>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-sky-500/15 border border-sky-400/30">
                  <Shield className="w-3.5 h-3.5 text-sky-400" />
                  <span className="text-[10px] font-mono text-sky-200 uppercase">DEF</span>
                  <span className="text-xs font-mono font-extrabold text-white">
                    {card.def}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[9px] font-mono text-slate-400 leading-none">
                  {card.serialNumber}
                </p>
                <p className="text-[8.5px] uppercase tracking-wider text-slate-500 mt-0.5">
                  {card.edition}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ================= BACK FACE (STATS & LORE) ================= */}
        <div
          className="tcg-face tcg-face-back tcg-shell"
          style={{ background: rarityStyle.borderGradient }}
        >
          <div className="relative h-full w-full rounded-[19px] bg-[#0a0d17] p-5 flex flex-col justify-between overflow-hidden">
            <div
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${rarityStyle.accent}33, transparent 70%)`,
              }}
            />

            <div className="relative z-10 text-center border-b border-white/10 pb-3">
              <p
                className="font-display text-xs uppercase tracking-[0.25em]"
                style={{ color: rarityStyle.accent }}
              >
                Grimório do Perfil
              </p>
              <h3 className="font-display text-lg font-bold text-white mt-1">
                {card.displayName}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{card.classSubtitle}</p>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-2.5 my-3">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-amber-300 text-xs">
                  <Star className="w-3.5 h-3.5" />
                  <span>Estrelas</span>
                </div>
                <p className="font-mono text-lg font-bold text-white mt-1">
                  {card.metrics.totalStars.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-sky-300 text-xs">
                  <Users className="w-3.5 h-3.5" />
                  <span>Seguidores</span>
                </div>
                <p className="font-mono text-lg font-bold text-white mt-1">
                  {card.metrics.followers.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-violet-300 text-xs">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Repositórios</span>
                </div>
                <p className="font-mono text-lg font-bold text-white mt-1">
                  {card.metrics.publicRepos.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-emerald-300 text-xs">
                  <GitFork className="w-3.5 h-3.5" />
                  <span>Forks</span>
                </div>
                <p className="font-mono text-lg font-bold text-white mt-1">
                  {card.metrics.totalForks.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-rose-300 text-xs">
                  <GitCommitHorizontal className="w-3.5 h-3.5" />
                  <span>Commits Recentes</span>
                </div>
                <p className="font-mono text-lg font-bold text-white mt-1">
                  {card.metrics.recentCommits}
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-1.5 text-cyan-300 text-xs">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Veterania</span>
                </div>
                <p className="font-mono text-lg font-bold text-white mt-1">
                  {card.metrics.accountAgeYears}{" "}
                  {card.metrics.accountAgeYears === 1 ? "ano" : "anos"}
                </p>
              </div>
            </div>

            {/* Power Score Bar */}
            <div className="relative z-10 rounded-xl bg-white/[0.04] border border-white/10 p-3">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">Índice de Poder</span>
                <span
                  className="font-mono font-bold"
                  style={{ color: rarityStyle.accent }}
                >
                  {card.metrics.powerScore} / 100
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${card.metrics.powerScore}%`,
                    background: rarityStyle.borderGradient,
                  }}
                />
              </div>
            </div>

            <div className="relative z-10 text-center pt-2">
              <p className="text-[10px] font-mono text-slate-400">
                Clique na carta para voltar à frente holográfica
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
