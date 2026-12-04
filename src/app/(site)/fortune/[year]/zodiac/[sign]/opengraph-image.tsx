import { OG_SIZE, ogScoreCard } from "@/lib/og-card";
import { sajuScoreLabel } from "@/lib/saju";
import { isZodiac, zodiacDates, zodiacInfo, zodiacName } from "@/lib/zodiac";
import { ZODIAC_FORTUNE_YEARS, isZodiacFortuneYear, zodiacFortuneScore } from "@/lib/zodiac-fortune";
import { getZodiacFortuneSigns } from "@/lib/zodiac-fortune-content";

export const alt = "별자리 신년운세 점수";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return ZODIAC_FORTUNE_YEARS.flatMap((y) => getZodiacFortuneSigns(y).map((sign) => ({ year: String(y), sign })));
}

export default async function OgImage({ params }: { params: Promise<{ year: string; sign: string }> }) {
  const p = await params;
  const n = Number(p.year);
  const year = isZodiacFortuneYear(n) ? n : 2027;
  const z = isZodiac(p.sign) ? p.sign : "aries";
  const r = zodiacFortuneScore(year, z)!;
  return ogScoreCard({
    icon: zodiacInfo(z).symbol,
    sub: zodiacDates(z),
    title: `${year}년 ${zodiacName(z)} 운세`,
    score: r.score,
    label: sajuScoreLabel(r.score),
  });
}
