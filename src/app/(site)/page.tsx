import Link from "next/link";
import ScoreApp from "@/app/ScoreApp";
import { ArticleAd, JsonLd, TypeGrid } from "@/components/seo";
import { getTopPairs, pairPath, scoreEmoji } from "@/lib/mbti";
import { TTI_INDEX_PATH, ttiInfo } from "@/lib/tti";
import { LATEST_FORTUNE_YEAR, fortuneIndexPath, yearLabel } from "@/lib/fortune";
import { TtiGrid } from "@/components/tti";
import { ZodiacGrid } from "@/components/zodiac";
import MyToday from "@/components/my-today";
import RecentHistory from "@/components/recent-history";
import EventBanner from "@/components/event-banner";
import { ZODIAC_INDEX_PATH } from "@/lib/zodiac";
import { SAJU_PATH } from "@/lib/saju";
import { zodiacFortuneIndexPath } from "@/lib/zodiac-fortune";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { NAV, NAV_GROUPS } from "@/lib/nav";

// 구조화 데이터 (SEO/AEO) — 답변 엔진이 서비스와 FAQ를 이해하도록.
// 레이아웃에 두면 모든 페이지에 이 FAQPage 가 붙어, 자기 FAQPage 를 가진
// /pair·/mbti·/tti 페이지에 FAQPage 가 두 개씩 생긴다. 홈 소개 내용이라 홈에만 둔다.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web",
      inLanguage: "ko-KR",
      offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "몇점이야?는 어떤 서비스인가요?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "MBTI 궁합 테스트를 중심으로 띠·별자리·이름·생일 궁합, 오늘의 운세, 무료 사주와 신년운세를 한곳에서 볼 수 있는 무료 궁합·운세 모음입니다. MBTI 궁합은 두 사람의 MBTI·나이·성별·혈액형으로 관계 유형별 점수를 AI가 분석해 줍니다.",
          },
        },
        {
          "@type": "Question",
          name: "어떤 궁합과 운세를 볼 수 있나요?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "궁합은 MBTI 궁합(AI 분석), 12띠 궁합, 12별자리 궁합, 이름 궁합(획수), 생일 궁합을, 운세는 띠·별자리 오늘의 운세, 띠별·별자리 신년운세, 생년월일시로 보는 무료 사주를 볼 수 있습니다. 커플 기념일 계산기와 선물 추천도 있습니다.",
          },
        },
        {
          "@type": "Question",
          name: "궁합 점수는 어떻게 계산되나요?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "입력한 정보를 바탕으로 AI가 MBTI 궁합, 소통 스타일, 감성 케미, 장기 관계 4가지 지표를 평가하고 이를 종합해 0~100점의 총점과 한 줄 평을 만들어 줍니다.",
          },
        },
        {
          "@type": "Question",
          name: "이용 요금이 있나요?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "완전 무료입니다. 회원가입 없이 바로 이용할 수 있습니다.",
          },
        },
        {
          "@type": "Question",
          name: "어떤 정보를 입력해야 하나요?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "두 사람의 MBTI만 있으면 분석할 수 있고, 나이·성별·혈액형은 선택 입력입니다. 정보를 더 넣을수록 분석이 구체적으로 나옵니다.",
          },
        },
        {
          "@type": "Question",
          name: "결과를 친구와 공유할 수 있나요?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "네. 결과 화면의 공유 버튼을 누르면 입력값이 담긴 링크가 생성되어, 친구가 링크만 열어도 같은 결과를 바로 볼 수 있습니다.",
          },
        },
      ],
    },
  ],
};


