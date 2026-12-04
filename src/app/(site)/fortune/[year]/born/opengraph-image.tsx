import { OG_SIZE, ogScoreCard } from "@/lib/og-card";
import { FORTUNE_YEARS, isFortuneYear, yearLabel } from "@/lib/fortune";
import { getBornYears } from "@/lib/born-content";

export const alt = "출생연도별 신년운세";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return FORTUNE_YEARS.filter((y) => getBornYears(y).length).map((y) => ({ year: String(y) }));
}

export default async function OgImage({ params }: { params: Promise<{ year: string }> }) {
  const n = Number((await params).year);
  const year = isFortuneYear(n) ? n : 2027;
  return ogScoreCard({
    icon: "🎂",
    sub: `${yearLabel(year).ganji} · 48년생 ~ 20년생`,
    title: `${year} 출생연도별 운세`,
    label: "내 출생연도의 나이·띠·납음과 좋은 달",
  });
}
