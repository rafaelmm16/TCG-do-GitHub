import { RARITY_CONFIG } from "./tcg-engine";
import type { RarityTier, TCGCard } from "./types";

const RARITY_STOPS: Record<RarityTier, string[]> = {
  common: ["#475569", "#94a3b8", "#334155"],
  rare: ["#0284c7", "#38bdf8", "#6366f1", "#0369a1"],
  epic: ["#7e22ce", "#c084fc", "#f472b6", "#581c87"],
  legendary: ["#b45309", "#fde047", "#f59e0b", "#fb7185", "#d97706"],
  mythic: ["#22d3ee", "#a855f7", "#ec4899", "#facc15", "#34d399"],
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    if (ctx.measureText(last).width > maxWidth) {
      let trimmed = last;
      while (trimmed.length > 3 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
        trimmed = trimmed.slice(0, -1);
      }
      lines[maxLines - 1] = `${trimmed}...`;
    }
  }
  return lines;
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function exportCardToPng(card: TCGCard): Promise<void> {
  const W = 600;
  const H = 860;
  const DPR = 2;

  const canvas = document.createElement("canvas");
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponível.");
  ctx.scale(DPR, DPR);

  const rarity = RARITY_CONFIG[card.rarity];
  const stops = RARITY_STOPS[card.rarity];

  // Background
  ctx.fillStyle = "#060810";
  ctx.fillRect(0, 0, W, H);

  // Outer metallic gradient border
  const borderGrad = ctx.createLinearGradient(18, 18, W - 18, H - 18);
  stops.forEach((c, i) => borderGrad.addColorStop(i / (stops.length - 1), c));

  drawRoundRect(ctx, 18, 18, W - 36, H - 36, 30);
  ctx.fillStyle = borderGrad;
  ctx.fill();

  // Inner dark card body
  drawRoundRect(ctx, 24, 24, W - 48, H - 48, 25);
  ctx.fillStyle = "#0b0e19";
  ctx.fill();

  // Clip inside card body
  ctx.save();
  drawRoundRect(ctx, 24, 24, W - 48, H - 48, 25);
  ctx.clip();

  // Subtle top radial glow
  const glow = ctx.createRadialGradient(W / 2, 220, 20, W / 2, 220, 320);
  glow.addColorStop(0, `${rarity.accent}38`);
  glow.addColorStop(1, "rgba(11,14,25,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(24, 24, W - 48, H - 48);

  // Header bar
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.fillRect(24, 24, W - 48, 84);
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(24, 108);
  ctx.lineTo(W - 24, 108);
  ctx.stroke();

  // Rarity dot + Name
  ctx.beginPath();
  ctx.arc(54, 58, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = rarity.accent;
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 24px Georgia, serif";
  const displayName =
    card.displayName.length > 20
      ? `${card.displayName.slice(0, 19)}…`
      : card.displayName;
  ctx.fillText(displayName, 70, 66);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 14px ui-monospace, monospace";
  ctx.fillText(`@${card.username} · NV. ${card.level}`, 48, 90);

  // HP Pill
  drawRoundRect(ctx, W - 186, 48, 82, 34, 17);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.stroke();
  ctx.fillStyle = "#fda4af";
  ctx.font = "700 14px ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.fillText(`HP ${card.hp}`, W - 145, 70);

  // Mana Orb
  ctx.beginPath();
  ctx.arc(W - 68, 65, 20, 0, Math.PI * 2);
  const orbGrad = ctx.createRadialGradient(W - 74, 58, 3, W - 68, 65, 20);
  orbGrad.addColorStop(0, "#ffffff");
  orbGrad.addColorStop(1, rarity.accent);
  ctx.fillStyle = orbGrad;
  ctx.fill();
  ctx.fillStyle = "#090d16";
  ctx.font = "900 18px Georgia, serif";
  ctx.fillText(String(card.manaCost), W - 68, 71);
  ctx.textAlign = "left";

  // Artwork / Portrait Stage
  const stageX = 48;
  const stageY = 128;
  const stageW = W - 96;
  const stageH = 248;

  drawRoundRect(ctx, stageX, stageY, stageW, stageH, 18);
  const stageGrad = ctx.createRadialGradient(
    W / 2,
    stageY + 115,
    18,
    W / 2,
    stageY + 115,
    220
  );
  stageGrad.addColorStop(0, `${rarity.accent}40`);
  stageGrad.addColorStop(1, "#0f1426");
  ctx.fillStyle = stageGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.stroke();

  // Rune rings behind avatar
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.beginPath();
  ctx.arc(W / 2, stageY + 112, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = `${rarity.accent}66`;
  ctx.beginPath();
  ctx.arc(W / 2, stageY + 112, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Top-left Element Badge
  ctx.font = "700 12px system-ui, sans-serif";
  const elemText = card.element.toUpperCase();
  const elemW = ctx.measureText(elemText).width + 22;
  drawRoundRect(ctx, stageX + 14, stageY + 14, elemW, 26, 7);
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText(elemText, stageX + 25, stageY + 31);

  // Top-right Rarity Badge
  const rarityText = `${"★".repeat(rarity.stars)} ${card.rarityLabel.toUpperCase()}`;
  const rarW = ctx.measureText(rarityText).width + 24;
  drawRoundRect(ctx, stageX + stageW - rarW - 14, stageY + 14, rarW, 26, 7);
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.stroke();
  ctx.fillStyle = rarity.accent;
  ctx.fillText(rarityText, stageX + stageW - rarW - 2, stageY + 31);

  // Avatar Circle
  const avatarCx = W / 2;
  const avatarCy = stageY + 112;
  const avatarR = 58;

  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR + 4, 0, Math.PI * 2);
  ctx.fillStyle = borderGrad;
  ctx.fill();

  const avatarImg = await loadImage(card.avatarUrl);
  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
  ctx.clip();
  if (avatarImg) {
    ctx.drawImage(
      avatarImg,
      avatarCx - avatarR,
      avatarCy - avatarR,
      avatarR * 2,
      avatarR * 2
    );
  } else {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(avatarCx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
  }
  ctx.restore();

  // Class Banner
  ctx.save();
  drawRoundRect(ctx, stageX, stageY, stageW, stageH, 18);
  ctx.clip();
  ctx.fillStyle = "rgba(5,7,14,0.88)";
  ctx.fillRect(stageX, stageY + stageH - 42, stageW, 42);
  ctx.fillStyle = rarity.accent;
  ctx.font = "700 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(card.rpgClass.toUpperCase(), W / 2, stageY + stageH - 15);
  ctx.textAlign = "left";
  ctx.restore();

  // Language Pills
  const topLangs = card.languages.slice(0, 3);
  ctx.font = "600 13px ui-monospace, monospace";
  const pillWidths = topLangs.map(
    (l) => ctx.measureText(`${l.name} ${l.percentage}%`).width + 36
  );
  const totalPillsW =
    pillWidths.reduce((a, b) => a + b, 0) + (topLangs.length - 1) * 10;
  let pillX = (W - totalPillsW) / 2;
  const pillY = stageY + stageH + 16;

  topLangs.forEach((lang, i) => {
    const pw = pillWidths[i];
    drawRoundRect(ctx, pillX, pillY, pw, 28, 14);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(pillX + 14, pillY + 14, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = lang.color;
    ctx.fill();

    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(`${lang.name} ${lang.percentage}%`, pillX + 24, pillY + 18);
    pillX += pw + 10;
  });

  // Skills
  let skillY = pillY + 46;
  card.skills.forEach((skill) => {
    const boxH = 92;
    drawRoundRect(ctx, 48, skillY, W - 96, boxH, 14);
    ctx.fillStyle = "rgba(255,255,255,0.045)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.11)";
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText(skill.name, 66, skillY + 29);

    ctx.fillStyle = rarity.accent;
    ctx.font = "700 17px ui-monospace, monospace";
    ctx.textAlign = "right";
    ctx.fillText(skill.power, W - 66, skillY + 29);
    ctx.textAlign = "left";

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "400 13.5px system-ui, sans-serif";
    const descLines = wrapText(ctx, skill.description, W - 132, 2);
    descLines.forEach((line, idx) => {
      ctx.fillText(line, 66, skillY + 54 + idx * 19);
    });

    skillY += boxH + 14;
  });

  // Flavor Text
  ctx.fillStyle = "#94a3b8";
  ctx.font = "italic 13px Georgia, serif";
  ctx.textAlign = "center";
  const flavorLines = wrapText(ctx, card.flavorText, W - 110, 2);
  flavorLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, skillY + 22 + idx * 18);
  });
  ctx.textAlign = "left";

  // Footer Bar
  const footY = H - 102;
  ctx.fillStyle = "rgba(0,0,0,0.48)";
  ctx.fillRect(24, footY, W - 48, 78);
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.moveTo(24, footY);
  ctx.lineTo(W - 24, footY);
  ctx.stroke();

  // ATK Box
  drawRoundRect(ctx, 48, footY + 18, 126, 42, 10);
  ctx.fillStyle = "rgba(244,63,94,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(251,113,133,0.42)";
  ctx.stroke();
  ctx.fillStyle = "#fda4af";
  ctx.font = "700 13px ui-monospace, monospace";
  ctx.fillText("ATK", 62, footY + 44);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 18px ui-monospace, monospace";
  ctx.fillText(String(card.atk), 104, footY + 45);

  // DEF Box
  drawRoundRect(ctx, 186, footY + 18, 126, 42, 10);
  ctx.fillStyle = "rgba(14,165,233,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(56,189,248,0.42)";
  ctx.stroke();
  ctx.fillStyle = "#7dd3fc";
  ctx.font = "700 13px ui-monospace, monospace";
  ctx.fillText("DEF", 200, footY + 44);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 18px ui-monospace, monospace";
  ctx.fillText(String(card.def), 242, footY + 45);

  // Serial & Edition
  ctx.textAlign = "right";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "700 13px ui-monospace, monospace";
  ctx.fillText(card.serialNumber, W - 48, footY + 37);
  ctx.fillStyle = "#64748b";
  ctx.font = "600 11px system-ui, sans-serif";
  ctx.fillText(card.edition.toUpperCase(), W - 48, footY + 55);
  ctx.textAlign = "left";

  ctx.restore();

  // Trigger PNG download
  const dataUrl = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `github-tcg-${card.username}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
