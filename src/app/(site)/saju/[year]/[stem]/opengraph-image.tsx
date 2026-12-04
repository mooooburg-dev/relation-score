import { OG_SIZE, ogScoreCard } from "@/lib/og-card";
import {
  STEMS_HANJA,
  STEM_SLUGS,
  isStemSlug,
  pillarName,
  sajuScoreLabel,
  stemName,
  stemOfSlug,
  stemYearScore,
  yearPillar,
} from "@/lib/saju";
import { SAJU_YEARS, getSajuStems, isSajuYear } from "@/lib/saju-content";

export const alt = "일간별 신년 사주";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return SAJU_YEARS.flatMap((y) => getSajuStems(y).map((s) => ({ year: String(y), stem: STEM_SLUGS[s] })));
}

export default async function OgImage({ params }: { params: Promise<{ year: string; stem: string }> }) {
  const p = await params;
  const n = Number(p.year);
  const year = isSajuYear(n) ? n : 2027;
  const stem = isStemSlug(p.stem) ? stemOfSlug(p.stem) : 0;
  const r = stemYearScore(stem, year);
  return ogScoreCard({
    icon: STEMS_HANJA[stem],
    sub: `${pillarName(yearPillar(year))}년 · ${r.god}운의 해`,
    title: `${year} ${stemName(stem)} 일간 운세`,
    score: r.score,
    label: sajuScoreLabel(r.score),
  });
}
