import { OG_SIZE, ogScoreCard } from "@/lib/og-card";
import { ttiInfo } from "@/lib/tti";
import { FORTUNE_YEARS, fortuneLabel, isFortuneYear } from "@/lib/fortune";
import { isBornYear } from "@/lib/born-year";
import { getBorn, getBornYears } from "@/lib/born-content";

export const alt = "출생연도별 신년운세";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return FORTUNE_YEARS.flatMap((y) => getBornYears(y).map((b) => ({ year: String(y), birthYear: String(b) })));
}

export default async function OgImage({ params }: { params: Promise<{ year: string; birthYear: string }> }) {
  const p = await params;
  const n = Number(p.year);
  const year = isFortuneYear(n) ? n : 2027;
  const b = Number(p.birthYear);
  const f = isBornYear(b) ? getBorn(year, b) : null;
  if (!f) return ogScoreCard({ icon: "🎂", sub: "출생연도별", title: `${year} 신년운세`, label: "내 출생연도 운세 보기" });
  return ogScoreCard({
    icon: ttiInfo(f.tti).emoji,
    sub: `${f.ganji} ${f.colorTti} · 만 ${f.age}세`,
    title: `${b}년생 ${year}년 운세`,
    score: f.score,
    label: fortuneLabel(f.score),
  });
}
