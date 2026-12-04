import { OG_SIZE, ogScoreCard } from "@/lib/og-card";
import { zodiacName } from "@/lib/zodiac";
import { ZODIAC_FORTUNE_YEARS, isZodiacFortuneYear, zodiacFortuneRanking } from "@/lib/zodiac-fortune";

export const alt = "별자리 신년운세";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return ZODIAC_FORTUNE_YEARS.map((y) => ({ year: String(y) }));
}

export default async function OgImage({ params }: { params: Promise<{ year: string }> }) {
  const n = Number((await params).year);
  const year = isZodiacFortuneYear(n) ? n : 2027;
  const top = zodiacFortuneRanking(year)
    .slice(0, 2)
    .map((r) => `${zodiacName(r.sign)} ${r.score}`);
  return ogScoreCard({
    icon: "🪐",
    sub: "목성은 사자→처녀, 토성은 양자리",
    title: `${year} 별자리 신년운세`,
    label: top.join(" · "),
  });
}
