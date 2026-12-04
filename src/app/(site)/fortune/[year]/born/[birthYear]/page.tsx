import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArticleAd,
  BigScore,
  Breadcrumb,
  Card,
  FaqList,
  JsonLd,
  SectionTitle,
  breadcrumbLd,
  faqLd,
} from "@/components/seo";
import { GoldboxCta } from "@/components/gift";
import { FamilyCard } from "@/components/family";
import { TtiGiftCard } from "@/components/tti";
import { FortuneDisclaimer } from "@/components/fortune";
import { SITE_URL, type Faq } from "@/lib/site";
import { lastmodFor } from "@/lib/lastmod";
import { shortYear, ttiInfo, ttiName, ttiScoreEmoji } from "@/lib/tti";
import {
  FORTUNE_YEARS,
  MONTHS,
  fortuneIndexPath,
  fortuneLabel,
  fortunePath,
  isFortuneYear,
  monthScore,
  samjae,
  yearLabel,
} from "@/lib/fortune";
import { bornIndexPath, bornYearPath, isBornYear } from "@/lib/born-year";
import { BORN_PUBLISHED, getBorn, getBornYears } from "@/lib/born-content";
import { SAJU_PATH } from "@/lib/saju";

// 본문이 있는 연도만 만든다. 없는 연도는 404
export const dynamicParams = false;

export function generateStaticParams() {
  return FORTUNE_YEARS.flatMap((y) => getBornYears(y).map((b) => ({ year: String(y), birthYear: String(b) })));
}

type Params = { year: string; birthYear: string };

