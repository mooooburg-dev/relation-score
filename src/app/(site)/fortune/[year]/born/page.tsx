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
import { FortuneDisclaimer } from "@/components/fortune";
import { SITE_URL, type Faq } from "@/lib/site";
import { shortYear, ttiInfo, ttiName, ttiScoreEmoji } from "@/lib/tti";
import { FORTUNE_YEARS, fortuneIndexPath, isFortuneYear, yearLabel } from "@/lib/fortune";
import { bornIndexPath, bornYearPath } from "@/lib/born-year";
import { getBorn, getBornYears } from "@/lib/born-content";

export const dynamicParams = false;

export function generateStaticParams() {
  return FORTUNE_YEARS.filter((y) => getBornYears(y).length).map((y) => ({ year: String(y) }));
}

type Params = { year: string };

function texts(year: number) {
  const { ganji } = yearLabel(year);
  const title = `${year} 출생연도별 운세 - 48년생부터 20년생까지 ${ganji} 신년운세`;
  const description = `${year}년 ${ganji} 신년운세를 출생연도별로 정리했어. 60년대생·70년대생·80년대생·90년대생·00년대생까지 내 출생연도의 띠·나이·납음오행과 ${year}년 점수, 좋은 달을 한 번에 확인해.`;
  return { title, description, ganji };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const year = Number((await params).year);
  if (!isFortuneYear(year)) return {};
  const { title, description } = texts(year);
  const path = bornIndexPath(year);
  return {
    title,
    description,
    keywords: [`${year} 출생연도별 운세`, `${year} 나이별 운세`, `${year}년생별 운세`, `${year} 신년운세 출생연도`, "출생연도별 운세"],
    alternates: { canonical: path },
    openGraph: { title: `${title} | 몇점이야?`, description, url: `${SITE_URL}${path}`, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BornIndexPage({ params }: { params: Promise<Params> }) {
  const year = Number((await params).year);
  if (!isFortuneYear(year)) notFound();
  const { title, description, ganji } = texts(year);
  const path = bornIndexPath(year);
  const years = getBornYears(year);
  // 최근 출생연도가 위로 오도록 10년 단위로 묶는다
  const decades = [...new Set(years.map((y) => Math.floor(y / 10) * 10))].sort((a, b) => b - a);
  const all = years.map((y) => getBorn(year, y)!);
  const top = [...all].sort((a, b) => b.score - a.score || a.birthYear - b.birthYear).slice(0, 5);

  const faq: Faq[] = [
    {
      q: `${year}년에 운이 가장 좋은 출생연도는?`,
      a: `띠 총운에 출생연도 보정까지 더하면 ${top
        .slice(0, 3)
        .map((f) => `${f.birthYear}년생 ${ttiName(f.tti)}(${f.score}점)`)
        .join(", ")} 순이야.`,
    },
    {
      q: "같은 띠인데 출생연도마다 운세가 달라?",
      a: "띠 공통 흐름은 같고, 여기에 태어난 해의 천간(갑·을…)이 그 해 천간과 맺는 십성, 그리고 60갑자를 두 해씩 묶은 납음오행의 상생·상극을 더해 −5~+6점 차이를 둬. 나이에 따라 중요한 주제(학업·커리어·건강)도 다르게 풀었어.",
    },
    {
      q: "1~2월생은 어느 해로 봐야 해?",
      a: "띠가 바뀌는 기준은 사주로는 입춘(2월 4일 무렵), 민속으로는 설날이야. 그 전에 태어났다면 전년도 출생연도 운세를 보면 돼.",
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
        { name: "출생연도별 운세", path },
      ]),
      {
        "@type": "ItemList",
        name: `${year} 출생연도별 운세`,
        itemListElement: years.map((y, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `${y}년생 ${year}년 운세`,
          url: `${SITE_URL}${bornYearPath(year, y)}`,
        })),
      },
      faqLd(faq),
    ],
  };

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-5 px-5 pb-12 pt-8">
      <JsonLd data={jsonLd} />
      <Breadcrumb items={[{ name: `${year} 띠별 운세`, path: fortuneIndexPath(year) }, { name: "출생연도별" }]} />

      <header className="text-center">
        <p className="text-5xl leading-none" aria-hidden>
          🎂
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          {year} 출생연도별 운세
          <span className="mt-1 block text-base font-bold text-foreground/50">{ganji} · 48년생 ~ 20년생</span>
        </h1>
        <p className="mt-3 text-left text-sm leading-relaxed text-foreground/70">
          같은 띠라도 태어난 해마다 천간과 납음오행이 다르고, 무엇보다 나이가 달라서 한 해의 고민이 달라.
          출생연도를 누르면 {year}년 만 나이, 띠·간지, 점수와 좋은 달, 그 나이에 맞는 풀이를 볼 수 있어.
        </p>
      </header>

      <Card>
        <SectionTitle>{year}년 운이 좋은 출생연도</SectionTitle>
        <ol className="flex flex-col gap-1.5">
          {top.map((f, i) => (
            <li key={f.birthYear}>
              <Link href={bornYearPath(year, f.birthYear)} className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-background">
                <span className="w-5 shrink-0 text-right text-xs font-bold text-foreground/40">{i + 1}</span>
                <span className="w-20 shrink-0 text-sm font-bold">{f.birthYear}년생</span>
                <span className="flex-1 truncate text-xs text-foreground/60">
                  {ttiInfo(f.tti).emoji} {f.colorTti} · 만 {f.age}세
                </span>
                <span className="shrink-0 text-sm font-extrabold text-primary">
                  {ttiScoreEmoji(f.score)} {f.score}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Card>

      <ArticleAd />

      {decades.map((d) => (
        <Card key={d}>
          <SectionTitle>{String(d % 100).padStart(2, "0")}년대생</SectionTitle>
          <ul className="grid grid-cols-2 gap-2">
            {all
              .filter((f) => Math.floor(f.birthYear / 10) * 10 === d)
              .map((f) => (
                <li key={f.birthYear}>
                  <Link
                    href={bornYearPath(year, f.birthYear)}
                    className="flex min-h-12 items-center gap-2 rounded-xl border-2 border-foreground/10 bg-background px-2.5 py-1.5 transition hover:border-primary/50"
                  >
                    <span aria-hidden className="text-lg">
                      {ttiInfo(f.tti).emoji}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-sm font-bold">{shortYear(f.birthYear)}</span>
                      <span className="truncate text-[11px] text-foreground/50">
                        {ttiName(f.tti)} · 만 {f.age}세
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-extrabold text-primary">{f.score}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </Card>
      ))}

      <GoldboxCta
        campaign="family_fortune-born-index-cta"
        content={String(year)}
        vertical="fortune"
        title="새해 선물·설 선물, 오늘 특가인지 보고 사자 🎁"
        description="골드박스 오늘의 특가와 역대 최저가 한눈에"
      />

      <Card>
        <SectionTitle>자주 묻는 질문</SectionTitle>
        <FaqList faq={faq} />
      </Card>

      <Link
        href={fortuneIndexPath(year)}
        className="block rounded-2xl border-2 border-primary py-3.5 text-center text-sm font-bold text-primary"
      >
        {year} 띠별 운세 순위 보기 →
      </Link>

      <FortuneDisclaimer />
    </main>
  );
}
