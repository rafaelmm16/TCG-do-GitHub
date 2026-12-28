import { getDefaultCard } from "@/lib/github";
import { TCGStudio } from "@/components/TCGStudio";

export default function HomePage() {
  const initialCard = getDefaultCard("torvalds");
  return <TCGStudio initialCard={initialCard} />;
}
