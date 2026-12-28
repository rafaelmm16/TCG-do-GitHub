"use client";

import React, { useRef, useState } from "react";
import {
  BookOpen,
  Calendar,
  Code2,
  Crown,
  Flame,
  GitCommitHorizontal,
  GitFork,
  Shield,
  Skull,
  Sparkles,
  Star,
  Swords,
  Users,
  Zap,
} from "lucide-react";
import type { CardSkill, RarityTier, TCGCard } from "@/lib/types";
import { RARITY_CONFIG } from "@/lib/tcg-engine";

export type FoilMode = "auto" | "prism" | "cosmos" | "gold" | "off";

interface HoloCardProps {
  card: TCGCard;
  foilMode?: FoilMode;
  flipped?: boolean;
  onToggleFlip?: () => void;
}

const RARITY_HOLO_PROFILE: Record<
  RarityTier,
  {
    foil: number;
    prism: number;
    sparkle: number;
    defaultFinish: Exclude<FoilMode, "auto" | "off">;
  }
> = {
  common: { foil: 0.24, prism: 0.16, sparkle: 0.12, defaultFinish: "prism" },
  rare: { foil: 0.42, prism: 0.26, sparkle: 0.28, defaultFinish: "prism" },
  epic: { foil: 0.56, prism: 0.34, sparkle: 0.48, defaultFinish: "prism" },
  legendary: { foil: 0.7, prism: 0.4, sparkle: 0.78, defaultFinish: "gold" },
  mythic: { foil: 0.84, prism: 0.46, sparkle: 1, defaultFinish: "cosmos" },
};