function parse(p: Params): { year: number; birthYear: number } | null {
  const year = Number(p.year);
  const birthYear = Number(p.birthYear);
  return isFortuneYear(year) && isBornYear(birthYear) ? { year, birthYear } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const parsed = parse(await params);
  const f = parsed ? getBorn(parsed.year, parsed.birthYear) : null;
  if (!parsed || !f) return {};
  const { year, birthYear } = parsed;
  const short = shortYear(birthYear);
  const name = ttiName(f.tti);
  const title = `${birthYear}년생 ${year}년 운세 - ${short} ${f.colorTti}, 만 ${f.age}세 신년운세 ${f.score}점`;
  const description = `${birthYear}년생(${f.ganji} ${f.colorTti}) ${year}년 운세는 ${f.score}점, ${fortuneLabel(f.score)}. ${f.headline} ${year}년 만 ${f.age}세, ${name} 공통 흐름에 출생연도 납음(${f.nayin.name})과 천간까지 더해 본 한 해 흐름과 좋은 달.`;
  const path = bornYearPath(year, birthYear);
  return {
    title,
    description,
    keywords: [
      `${birthYear}년생 ${year}년 운세`,
      `${short} ${year} 운세`,
      `${short} ${year}년 운세`,
      `${short} ${name} ${year}`,
      `${birthYear}년생 ${year} 신년운세`,
      `${f.colorTtiHanja} ${year}`,
      `${birthYear}년생 나이`,
    ],
    alternates: { canonical: path },
    openGraph: { title: `${title} | 몇점이야?`, description, url: `${SITE_URL}${path}`, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BornYearPage({ params }: { params: Promise<Params> }) {
  const parsed = parse(await params);
  if (!parsed) notFound();
  const { year, birthYear } = parsed;
  const f = getBorn(year, birthYear);
  if (!f) notFound();

  const short = shortYear(birthYear);
  const name = ttiName(f.tti);
  const info = ttiInfo(f.tti);
  const sj = samjae(year, f.tti);
  const { ganji: yearGanji, tti: yearTti } = yearLabel(year);
  const path = bornYearPath(year, birthYear);
  const indexPath = bornIndexPath(year);
  const months = MONTHS.map((m) => ({ m, s: monthScore(f.tti, m) }));
  const best = [...months].sort((a, b) => b.s - a.s || a.m - b.m).slice(0, 3).map((x) => x.m).sort((a, b) => a - b);
  const sameTti = getBornYears(year).filter((y) => y !== birthYear && (y - birthYear) % 12 === 0);
  const prev = getBorn(year, birthYear - 1);
  const next = getBorn(year, birthYear + 1);

  // 답변 엔진이 바로 인용하는 사실형 질문은 계산값으로 만든다 (본문 FAQ 앞에 둔다)
  const faq: Faq[] = [
    {
      q: `${birthYear}년생은 ${year}년에 몇 살이야?`,
      a: `${birthYear}년생은 ${year}년에 생일이 지나면 만 ${f.age}세, 생일 전이면 만 ${f.age - 1}세야. ${birthYear}년은 ${f.ganji}, ${f.colorTti}(${f.colorTtiHanja})의 해야.`,
    },
    ...f.faq,
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: `${birthYear}년생 ${year}년 운세`,
        alternativeHeadline: `${short} ${f.colorTti} ${year} 신년운세`,
        description: f.headline,
        url: `${SITE_URL}${path}`,
        inLanguage: "ko-KR",
        author: { "@type": "Organization", name: "몇점이야?", url: SITE_URL },
        publisher: { "@type": "Organization", name: "몇점이야?", url: SITE_URL },
        mainEntityOfPage: `${SITE_URL}${path}`,
        datePublished: BORN_PUBLISHED[year].toISOString(),
        dateModified: lastmodFor(path).toISOString(),
        about: { "@type": "Thing", name: `${birthYear}년생 ${name}` },
      },
      breadcrumbLd([
        { name: `${year} 띠별 운세`, path: fortuneIndexPath(year) },
        { name: "출생연도별 운세", path: indexPath },
        { name: `${birthYear}년생 ${year}년 운세`, path },
      ]),
      faqLd(faq),
    ],
  };

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-5 px-5 pb-12 pt-8">
      <JsonLd data={jsonLd} />
      <Breadcrumb
        items={[
          { name: `${year} 띠별 운세`, path: fortuneIndexPath(year) },
          { name: "출생연도별", path: indexPath },
          { name: `${birthYear}년생` },
        ]}
      />

      <header className="text-center">
        <p className="text-5xl leading-none" aria-hidden>
          {info.emoji}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          {birthYear}년생 {year}년 운세
          <span className="mt-1 block text-base font-bold text-foreground/50">
            {f.ganji} {f.colorTti} · {year}년 만 {f.age}세
          </span>
        </h1>
        <p className="mt-2 text-base font-bold text-primary">{f.headline}</p>
      </header>

      {/* 한눈에 보기 — 검색·답변 엔진이 바로 가져가는 사실 */}
      <Card>
        <SectionTitle>한눈에 보기</SectionTitle>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="font-bold text-foreground/55">띠·간지</dt>
          <dd>
            {name} · {f.ganji} ({f.colorTtiHanja})
          </dd>
          <dt className="font-bold text-foreground/55">{year}년 나이</dt>
          <dd>
            만 {f.age}세 <span className="text-foreground/50">(생일 전 만 {f.age - 1}세)</span>
          </dd>
          <dt className="font-bold text-foreground/55">납음오행</dt>
          <dd>
            {f.nayin.name}({f.nayin.hanja}) · {f.nayin.element}
          </dd>
          <dt className="font-bold text-foreground/55">삼재</dt>
          <dd>{sj ? `${year}년 ${sj}` : `${year}년 삼재 아님`}</dd>
          <dt className="font-bold text-foreground/55">좋은 달</dt>
          <dd>{best.map((m) => `${m}월`).join(" · ")} (절기 기준)</dd>
        </dl>
      </Card>

      <Card className="flex flex-col items-center gap-4">
        <BigScore score={f.score} emoji={ttiScoreEmoji(f.score)} caption={fortuneLabel(f.score)} />
        <p className="text-sm leading-relaxed text-foreground/80">{f.summary}</p>
      </Card>

      <Card>
        <SectionTitle>왜 {f.score}점일까?</SectionTitle>
        <ul className="flex flex-col gap-3">
          <li className="flex gap-3">
            <span className="mt-0.5 w-10 shrink-0 rounded-lg bg-primary/10 py-0.5 text-center text-xs font-extrabold text-primary">
              {f.ttiScore}
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-bold">
                {name} {year}년 공통 총운
              </span>
              <span className="text-sm leading-relaxed text-foreground/70">
                {yearGanji}({ttiName(yearTti)}의 해)와 {name}의 관계로 본 기본 점수야.{" "}
                <Link href={fortunePath(year, f.tti)} className="font-bold text-primary underline">
                  {name} 운세 전체 보기
                </Link>
              </span>
            </span>
          </li>
          {f.factors.map((x) => (
            <li key={x.name} className="flex gap-3">
              <span
                className={`mt-0.5 w-10 shrink-0 rounded-lg py-0.5 text-center text-xs font-extrabold ${
                  x.delta > 0 ? "bg-primary/10 text-primary" : x.delta < 0 ? "bg-foreground/5 text-foreground/50" : "bg-foreground/5 text-foreground/40"
                }`}
              >
                {x.delta > 0 ? `+${x.delta}` : x.delta < 0 ? x.delta : "±0"}
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-bold">{x.name}</span>
                <span className="text-sm leading-relaxed text-foreground/70">{x.desc}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-foreground/40">
          같은 {name}라도 태어난 해의 천간과 납음이 달라서 {short}만의 보정을 더했어 (−5 ~ +6).
        </p>
      </Card>

      <ArticleAd />

      {f.focus.map((x) => (
        <Card key={x.title}>
          <SectionTitle>{x.title}</SectionTitle>
          <p className="text-sm leading-relaxed text-foreground/80">{x.text}</p>
        </Card>
      ))}

      <TtiGiftCard ttis={[f.tti]} entry="fortune" lead={`${short} ${name}에게 새해 선물로 ${name} 상징 아이템은 의미까지 챙길 수 있어`} />

      <GoldboxCta
        campaign="family_fortune-born-cta"
        content={`${year}-${birthYear}`}
        vertical="fortune"
        title="새해 선물·설 선물, 오늘 특가인지 보고 사자 🎁"
        description="골드박스 오늘의 특가와 역대 최저가 한눈에"
      />

      <Card>
        <SectionTitle>
          {short} {year}년 월별 흐름
        </SectionTitle>
        <ol className="grid grid-cols-6 gap-1 text-center">
          {months.map((x) => (
            <li key={x.m} className={`rounded-lg py-1 ${best.includes(x.m) ? "bg-primary/15" : "bg-background"}`}>
              <span className="block text-[10px] font-bold text-foreground/50">{x.m}월</span>
              <span className="block text-xs font-extrabold text-primary">{x.s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-xs leading-relaxed text-foreground/50">
          절기 기준 월이야(1월 = 입춘 무렵부터). 달마다 풀이는{" "}
          <Link href={fortunePath(year, f.tti)} className="font-bold text-primary underline">
            {year} {name} 월별 운세
          </Link>
          에 있어.
        </p>
      </Card>

      <Card>
        <SectionTitle>{short}에게 한마디</SectionTitle>
        <p className="text-sm leading-relaxed text-foreground/80">{f.advice}</p>
      </Card>

      <Card>
        <SectionTitle>자주 묻는 질문</SectionTitle>
        <FaqList faq={faq} />
        <p className="mt-4 rounded-2xl bg-background px-3 py-2 text-xs leading-relaxed text-foreground/60">
          1~2월생이라면: 입춘(사주)·설날(민속) 전에 태어났다면 {birthYear - 1}년생 띠로 봐.
          {prev && (
            <>
              {" "}
              <Link href={bornYearPath(year, birthYear - 1)} className="font-bold text-primary underline">
                {birthYear - 1}년생 {year}년 운세 보기
              </Link>
            </>
          )}
        </p>
      </Card>

      <Card>
        <SectionTitle>
          같은 {name} {year}년 운세
        </SectionTitle>
        <ul className="grid grid-cols-3 gap-2">
          {sameTti.map((y) => (
            <li key={y}>
              <Link
                href={bornYearPath(year, y)}
                className="flex flex-col items-center rounded-xl border-2 border-foreground/10 bg-background py-1.5 text-sm font-bold transition hover:border-primary/50"
              >
                {y}년생
                <span className="text-[11px] font-semibold text-foreground/50">만 {year - y}세</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between text-xs font-bold text-primary">
          {prev ? <Link href={bornYearPath(year, birthYear - 1)}>← {birthYear - 1}년생</Link> : <span />}
          <Link href={indexPath} className="underline underline-offset-2">
            출생연도 전체
          </Link>
          {next ? <Link href={bornYearPath(year, birthYear + 1)}>{birthYear + 1}년생 →</Link> : <span />}
        </div>
      </Card>

      <Link
        href={SAJU_PATH}
        className="block rounded-2xl bg-primary py-4 text-center text-base font-bold text-white shadow-md transition active:scale-[0.98]"
      >
        🧧 생년월일시로 {year} 신년 사주 보기 →
      </Link>

      <FamilyCard seed={`${year}-${birthYear}`} campaign="fortune-born" />

      <FortuneDisclaimer />
    </main>
  );
}
