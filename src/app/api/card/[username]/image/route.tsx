import { ImageResponse } from "next/og";
import { fetchGitHubTCGCard } from "@/lib/github";
import { RARITY_CONFIG } from "@/lib/tcg-engine";
import type { TCGCard } from "@/lib/types";

export const runtime = "nodejs";

function CardImageMarkup({ card }: { card: TCGCard }) {
  const rarity = RARITY_CONFIG[card.rarity];
  const stars = "★".repeat(rarity.stars);

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: 18,
        backgroundColor: "#060810",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Metallic outer frame */}
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: 6,
          borderRadius: 30,
          background: rarity.borderGradient,
          boxShadow: `0 20px 60px ${rarity.bgGlow}`,
        }}
      >
        {/* Inner dark card body */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            borderRadius: 25,
            backgroundColor: "#0b0e19",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "20px 24px 16px 24px",
              borderBottom: "1px solid rgba(255,255,255,0.12)",
              backgroundColor: "rgba(0,0,0,0.35)",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", maxWidth: 360 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 26,
                  fontWeight: 800,
                  color: "#ffffff",
                }}
              >
                <div
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 999,
                    backgroundColor: rarity.accent,
                  }}
                />
                <span>{card.displayName.slice(0, 22)}</span>
              </div>
              <span style={{ fontSize: 15, color: "#94a3b8", marginTop: 4 }}>
                @{card.username} · NV. {card.level}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  display: "flex",
                  padding: "6px 12px",
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "#fda4af",
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                HP {card.hp}
              </div>
              <div
                style={{
                  display: "flex",
                  width: 42,
                  height: 42,
                  borderRadius: 999,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: rarity.accent,
                  color: "#090d16",
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                {card.manaCost}
              </div>
            </div>
          </div>

          {/* Portrait Stage */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              padding: "18px 24px 10px 24px",
            }}
          >
            <div
              style={{
                display: "flex",
                position: "relative",
                height: 245,
                borderRadius: 18,
                border: "1px solid rgba(255,255,255,0.16)",
                background: `radial-gradient(circle at 50% 42%, ${rarity.accent}35, #0f1426 70%)`,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              {/* Top badges */}
              <div
                style={{
                  display: "flex",
                  position: "absolute",
                  top: 14,
                  left: 16,
                  right: 16,
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    padding: "4px 12px",
                    borderRadius: 8,
                    backgroundColor: "rgba(0,0,0,0.65)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    color: "#e2e8f0",
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: 1.5,
                  }}
                >
                  {card.element.toUpperCase()}
                </div>
                <div
                  style={{
                    display: "flex",
                    padding: "4px 12px",
                    borderRadius: 8,
                    backgroundColor: "rgba(0,0,0,0.65)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    color: rarity.accent,
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: 1.2,
                  }}
                >
                  {stars} {card.rarityLabel.toUpperCase()}
                </div>
              </div>

              {/* Avatar */}
              <div
                style={{
                  display: "flex",
                  padding: 5,
                  borderRadius: 999,
                  background: rarity.borderGradient,
                  marginBottom: 14,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.avatarUrl}
                  alt={card.username}
                  width={126}
                  height={126}
                  style={{
                    borderRadius: 999,
                    objectFit: "cover",
                  }}
                />
              </div>

              {/* Class title banner */}
              <div
                style={{
                  display: "flex",
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "10px 16px",
                  backgroundColor: "rgba(5,7,14,0.88)",
                  justifyContent: "center",
                  color: rarity.accent,
                  fontSize: 19,
                  fontWeight: 800,
                  letterSpacing: 2.2,
                }}
              >
                {card.rpgClass.toUpperCase()}
              </div>
            </div>

            {/* Languages row */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 10,
                marginTop: 14,
              }}
            >
              {card.languages.slice(0, 3).map((lang) => (
                <div
                  key={lang.name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "5px 12px",
                    borderRadius: 999,
                    backgroundColor: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "#e2e8f0",
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  <div
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 999,
                      backgroundColor: lang.color,
                    }}
                  />
                  <span>{lang.name}</span>
                  <span style={{ color: "#94a3b8" }}>{lang.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              padding: "6px 24px 10px 24px",
            }}
          >
            {card.skills.map((skill, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: "12px 16px",
                  borderRadius: 14,
                  backgroundColor: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 18, fontWeight: 800, color: "#f8fafc" }}>
                    {skill.name}
                  </span>
                  <span style={{ fontSize: 18, fontWeight: 800, color: rarity.accent }}>
                    {skill.power}
                  </span>
                </div>
                <span style={{ fontSize: 14, color: "#cbd5e1", marginTop: 4 }}>
                  {skill.description}
                </span>
              </div>
            ))}
          </div>

          {/* Flavor */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "0 28px 8px 28px",
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontStyle: "italic",
                color: "#94a3b8",
                textAlign: "center",
              }}
            >
              {card.flavorText}
            </span>
          </div>

          {/* Footer ATK/DEF */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 24px",
              borderTop: "1px solid rgba(255,255,255,0.12)",
              backgroundColor: "rgba(0,0,0,0.48)",
            }}
          >
            <div style={{ display: "flex", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "7px 14px",
                  borderRadius: 10,
                  backgroundColor: "rgba(244,63,94,0.16)",
                  border: "1px solid rgba(251,113,133,0.4)",
                  color: "#ffffff",
                  fontSize: 17,
                  fontWeight: 800,
                }}
              >
                <span style={{ color: "#fda4af", fontSize: 14 }}>ATK</span>
                <span>{card.atk}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "7px 14px",
                  borderRadius: 10,
                  backgroundColor: "rgba(14,165,233,0.16)",
                  border: "1px solid rgba(56,189,248,0.4)",
                  color: "#ffffff",
                  fontSize: 17,
                  fontWeight: 800,
                }}
              >
                <span style={{ color: "#7dd3fc", fontSize: 14 }}>DEF</span>
                <span>{card.def}</span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
              }}
            >
              <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 700 }}>
                {card.serialNumber}
              </span>
              <span style={{ fontSize: 11, color: "#64748b", letterSpacing: 1 }}>
                {card.edition.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export async function GET(
  request: Request,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "og" ? "og" : "card";

  try {
    const card = await fetchGitHubTCGCard(username);
    const rarity = RARITY_CONFIG[card.rarity];

    if (format === "og") {
      return new ImageResponse(
        (
          <div
            style={{
              display: "flex",
              width: "100%",
              height: "100%",
              backgroundColor: "#07080f",
              padding: "44px 56px",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundImage: `radial-gradient(circle at 20% 25%, ${rarity.accent}2e, transparent 48%)`,
            }}
          >
            {/* Left Info */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: 620,
                gap: 18,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  color: rarity.accent,
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: 3,
                }}
              >
                <span>GITHUB TCG · {card.rarityLabel.toUpperCase()}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 54,
                  fontWeight: 900,
                  color: "#ffffff",
                  lineHeight: 1.05,
                }}
              >
                {card.displayName}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 28,
                  fontWeight: 700,
                  color: rarity.accent,
                }}
              >
                {card.rpgClass} — {card.element}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 20,
                  color: "#cbd5e1",
                  lineHeight: 1.4,
                }}
              >
                {card.flavorText}
              </div>

              <div style={{ display: "flex", gap: 18, marginTop: 10 }}>
                <div
                  style={{
                    display: "flex",
                    padding: "10px 20px",
                    borderRadius: 12,
                    backgroundColor: "rgba(244,63,94,0.18)",
                    border: "1px solid rgba(251,113,133,0.45)",
                    color: "#fff",
                    fontSize: 22,
                    fontWeight: 800,
                  }}
                >
                  ATK {card.atk}
                </div>
                <div
                  style={{
                    display: "flex",
                    padding: "10px 20px",
                    borderRadius: 12,
                    backgroundColor: "rgba(14,165,233,0.18)",
                    border: "1px solid rgba(56,189,248,0.45)",
                    color: "#fff",
                    fontSize: 22,
                    fontWeight: 800,
                  }}
                >
                  DEF {card.def}
                </div>
                <div
                  style={{
                    display: "flex",
                    padding: "10px 20px",
                    borderRadius: 12,
                    backgroundColor: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    color: "#e2e8f0",
                    fontSize: 22,
                    fontWeight: 800,
                  }}
                >
                  NV. {card.level}
                </div>
              </div>
            </div>

            {/* Right Mini Portrait Card */}
            <div
              style={{
                display: "flex",
                width: 400,
                height: 540,
                padding: 5,
                borderRadius: 26,
                background: rarity.borderGradient,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  height: "100%",
                  borderRadius: 22,
                  backgroundColor: "#0b0e19",
                  padding: 26,
                }}
              >
                <span style={{ color: "#94a3b8", fontSize: 18 }}>@{card.username}</span>
                <div
                  style={{
                    display: "flex",
                    padding: 5,
                    borderRadius: 999,
                    background: rarity.borderGradient,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.avatarUrl}
                    alt={card.username}
                    width={190}
                    height={190}
                    style={{ borderRadius: 999, objectFit: "cover" }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      color: rarity.accent,
                      fontSize: 22,
                      fontWeight: 800,
                    }}
                  >
                    {card.rpgClass}
                  </span>
                  <span style={{ color: "#64748b", fontSize: 15 }}>
                    {card.serialNumber}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ),
        {
          width: 1200,
          height: 630,
        }
      );
    }

    return new ImageResponse(<CardImageMarkup card={card} />, {
      width: 600,
      height: 860,
      headers: {
        "Content-Disposition": `inline; filename="github-tcg-${card.username}.png"`,
        "Cache-Control": "public, max-age=1800, s-maxage=3600",
      },
    });
  } catch {
    return new Response("Não foi possível gerar a imagem desta carta.", {
      status: 404,
    });
  }
}
