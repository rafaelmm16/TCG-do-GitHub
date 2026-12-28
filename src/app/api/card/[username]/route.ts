import { NextResponse } from "next/server";
import { fetchGitHubTCGCard, GitHubError } from "@/lib/github";

export async function GET(
  _request: Request,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  try {
    const card = await fetchGitHubTCGCard(username);
    return NextResponse.json(card, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
      },
    });
  } catch (err) {
    if (err instanceof GitHubError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { error: "Erro inesperado ao gerar a carta." },
      { status: 500 }
    );
  }
}
