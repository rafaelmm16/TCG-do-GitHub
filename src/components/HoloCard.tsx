"use client";

import React, { useEffect, useRef, useState } from "react";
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

export type FoilMode =
  | "auto"
  | "holo"
  | "sunpillar"
  | "radiant"
  | "cosmos"
  | "rainbow"
  | "secret"
  | "off";

type ResolvedEffect = Exclude<FoilMode, "auto" | "off">;

interface HoloCardProps {
  card: TCGCard;
  foilMode?: FoilMode;
  flipped?: boolean;
  onToggleFlip?: () => void;
}

const RARITY_DEFAULT_EFFECT: Record<RarityTier, ResolvedEffect> = {
  common: "holo",
  rare: "sunpillar",
  epic: "radiant",
  legendary: "secret",
  mythic: "cosmos",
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

interface SpringState {
  rx: number;
  ry: number;
  px: number; // 0..100
  py: number; // 0..100
  bgx: number; // 37..63
  bgy: number; // 33..67
  opacity: number; // 0..1
  scale: number; // 1..1.04
}

const REST_STATE: SpringState = {
  rx: 0,
  ry: 0,
  px: 50,
  py: 50,
  bgx: 50,
  bgy: 50,
  opacity: 0,
  scale: 1,
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function adjust(
  value: number,
  fromMin: number,
  fromMax: number,
  toMin: number,
  toMax: number
) {
  return toMin + ((toMax - toMin) * (value - fromMin)) / (fromMax - fromMin);
}

export function HoloCard({
  card,
  foilMode = "auto",
  flipped = false,
  onToggleFlip,
}: HoloCardProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const ringOuterRef = useRef<HTMLDivElement>(null);
  const ringInnerRef = useRef<HTMLDivElement>(null);

  const currentRef = useRef<SpringState>({ ...REST_STATE });
  const targetRef = useRef<SpringState>({ ...REST_STATE });
  const interactingRef = useRef(false);
  const draggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);

  const rarityStyle = RARITY_CONFIG[card.rarity];
  const holoEnabled = foilMode !== "off";
  const resolvedEffect: ResolvedEffect =
    foilMode === "auto"
      ? RARITY_DEFAULT_EFFECT[card.rarity]
      : foilMode === "off"
        ? "holo"
        : foilMode;

  // Apply CSS variables directly on DOM node at 60fps (poke-holo spring smoothness, zero React re-renders)
  const applyStyles = (s: SpringState) => {
    const el = cardRef.current;
    if (!el) return;

    const fromTop = s.py / 100;
    const fromLeft = s.px / 100;
    const fromCenter = clamp(
      Math.sqrt((s.py - 50) * (s.py - 50) + (s.px - 50) * (s.px - 50)) / 50,
      0,
      1
    );

    el.style.setProperty("--pointer-x", `${s.px.toFixed(2)}%`);
    el.style.setProperty("--pointer-y", `${s.py.toFixed(2)}%`);
    el.style.setProperty("--pointer-from-center", fromCenter.toFixed(3));
    el.style.setProperty("--pointer-from-top", fromTop.toFixed(3));
    el.style.setProperty("--pointer-from-left", fromLeft.toFixed(3));
    el.style.setProperty("--background-x", `${s.bgx.toFixed(2)}%`);
    el.style.setProperty("--background-y", `${s.bgy.toFixed(2)}%`);
    el.style.setProperty("--card-opacity", s.opacity.toFixed(3));
    el.style.setProperty("--rotate-x", `${s.rx.toFixed(2)}deg`);
    el.style.setProperty("--rotate-y", `${s.ry.toFixed(2)}deg`);
    el.style.setProperty("--card-scale", s.scale.toFixed(4));

    // Parallax inside portrait frame
    const normX = (s.px - 50) / 50; // -1..1
    const normY = (s.py - 50) / 50; // -1..1
    if (avatarRef.current) {
      avatarRef.current.style.transform = `translate3d(${(normX * 7).toFixed(2)}px, ${(normY * 7).toFixed(2)}px, 0)`;
    }
    if (ringOuterRef.current) {
      ringOuterRef.current.style.transform = `translate3d(${(normX * -11).toFixed(2)}px, ${(normY * -11).toFixed(2)}px, 0) rotate(${(normX * 22).toFixed(1)}deg)`;
    }
    if (ringInnerRef.current) {
      ringInnerRef.current.style.transform = `translate3d(${(normX * -5.5).toFixed(2)}px, ${(normY * -5.5).toFixed(2)}px, 0)`;
    }
  };

  const startLoop = () => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      // Smooth spring lerp (faster when interacting, silky snap-back when released)
      const ease = interactingRef.current ? 0.16 : 0.085;

      cur.rx += (tgt.rx - cur.rx) * ease;
      cur.ry += (tgt.ry - cur.ry) * ease;
      cur.px += (tgt.px - cur.px) * ease;
      cur.py += (tgt.py - cur.py) * ease;
      cur.bgx += (tgt.bgx - cur.bgx) * ease;
      cur.bgy += (tgt.bgy - cur.bgy) * ease;
      cur.opacity += (tgt.opacity - cur.opacity) * ease;
      cur.scale += (tgt.scale - cur.scale) * ease;

      applyStyles(cur);

      const settled =
        Math.abs(tgt.rx - cur.rx) < 0.02 &&
        Math.abs(tgt.ry - cur.ry) < 0.02 &&
        Math.abs(tgt.px - cur.px) < 0.05 &&
        Math.abs(tgt.py - cur.py) < 0.05 &&
        Math.abs(tgt.opacity - cur.opacity) < 0.005 &&
        Math.abs(tgt.scale - cur.scale) < 0.0005;

      if (settled && !interactingRef.current) {
        currentRef.current = { ...tgt };
        applyStyles(currentRef.current);
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    applyStyles(currentRef.current);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const updateFromClientPoint = (clientX: number, clientY: number) => {
    const el = sceneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const absoluteX = clientX - rect.left;
    const absoluteY = clientY - rect.top;

    const percentX = clamp((100 / rect.width) * absoluteX, 0, 100);
    const percentY = clamp((100 / rect.height) * absoluteY, 0, 100);
    const centerX = percentX - 50;
    const centerY = percentY - 50;

    // Exact poke-holo rotation & background mapping
    interactingRef.current = true;
    if (!isInteracting) setIsInteracting(true);

    targetRef.current = {
      rx: -(centerX / 3.2),
      ry: centerY / 2.8,
      px: percentX,
      py: percentY,
      bgx: adjust(percentX, 0, 100, 37, 63),
      bgy: adjust(percentY, 0, 100, 33, 67),
      opacity: 1,
      scale: 1.035,
    };

    startLoop();
  };

  const resetCard = () => {
    interactingRef.current = false;
    draggingRef.current = false;
    activePointerIdRef.current = null;
    pointerDownPosRef.current = null;
    setIsInteracting(false);
    targetRef.current = { ...REST_STATE };
    startLoop();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only primary mouse button or touch/pen
    if (e.pointerType === "mouse" && e.button !== 0) return;
    draggingRef.current = true;
    dragMovedRef.current = false;
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    activePointerIdRef.current = e.pointerId;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unavailable
    }

    updateFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // If holding/dragging, ignore unrelated pointers
    if (
      activePointerIdRef.current !== null &&
      e.pointerId !== activePointerIdRef.current
    ) {
      return;
    }

    if (draggingRef.current && pointerDownPosRef.current) {
      const dx = e.clientX - pointerDownPosRef.current.x;
      const dy = e.clientY - pointerDownPosRef.current.y;
      if (Math.hypot(dx, dy) > 8) {
        dragMovedRef.current = true;
      }
    }

    updateFromClientPoint(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      activePointerIdRef.current !== null &&
      e.pointerId !== activePointerIdRef.current
    ) {
      return;
    }

    const wasDrag = dragMovedRef.current;
    draggingRef.current = false;
    pointerDownPosRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    activePointerIdRef.current = null;

    // Flip only on a quick tap/click (not after holding & dragging to inspect foil)
    if (!wasDrag) {
      onToggleFlip?.();
    }

    // On touch devices, smoothly return to rest after releasing finger
    if (e.pointerType !== "mouse") {
      resetCard();
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    // Keep tracking smoothly while user is holding/dragging with pointer capture
    if (draggingRef.current) return;
    if (e.pointerType === "mouse") {
      resetCard();
    }
  };

  const handlePointerCancel = () => {
    resetCard();
  };

  const baseVars = {
    "--holo-enabled": holoEnabled ? 1 : 0,
    "--card-glow": rarityStyle.bgGlow,
  } as React.CSSProperties;

  return (
    <div
      ref={sceneRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerCancel}
      onLostPointerCapture={() => {
        if (draggingRef.current) {
          resetCard();
        }
      }}
      onDragStart={(e) => e.preventDefault()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggleFlip?.();
        }
      }}
      aria-label={`Carta TCG de ${card.displayName}. Arraste para inclinar ou clique para virar.`}
      className="tcg-scene select-none cursor-grab active:cursor-grabbing focus:outline-none"
    >
      <div
        ref={cardRef}
        data-interacting={isInteracting}
        data-flipped={flipped}
        data-effect={resolvedEffect}
        style={baseVars}
        className="tcg-card-rotator"
      >
        {/* ================= FRONT FACE ================= */}
        <div
          className={`tcg-face tcg-shell ${
            card.rarity === "mythic" ||
            resolvedEffect === "cosmos" ||
            resolvedEffect === "rainbow"
              ? "tcg-mythic-aura"
              : ""
          }`}
          style={{ background: rarityStyle.borderGradient }}
        >
          <div className="relative h-full w-full rounded-[19px] bg-[#0b0e19] flex flex-col justify-between overflow-hidden">
            {/* Subtle radial inner backdrop */}
            <div
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                background: `radial-gradient(circle at 50% 28%, ${rarityStyle.accent}3a, transparent 64%)`,
              }}
            />

            {/* POKE-HOLO SHINE + GLARE LAYERS */}
            <div className="poke__shine" />
            <div className="poke__glare" />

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
                  ref={ringOuterRef}
                  className="absolute w-36 h-36 rounded-full border border-white/15 -mt-2"
                  style={{ borderStyle: "dashed" }}
                />
                <div
                  ref={ringInnerRef}
                  className="absolute w-24 h-24 rounded-full border opacity-45 -mt-2"
                  style={{ borderColor: rarityStyle.accent }}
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
                  ref={avatarRef}
                  className="relative w-16 h-16 -mt-2 rounded-full p-0.75 shadow-2xl"
                  style={{
                    background: rarityStyle.borderGradient,
                    boxShadow: `0 12px 28px rgba(0,0,0,0.65), 0 0 22px ${rarityStyle.accent}55`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.avatarUrl}
                    alt={card.displayName}
                    draggable={false}
                    className="w-full h-full rounded-full object-cover bg-slate-900 pointer-events-none"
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
                  <span className="text-[9.5px] font-mono text-rose-200 uppercase">ATK</span>
                  <span className="text-xs font-mono font-extrabold text-white">
                    {card.atk}
                  </span>
                </div>
                <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-sky-500/15 border border-sky-400/30">
                  <Shield className="w-3 h-3 text-sky-400" />
                  <span className="text-[9.5px] font-mono text-sky-200 uppercase">DEF</span>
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

        {/* ================= BACK FACE (POKE-HOLO ETCHED GRIMOIRE) ================= */}
        <div
          className="tcg-face tcg-face-back tcg-shell"
          style={{ background: rarityStyle.borderGradient }}
        >
          <div className="relative h-full w-full rounded-[19px] bg-[#0a0d17] p-5 flex flex-col justify-between overflow-hidden">
            <div className="poke__shine opacity-35" />
            <div className="poke__glare" />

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
              <p className="text-xs text-slate-400 mt-0.5">{card.classSubtitle}</p>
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
