import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/seo";
import { GoldboxCta } from "@/components/gift";
import { TtiGiftCard } from "@/components/tti";
import { FamilyCard } from "@/components/family";
import { SajuResult } from "@/components/saju-result";
import KakaoShareButton from "@/components/kakao-share";
import { SAJU_PATH, SAJU_YEAR, branchTti, calcSaju, sajuScoreLabel, sajuYear, stemName, yearPillar } from "@/lib/saju";
import { decodeSajuShare } from "@/lib/saju-share";
import { YEAR_MAX, ttiName } from "@/lib/tti";
import { recordToolView } from "@/lib/tool-views";

type Params = { code: string };

// 개인 결과라 noindex. 생년월일은 제목·설명에 쓰지 않는다 (미리보기로 퍼지므로)
export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const b = decodeSajuShare((await params).code, YEAR_MAX);
  const robots = { index: false, follow: true };
  if (!b) return { robots };
  const s = calcSaju(b);
  const r = sajuYear(s, SAJU_YEAR);
  const title = `${SAJU_YEAR} 신년 사주 ${r.score}점 - ${stemName(s.day.stem)} 일간, ${r.god}운의 해`;
  const description = `${sajuScoreLabel(r.score)}! 내 사주팔자와 ${SAJU_YEAR}년 운세는? 생년월일 넣고 무료로 바로 확인해보기`;
  return {
    title,
    description,
    robots,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SajuSharePage({ params }: { params: Promise<Params> }) {
  const { code } = await params;
  const b = decodeSajuShare(code, YEAR_MAX);
  if (!b) notFound();
  await recordToolView("saju");

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-5 px-5 pb-12 pt-8">
      <header className="text-center">
        <p className="text-sm font-bold text-foreground/50">{SAJU_YEAR} 신년 사주 결과</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">친구의 사주팔자와 {SAJU_YEAR}년 운세</h1>
      </header>
      <Card>
        <SajuResult birth={b} />
      </Card>
      <Link
        href={SAJU_PATH}
        className="block rounded-2xl bg-primary py-4 text-center text-base font-bold text-white shadow-md transition active:scale-[0.98]"
      >
        나도 무료로 사주 보기 🧧
      </Link>
      <KakaoShareButton path={`/saju/r/${code}`} where="saju-share" label="이 결과 카톡으로 보내기" />
      <TtiGiftCard
        ttis={[branchTti(yearPillar(SAJU_YEAR).branch)]}
        entry="fortune"
        lead={`${SAJU_YEAR}년은 ${ttiName(branchTti(yearPillar(SAJU_YEAR).branch))}의 해. 새해 선물로 상징 아이템은 의미까지 챙길 수 있어`}
      />

      <GoldboxCta
        campaign="family_saju-share-cta"
        content="saju_share"
        vertical="saju"
        title="새해 선물·설 선물, 오늘 특가인지 보고 사자 🎁"
        description="골드박스 오늘의 특가와 역대 최저가 한눈에"
      />
      <FamilyCard seed={code} campaign="saju-share" />
    </main>
  );
}