function SkillIcon({
  icon,
  className,
}: {
  icon: CardSkill["icon"];
  className?: string;
}) {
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
  foilMode = "auto",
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
    angle: 120,
    glare: 0.16,
    scale: 1,
  });

  const rarityStyle = RARITY_CONFIG[card.rarity];
  const profile = RARITY_HOLO_PROFILE[card.rarity];
  const holoEnabled = foilMode !== "off";
  const resolvedFinish =
    foilMode === "auto"
      ? profile.defaultFinish
      : foilMode === "off"
        ? "prism"
        : foilMode;

  // Boost intensity slightly when user explicitly picks a premium finish
  const finishBoost = foilMode === "auto" ? 1 : 1.18;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const px = (x / rect.width) * 2 - 1; // -1 to 1
    const py = (y / rect.height) * 2 - 1; // -1 to 1

    const maxTilt = 18;
    const ry = px * maxTilt;
    const rx = -py * maxTilt;
    const angle = (Math.atan2(py, px) * 180) / Math.PI + 90;

    setResting(false);
    setVars({
      rx,
      ry,
      mx: (x / rect.width) * 100,
      my: (y / rect.height) * 100,
      px,
      py,
      angle,
      glare: 0.85,
      scale: 1.04,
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
      angle: 120,
      glare: 0.16,
      scale: 1,
    });
  };

  const activeFoil = Math.min(0.92, profile.foil * finishBoost);
  const activePrism = Math.min(0.55, profile.prism * finishBoost);
  const activeSparkle = Math.min(1, profile.sparkle * finishBoost);

  const cssVars = {
    "--rx": `${vars.rx.toFixed(2)}deg`,
    "--ry": `${vars.ry.toFixed(2)}deg`,
    "--mx": `${vars.mx.toFixed(1)}%`,
    "--my": `${vars.my.toFixed(1)}%`,
    "--px": vars.px.toFixed(3),
    "--py": vars.py.toFixed(3),
    "--angle": `${vars.angle.toFixed(1)}deg`,
    "--scale": vars.scale,
    "--glare-opacity": vars.glare,
    "--edge-opacity": resting ? 0.35 : 0.85,
    "--foil-opacity": resting ? activeFoil * 0.52 : activeFoil,
    "--prism-opacity": resting ? activePrism * 0.55 : activePrism,
    "--sparkle-opacity": resting ? activeSparkle * 0.45 : activeSparkle,
    "--holo-enabled": holoEnabled ? 1 : 0,
    "--card-glow": rarityStyle.bgGlow,
  } as React.CSSProperties;

  // Subtle parallax offsets for inner portrait artwork
  const parallaxX = (vars.px * 8).toFixed(2);
  const parallaxY = (vars.py * 8).toFixed(2);
  const ringParallaxX = (vars.px * -12).toFixed(2);
  const ringParallaxY = (vars.py * -12).toFixed(2);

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
        data-foil={resolvedFinish}
        style={cssVars}
        className="tcg-card-rotator cursor-pointer focus:outline-none"
      >
        {/* ================= FRONT FACE ================= */}
        <div
          className={`tcg-face tcg-shell ${
            card.rarity === "mythic" || resolvedFinish === "cosmos"
              ? "tcg-mythic-aura"
              : ""
          }`}
          style={{ background: rarityStyle.borderGradient }}
        >
          {/* Dynamic metallic rim sheen */}
          <div className="tcg-edge-sheen" />

          <div className="relative h-full w-full rounded-[19px] bg-[#0b0e19] flex flex-col justify-between overflow-hidden">
            {/* Subtle radial inner backdrop */}
            <div
              className="pointer-events-none absolute inset-0 opacity-45"
              style={{
                background: `radial-gradient(circle at ${vars.mx.toFixed(0)}% ${vars.my.toFixed(0)}%, ${rarityStyle.accent}42, transparent 62%)`,
              }}
            />

            {/* 4-Layer Holographic Foil Stack */}
            <div className="tcg-holo-rainbow" />
            <div className="tcg-holo-prism" />
            <div className="tcg-glare" />
            <div className="tcg-sparkle" />

            {/* Top Header */}
            <div className="relative z-10 px-4 pt-3 pb-2 flex items-center justify-between gap-2 border-b border-white/10 bg-black/35 backdrop-blur-[2px]">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: rarityStyle.accent,
                      boxShadow: `0 0 10px ${rarityStyle.accent}`,
                    }}
                  />
                  <h2 className="font-display text-sm font-bold tracking-wide text-white truncate">
                    {card.displayName}
                  </h2>
                </div>
                <p className="text-[10.5px] font-mono text-slate-400 truncate">
                  @{card.username} · NV. {card.level}
                </p>
              </div>

              {/* Mana & HP pill */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="px-2 py-0.5 rounded-full bg-white/6 border border-white/15 flex items-center gap-1">
                  <span className="text-[10px] font-mono text-rose-300 font-semibold">
                    HP {card.hp}
                  </span>
                </div>
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center font-display text-xs font-extrabold text-slate-950 shadow-inner"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, #ffffff, ${rarityStyle.accent})`,
                    boxShadow: `0 0 14px ${rarityStyle.accent}99`,
                  }}
                  title={`Custo de Mana: ${card.manaCost}`}
                >
                  {card.manaCost}
                </div>
              </div>
            </div>

            {/* Artwork / Avatar Stage with 3D Parallax Depth */}
            <div className="relative z-10 px-4 pt-2.5 pb-1.5">
              <div
                className="relative h-40 rounded-xl overflow-hidden border border-white/20 bg-linear-to-br from-slate-900 via-[#12162b] to-slate-950 flex items-center justify-center"
                style={{
                  boxShadow: `inset 0 0 36px ${rarityStyle.accent}35`,
                }}
              >
                {/* Parallax Geometric Rune Rings */}
                <div
                  className="absolute w-44 h-44 rounded-full border border-white/15 transition-transform duration-150"
                  style={{
                    borderStyle: "dashed",
                    transform: `translate3d(${ringParallaxX}px, ${ringParallaxY}px, 0) rotate(${(vars.px * 25).toFixed(1)}deg)`,
                  }}
                />
                <div
                  className="absolute w-32 h-32 rounded-full border opacity-45 transition-transform duration-150"
                  style={{
                    borderColor: rarityStyle.accent,
                    transform: `translate3d(${(Number(ringParallaxX) * 0.5).toFixed(2)}px, ${(Number(ringParallaxY) * 0.5).toFixed(2)}px, 0)`,
                  }}
                />

                {/* Top-left Element Tag */}
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9.5px] font-semibold uppercase tracking-wider bg-black/65 border border-white/15 text-slate-200 backdrop-blur-sm">
                  {card.element}
                </span>

                {/* Top-right Rarity Stars */}
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/65 border border-white/15 flex items-center gap-0.5 backdrop-blur-sm">
                  {Array.from({ length: rarityStyle.stars }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-2.5 h-2.5 fill-current"
                      style={{ color: rarityStyle.accent }}
                    />
                  ))}
                  <span
                    className="ml-1 text-[9.5px] font-bold uppercase tracking-wider"
                    style={{ color: rarityStyle.accent }}
                  >
                    {card.rarityLabel}
                  </span>
                </div>

                {/* Floating Parallax Avatar Portrait */}
                <div
                  className="relative w-22 h-22 rounded-full p-0.75 shadow-2xl transition-transform duration-150"
                  style={{
                    background: rarityStyle.borderGradient,
                    transform: `translate3d(${parallaxX}px, ${parallaxY}px, 0)`,
                    boxShadow: `0 12px 28px rgba(0,0,0,0.65), 0 0 22px ${rarityStyle.accent}55`,
                  }}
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
                <div className="absolute bottom-0 inset-x-0 px-3 py-1.5 bg-linear-to-t from-black/95 via-black/75 to-transparent text-center">
                  <p
                    className="font-display text-[11px] font-bold uppercase tracking-widest"
                    style={{ color: rarityStyle.accent }}
                  >
                    {card.rpgClass}
                  </p>
                </div>
              </div>

              {/* Language Elemental Gems */}
              <div className="mt-2 flex items-center justify-center flex-wrap gap-1.5">
                {card.languages.slice(0, 3).map((lang) => (
                  <span
                    key={lang.name}
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-mono bg-white/5 border border-white/10 text-slate-200"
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
            <div className="relative z-10 px-4 py-1 flex-1 flex flex-col justify-center gap-1.5">
              {card.skills.map((skill, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1.5 backdrop-blur-[2px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${rarityStyle.accent}24`,
                          color: rarityStyle.accent,
                        }}
                      >
                        <SkillIcon icon={skill.icon} className="w-3 h-3" />
                      </span>
                      <span className="text-[11.5px] font-bold text-slate-100 truncate">
                        {skill.name}
                      </span>
                    </div>
                    <span
                      className="font-mono text-[11.5px] font-bold shrink-0"
                      style={{ color: rarityStyle.accent }}
                    >
                      {skill.power}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] leading-snug text-slate-300/90 line-clamp-2">
                    {skill.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Flavor Quote */}
            <div className="relative z-10 px-4 pb-1">
              <p className="text-[9.5px] italic text-slate-400 text-center line-clamp-2 leading-tight">
                {card.flavorText}
              </p>
            </div>

            {/* Bottom ATK / DEF & Serial Bar */}
            <div className="relative z-10 px-4 py-2 border-t border-white/10 bg-black/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/15 border border-rose-400/30">
                  <Swords className="w-3 h-3 text-rose-400" />
                  <span className="text-[9.5px] font-mono text-rose-200 uppercase">
                    ATK
                  </span>
                  <span className="text-xs font-mono font-extrabold text-white">
                    {card.atk}
                  </span>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-sky-500/15 border border-sky-400/30">
                  <Shield className="w-3 h-3 text-sky-400" />
                  <span className="text-[9.5px] font-mono text-sky-200 uppercase">
                    DEF
                  </span>
                  <span className="text-xs font-mono font-extrabold text-white">
                    {card.def}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[8.5px] font-mono text-slate-400 leading-none">
                  {card.serialNumber}
                </p>
                <p className="text-[8px] uppercase tracking-wider text-slate-500 mt-0.5">
                  {card.edition}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ================= BACK FACE (ETCHED FOIL GRIMOIRE) ================= */}
        <div
          className="tcg-face tcg-face-back tcg-shell"
          style={{ background: rarityStyle.borderGradient }}
        >
          <div className="tcg-edge-sheen" />
          <div className="relative h-full w-full rounded-[19px] bg-[#0a0d17] p-5 flex flex-col justify-between overflow-hidden">
            {/* Subtle foil layers on the back too */}
            <div className="tcg-holo-prism opacity-25" />
            <div className="tcg-glare" />

            <div
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${rarityStyle.accent}35, transparent 70%)`,
              }}
            />

            <div className="relative z-10 text-center border-b border-white/10 pb-3">
              <p
                className="font-display text-xs uppercase tracking-[0.25em]"
                style={{ color: rarityStyle.accent }}
              >
                Grimório do Perfil
              </p>
              <h3 className="font-display text-base font-bold text-white mt-1">
                {card.displayName}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {card.classSubtitle}
              </p>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-2 my-2">
              <div className="rounded-xl bg-white/4 border border-white/10 p-2.5">
                <div className="flex items-center gap-1.5 text-amber-300 text-[11px]">
                  <Star className="w-3.5 h-3.5" />
                  <span>Estrelas</span>
                </div>
                <p className="font-mono text-base font-bold text-white mt-1">
                  {card.metrics.totalStars.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="rounded-xl bg-white/4 border border-white/10 p-2.5">
                <div className="flex items-center gap-1.5 text-sky-300 text-[11px]">
                  <Users className="w-3.5 h-3.5" />
                  <span>Seguidores</span>
                </div>
                <p className="font-mono text-base font-bold text-white mt-1">
                  {card.metrics.followers.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="rounded-xl bg-white/4 border border-white/10 p-2.5">
                <div className="flex items-center gap-1.5 text-violet-300 text-[11px]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Repositórios</span>
                </div>
                <p className="font-mono text-base font-bold text-white mt-1">
                  {card.metrics.publicRepos.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="rounded-xl bg-white/4 border border-white/10 p-2.5">
                <div className="flex items-center gap-1.5 text-emerald-300 text-[11px]">
                  <GitFork className="w-3.5 h-3.5" />
                  <span>Forks</span>
                </div>
                <p className="font-mono text-base font-bold text-white mt-1">
                  {card.metrics.totalForks.toLocaleString("pt-BR")}
                </p>
              </div>

              <div className="rounded-xl bg-white/4 border border-white/10 p-2.5">
                <div className="flex items-center gap-1.5 text-rose-300 text-[11px]">
                  <GitCommitHorizontal className="w-3.5 h-3.5" />
                  <span>Commits Recentes</span>
                </div>
                <p className="font-mono text-base font-bold text-white mt-1">
                  {card.metrics.recentCommits}
                </p>
              </div>

              <div className="rounded-xl bg-white/4 border border-white/10 p-2.5">
                <div className="flex items-center gap-1.5 text-cyan-300 text-[11px]">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Veterania</span>
                </div>
                <p className="font-mono text-base font-bold text-white mt-1">
                  {card.metrics.accountAgeYears}{" "}
                  {card.metrics.accountAgeYears === 1 ? "ano" : "anos"}
                </p>
              </div>
            </div>

            {/* Power Score Bar */}
            <div className="relative z-10 rounded-xl bg-white/4 border border-white/10 p-3">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-300 font-medium">
                  Índice de Poder
                </span>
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

            <div className="relative z-10 text-center pt-1">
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
