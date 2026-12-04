import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArticleAd,
  Breadcrumb,
  Card,
  FaqList,
  JsonLd,
  SectionTitle,
  breadcrumbLd,
  faqLd,
} from "@/components/seo";
import { GoldboxCta } from "@/components/gift";
import { SITE_URL, type Faq } from "@/lib/site";
import { zodiacDates, zodiacInfo, zodiacName } from "@/lib/zodiac";
import {
  TRANSITS,
  ZODIAC_FORTUNE_YEARS,
  isZodiacFortuneYear,
  zodiacFortuneIndexPath,
  zodiacFortunePath,
  zodiacFortuneRanking,
} from "@/lib/zodiac-fortune";
import { getZodiacFortune, getZodiacFortuneSigns } from "@/lib/zodiac-fortune-content";
import { fortuneIndexPath } from "@/lib/fortune";
import { SAJU_PATH } from "@/lib/saju";
import { sajuScoreEmoji } from "@/lib/saju";

// 본문이 있는 해만 만든다. 없는 해는 404
export const dynamicParams = false;

export function generateStaticParams() {
  return ZODIAC_FORTUNE_YEARS.filter((y) => getZodiacFortuneSigns(y).length).map((y) => ({ year: String(y) }));
}

type Params = { year: string };

function texts(year: number) {
  const top = zodiacFortuneRanking(year).slice(0, 3).map((r) => zodiacName(r.sign));
  const title = `${year} 별자리 운세 - 12별자리 신년운세 순위 (목성·토성으로 보는 한 해)`;
  const description = `${year}년 12별자리 신년운세를 총운 점수 순위로 정리했어. 운이 가장 좋은 별자리는 ${top.join("·")}. 목성(행운)과 토성(시험)이 내 별자리 어디를 지나는지로 연애·재물·일·인간관계와 상반기·하반기 흐름까지.`;
  return { title, description };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const year = Number((await params).year);
  if (!isZodiacFortuneYear(year)) return {};
  const { title, description } = texts(year);
  const path = zodiacFortuneIndexPath(year);
  return {
    title,
    description,
    keywords: [
      `${year} 별자리 운세`,
      `${year}년 별자리 운세`,
      `${year} 별자리 신년운세`,
      "별자리 신년운세",
      "12별자리 운세",
      `${year} 목성`,
      `${year} 토성 양자리`,
    ],
    alternates: { canonical: path },
    openGraph: { title: `${title} | 몇점이야?`, description, url: `${SITE_URL}${path}`, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ZodiacFortuneIndexPage({ params }: { params: Promise<Params> }) {
  const year = Number((await params).year);
  if (!isZodiacFortuneYear(year)) notFound();
  const { title, description } = texts(year);
  const path = zodiacFortuneIndexPath(year);
  const ranking = zodiacFortuneRanking(year);
  const tr = TRANSITS[year];

  const faq: Faq[] = [
    {
      q: `${year}년 운이 가장 좋은 별자리는?`,
      a: `목성과 토성의 위치로 보면 ${ranking
        .slice(0, 3)
        .map((r) => `${zodiacName(r.sign)}(${r.score}점)`)
        .join(", ")} 순이야. 목성이 상반기에 머무는 사자자리, 그리고 목성과 좋은 각도를 이루는 불·공기 별자리의 흐름이 좋아.`,
    },
    {
      q: `${year}년 목성은 어느 별자리에 있어?`,
      a: `목성은 ${tr.jupiter.map((j) => `${j.from}~${j.to} ${zodiacName(j.sign)}`).join(", ")}에 머물러. 목성은 행운과 확장의 별이라, 목성이 지나는 분야가 그 해 잘 풀리는 분야로 봐.`,
    },
    {
      q: `${year}년 토성은 어디에 있어?`,
      a: `토성은 ${year}년 내내 ${zodiacName(tr.saturn)}에 있어(2026년 2월 진입, 2028년 4월까지). 토성은 시험과 책임의 별이라 양자리, 그리고 양자리와 90°·180° 관계인 게자리·염소자리·천칭자리는 숙제가 많은 대신 단단해지는 해야.`,
    },
    {
      q: "별자리 신년운세는 어떻게 계산해?",
      a: "내 별자리를 1하우스로 두고(홀 사인 하우스), 목성과 토성이 몇 번째 하우스에 들어오는지와 내 별자리와의 각도(트라인·스퀘어 등)로 점수를 매겨. 목성이 오래 머무는 상반기에 조금 더 무게를 둬.",
    },
    {
      q: "내 별자리는 어떻게 알아?",
      a: "태어난 날짜로 정해져. 양자리 3월 21일~4월 19일부터 물고기자리 2월 19일~3월 20일까지 열두 구간이 있고, 경계 날짜는 해마다 하루 정도 달라질 수 있어.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: title,
        description,
        url: `${SITE_URL}${path}`,
        inLanguage: "ko-KR",
        isPartOf: { "@type": "WebSite", name: "몇점이야?", url: SITE_URL },
      },
      breadcrumbLd([
        { name: `${year} 띠별 운세`, path: fortuneIndexPath(year) },
        { name: `${year} 별자리 운세`, path },
      ]),
      {
        "@type": "ItemList",
        name: `${year}년 별자리 운세`,
        itemListElement: getZodiacFortuneSigns(year).map((z, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `${year} ${zodiacName(z)} 운세`,
          url: `${SITE_URL}${zodiacFortunePath(year, z)}`,
        })),
      },
      faqLd(faq),
    ],
  };

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-5 px-5 pb-12 pt-8">
      <JsonLd data={jsonLd} />
      <Breadcrumb items={[{ name: `${year} 띠별 운세`, path: fortuneIndexPath(year) }, { name: "별자리 운세" }]} />

      <header className="text-center">
        <p className="text-5xl leading-none" aria-hidden>
          🪐
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          {year} 별자리 신년운세
          <span className="mt-1 block text-base font-bold text-foreground/50">목성은 사자→처녀, 토성은 양자리</span>
        </h1>
        <p className="mt-3 text-left text-sm leading-relaxed text-foreground/70">
          서양 점성술의 한 해 운세는 행운의 별 목성과 시험의 별 토성이 어디를 지나는지로 봐. {year}년 목성은
          7월 25일까지 사자자리, 7월 26일부터 처녀자리에 머물고, 토성은 1년 내내 양자리에 있어. 12별자리가 이
          두 행성과 이루는 각도로 점수를 매기고, 분야별·상반기·하반기 흐름까지 정리했어.
        </p>
      </header>

      <Card>
        <SectionTitle>{year}년 별자리 운세 순위</SectionTitle>
        <ol className="flex flex-col gap-1.5">
          {ranking.map((r, i) => {
            const f = getZodiacFortune(year, r.sign);
            const info = zodiacInfo(r.sign);
            const row = (
              <>
                <span className="w-5 shrink-0 text-right text-xs font-bold text-foreground/40">{i + 1}</span>
                <span className="flex w-28 shrink-0 items-center gap-1.5 text-sm font-bold">
                  <span aria-hidden>{info.symbol}</span>
                  {zodiacName(r.sign)}
                </span>
                <span className="flex-1 truncate text-xs text-foreground/60">{f?.headline ?? ""}</span>
                <span className="shrink-0 text-sm font-extrabold text-primary">
                  {sajuScoreEmoji(r.score)} {r.score}
                </span>
              </>
            );
            return (
              <li key={r.sign}>
                {f ? (
                  <Link href={zodiacFortunePath(year, r.sign)} className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-background">
                    {row}
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 px-2 py-1.5">{row}</div>
                )}
              </li>
            );
          })}
        </ol>
      </Card>

      <ArticleAd />

      <Card>
        <SectionTitle>생일로 내 별자리 찾기</SectionTitle>
        <ul className="grid grid-cols-2 gap-2">
          {getZodiacFortuneSigns(year).map((z) => (
            <li key={z}>
              <Link
                href={zodiacFortunePath(year, z)}
                className="flex flex-col rounded-xl border-2 border-foreground/10 bg-background px-3 py-2 transition hover:border-primary/50"
              >
                <span className="text-sm font-bold">
                  {zodiacInfo(z).symbol} {zodiacName(z)}
                </span>
                <span className="text-[11px] text-foreground/50">{zodiacDates(z)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <GoldboxCta
        campaign="family_zodiac-fortune-index-cta"
        content={String(year)}
        vertical="zodiac"
        title="새해 선물·설 선물, 오늘 특가인지 보고 사자 🎁"
        description="골드박스 오늘의 특가와 역대 최저가 한눈에"
      />

      <Card>
        <SectionTitle>자주 묻는 질문</SectionTitle>
        <FaqList faq={faq} />
      </Card>

      <div className="grid grid-cols-2 gap-2 text-sm font-bold">
        <Link href={fortuneIndexPath(year)} className="rounded-2xl border-2 border-primary py-3.5 text-center text-primary">
          🐑 {year} 띠별 운세 →
        </Link>
        <Link href={SAJU_PATH} className="rounded-2xl border-2 border-primary py-3.5 text-center text-primary">
          🧧 {year} 신년 사주 →
        </Link>
      </div>

      <p className="text-center text-[11px] leading-relaxed text-foreground/40">
        별자리 신년운세는 서양 점성술(회귀 황도)의 목성·토성 트랜짓으로 계산한 참고용 콘텐츠야.
      </p>
    </main>
  );
}