export default function Page() {
  const top = getTopPairs(6);
  return (
    <>
      <JsonLd data={jsonLd} />
      <main className="mx-auto flex w-full max-w-[480px] flex-col gap-4 px-5 pb-6 pt-6">
        <header className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-primary">몇점이야? 🔮</h1>
          <p className="mt-1 text-sm text-foreground/60">MBTI·띠·별자리 궁합부터 사주·신년운세까지</p>
        </header>
        {/* 다가오는 시즌 이벤트 배너 (45일 전부터) */}
        <EventBanner />
        {/* 신년 시즌(12~2월) 진입점: 띠·사주·별자리 신년운세 */}
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-base font-extrabold">
            🧧 {LATEST_FORTUNE_YEAR} 신년운세 · {yearLabel(LATEST_FORTUNE_YEAR).ganji}
          </h2>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Link href={SAJU_PATH} className="rounded-2xl bg-primary/10 px-1 py-3 text-primary">
              <span className="block text-xl" aria-hidden>
                🧧
              </span>
              <span className="block text-xs font-extrabold">무료 신년 사주</span>
            </Link>
            <Link href={fortuneIndexPath(LATEST_FORTUNE_YEAR)} className="rounded-2xl bg-background px-1 py-3 hover:text-primary">
              <span className="block text-xl" aria-hidden>
                {ttiInfo(yearLabel(LATEST_FORTUNE_YEAR).tti).emoji}
              </span>
              <span className="block text-xs font-extrabold">띠별 운세</span>
            </Link>
            <Link href={zodiacFortuneIndexPath(LATEST_FORTUNE_YEAR)} className="rounded-2xl bg-background px-1 py-3 hover:text-primary">
              <span className="block text-xl" aria-hidden>
                🪐
              </span>
              <span className="block text-xs font-extrabold">별자리 운세</span>
            </Link>
          </div>
        </div>
        {/* 재방문용: 생일 저장한 사람에겐 오늘 점수, 아니면 저장 유도 한 줄 */}
        <MyToday variant="compact" />
        <RecentHistory limit={3} />
        <ServiceCards />
      </main>
      {/* 원래 홈 메인이던 MBTI 궁합 테스트. 공유·?mm= 로 결과가 뜨면 이 위치로 스크롤된다 */}
      <ScoreApp embedded />
      {/* 검색 유입/크롤링용 콘텐츠 링크 (앱 아래) */}
      <section className="mx-auto flex w-full max-w-[480px] flex-col gap-4 px-5 pb-8">
        <ArticleAd />
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold">MBTI별 궁합 순위</h2>
            <Link href="/mbti" className="text-xs font-bold text-primary underline underline-offset-2">
              전체 궁합표 →
            </Link>
          </div>
          <TypeGrid />
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-base font-extrabold">궁합 점수 높은 조합</h2>
          <ul className="grid grid-cols-2 gap-2">
            {top.map((p) => (
              <li key={`${p.a}-${p.b}`}>
                <Link
                  href={pairPath(p.a, p.b)}
                  className="flex items-center justify-between rounded-xl border-2 border-foreground/10 bg-background px-3 py-2 text-sm transition hover:border-primary/50"
                >
                  <span className="font-bold">
                    {p.a} × {p.b}
                  </span>
                  <span className="font-extrabold text-primary">
                    {scoreEmoji(p.overall)} {p.overall}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold">띠 궁합도 볼까?</h2>
            <Link
              href={TTI_INDEX_PATH}
              className="text-xs font-bold text-primary underline underline-offset-2"
            >
              띠 궁합표 →
            </Link>
          </div>
          <TtiGrid />
          <Link
            href={fortuneIndexPath(LATEST_FORTUNE_YEAR)}
            className="mt-3 block rounded-xl bg-primary/10 py-2.5 text-center text-sm font-bold text-primary"
          >
            {ttiInfo(yearLabel(LATEST_FORTUNE_YEAR).tti).emoji} {LATEST_FORTUNE_YEAR} 띠별 신년운세
            보기 →
          </Link>
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold">별자리 궁합도 볼까?</h2>
            <Link
              href={ZODIAC_INDEX_PATH}
              className="text-xs font-bold text-primary underline underline-offset-2"
            >
              별자리 궁합표 →
            </Link>
          </div>
          <ZodiacGrid />
        </div>
      </section>
    </>
  );
}

/** 서비스 카드 — 헤더 메뉴와 같은 목록(nav.ts)을 묶음별로 보여 준다 */
function ServiceCards() {
  return (
    <nav aria-label="전체 서비스" className="flex flex-col gap-3">
      {NAV_GROUPS.map((g) => (
        <section key={g} className="rounded-3xl bg-white p-4 shadow-sm">
          <h2 className="mb-2.5 text-base font-extrabold">{g}</h2>
          <ul className="grid grid-cols-2 gap-2 [&>li:last-child:nth-child(odd)]:col-span-2">
            {NAV.filter((n) => n.group === g).map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className="flex min-h-14 items-center gap-2 rounded-2xl bg-background px-3 py-2 transition hover:text-primary"
                >
                  <span className="text-xl" aria-hidden>
                    {n.emoji}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-extrabold">{n.label}</span>
                    <span className="truncate text-[11px] text-foreground/50">{n.desc}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
