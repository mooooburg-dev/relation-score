import { OG_SIZE, ogScoreCard } from "@/lib/og-card";
import { SAJU_YEAR, STEMS_HANJA, calcSaju, sajuScoreLabel, sajuYear, stemName } from "@/lib/saju";
import { decodeSajuShare } from "@/lib/saju-share";
import { YEAR_MAX } from "@/lib/tti";

export const alt = "신년 사주 결과";
export const size = OG_SIZE;
export const contentType = "image/png";

/** 공유 미리보기. 생년월일은 그리지 않는다 (일간·점수만) */
export default async function OgImage({ params }: { params: Promise<{ code: string }> }) {
  const b = decodeSajuShare((await params).code, YEAR_MAX);
  if (!b) {
    return ogScoreCard({ icon: "🧧", sub: "무료 사주", title: `${SAJU_YEAR} 신년 사주`, label: "내 사주팔자 보기" });
  }
  const s = calcSaju(b);
  const r = sajuYear(s, SAJU_YEAR);
  return ogScoreCard({
    icon: STEMS_HANJA[s.day.stem],
    sub: `${stemName(s.day.stem)} 일간 · ${r.god}운의 해`,
    title: `${SAJU_YEAR} 신년 사주`,
    score: r.score,
    label: sajuScoreLabel(r.score),
  });
}
