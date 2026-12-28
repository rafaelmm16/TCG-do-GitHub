import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { fetchGitHubTCGCard, GitHubError } from "@/lib/github";
import { TCGStudio } from "@/components/TCGStudio";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await context.params;
  const clean = username.replace(/^@+/, "");
  return {
    title: `@${clean} — Carta GitHub TCG`,
    description: `Confira a carta colecionável RPG/TCG holográfica de @${clean} no GitHub TCG.`,
    openGraph: {
      title: `@${clean} — Carta GitHub TCG`,
      description: `Carta colecionável holográfica gerada a partir do perfil GitHub de @${clean}.`,
      images: [`/api/card/${encodeURIComponent(clean)}/image?format=og`],
    },
    twitter: {
      card: "summary_large_image",
      title: `@${clean} — Carta GitHub TCG`,
      images: [`/api/card/${encodeURIComponent(clean)}/image?format=og`],
    },
  };
}

export default async function SharedCardPage(context: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await context.params;

  try {
    const card = await fetchGitHubTCGCard(username);
    return <TCGStudio initialCard={card} />;
  } catch (err) {
    const message =
      err instanceof GitHubError
        ? err.message
        : "Não foi possível carregar esta carta.";

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center space-y-5">
        <div className="max-w-md rounded-2xl bg-white/[0.04] border border-white/10 p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-white">
            Carta não encontrada
          </h1>
          <p className="text-sm text-slate-300">{message}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500/25 border border-violet-400/40 text-sm font-medium text-violet-100 hover:bg-violet-500/35 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para a Forja</span>
          </Link>
        </div>
      </div>
    );
  }
}
