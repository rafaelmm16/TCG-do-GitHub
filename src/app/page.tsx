import { fetchGitHubTCGCard } from "@/lib/github";
import { TCGStudio } from "@/components/TCGStudio";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialCard = await fetchGitHubTCGCard("torvalds");
  return <TCGStudio initialCard={initialCard} />;
}
