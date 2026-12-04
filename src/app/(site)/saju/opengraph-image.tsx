import { OG_SIZE, ogScoreCard } from "@/lib/og-card";
import { SAJU_YEAR, pillarHanja, pillarName, yearPillar } from "@/lib/saju";

export const alt = "무료 사주 · 신년 사주";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OgImage() {
  const p = yearPillar(SAJU_YEAR);
  return ogScoreCard({
    icon: "🧧",
    sub: `${pillarName(p)}년(${pillarHanja(p)}) · 붉은 양의 해`,
    title: `${SAJU_YEAR} 무료 신년 사주`,
    label: "만세력 사주팔자 · 일간 · 오행 · 월별 운세",
  });
}
