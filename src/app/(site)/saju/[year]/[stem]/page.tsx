import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  ArticleAd,
  BigScore,
  Breadcrumb,
  Card,
  FaqList,
  JsonLd,
  ScoreBar,
  SectionTitle,
  breadcrumbLd,
  faqLd,
} from "@/components/seo";
import { GoldboxCta } from "@/components/gift";
import { TtiGiftCard } from "@/components/tti";
import { ttiName } from "@/lib/tti";
import { FamilyCard } from "@/components/family";
import { SITE_URL } from "@/lib/site";
import { lastmodFor } from "@/lib/lastmod";
import {
  BRANCHES_HANJA,
  BRANCH_ELEMENT,
  ELEMENT_CLASS,
  ELEMENT_HANJA,
  SAJU_PATH,
  STEMS_HANJA,
  STEM_ELEMENT,
  STEM_IMAGE,
  STEM_SLUGS,
  TEN_GOD_DESC,
  branchTti,
  isStemSlug,
  monthPillarOf,
  pillarHanja,
  pillarName,
  sajuScoreEmoji,
  sajuScoreLabel,
  sajuStemPath,
  stemName,
  stemOfSlug,
  stemYinYang,
  yearPillar,
} from "@/lib/saju";
import {
  SAJU_FIELD_EMOJI,
  SAJU_PUBLISHED,
  SAJU_YEARS,
  getSajuStem,
  getSajuStems,
  isSajuYear,
} from "@/lib/saju-content";

// 대문자 slug 는 정규 경로로 리다이렉트해야 해서 true. 없는 해·일간은 404
export const dynamicParams = true;

export function generateStaticParams() {
  return SAJU_YEARS.flatMap((y) => getSajuStems(y).map((s) => ({ year: String(y), stem: STEM_SLUGS[s] })));
}

type Params = { year: string; stem: string };

function parse(p: Params): { year: number; stem: number } | null {
  const year = Number(p.year);
  const slug = p.stem.toLowerCase();
  return isSajuYear(year) && isStemSlug(slug) ? { year, stem: stemOfSlug(slug) } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const parsed = parse(await params);
  const f = parsed ? getSajuStem(parsed.year, parsed.stem) : null;
  if (!parsed || !f) return {};
  const { year, stem } = parsed;
  const name = stemName(stem);
  const yp = yearPillar(year);
  const title = `${year} ${name} 일간 운세 - ${pillarName(yp)}년 ${f.god}운, 신년 사주 ${f.score}점`;
  const description = `${year}년 ${name}(${STEMS_HANJA[stem]}${ELEMENT_HANJA[STEM_ELEMENT[stem]]}) 일간은 ${f.god}운이 드는 해, ${f.score}점. ${f.headline} 연애·재물·일·건강 분야별 운과 절기 월별 흐름, ${name} 일간 성격 특징까지 정리했어.`;
  const path = sajuStemPath(year, stem);
  return {
    title,
    description,
    keywords: [
      `${year} ${name} 일간`,
      `${name} 일간 ${year}`,
      `${name} 일간 운세`,
      `${name} ${year}년 운세`,
      `${name} 일간 특징`,
      `${name} 일간 성격`,
      `${year} ${f.god}운`,
      `${pillarName(yp)}년 ${name}`,
      `${year} 신년 사주`,
    ],
    alternates: { canonical: path },
    openGraph: { title: `${title} | 몇점이야?`, description, url: `${SITE_URL}${path}`, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SajuStemPage({ params }: { params: Promise<Params> }) {
  const raw = await params;
  const parsed = parse(raw);
  if (!parsed) notFound();
  const { year, stem } = parsed;
  if (raw.stem !== STEM_SLUGS[stem]) permanentRedirect(sajuStemPath(year, stem));

  const f = getSajuStem(year, stem);
  if (!f) notFound();

  const name = stemName(stem);
  const el = STEM_ELEMENT[stem];
  const yp = yearPillar(year);
  const path = sajuStemPath(year, stem);
  const best = [...f.monthScores].sort((a, b) => b.score - a.score || a.month - b.month).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: `${year} ${name} 일간 운세`,
        alternativeHeadline: `${pillarName(yp)}년 ${name} 일간 신년 사주`,
        description: f.headline,
        url: `${SITE_URL}${path}`,
        inLanguage: "ko-KR",
        author: { "@type": "Organization", name: "몇점이야?", url: SITE_URL },
        publisher: { "@type": "Organization", name: "몇점이야?", url: SITE_URL },
        mainEntityOfPage: `${SITE_URL}${path}`,
        datePublished: SAJU_PUBLISHED[year as keyof typeof SAJU_PUBLISHED].toISOString(),
        dateModified: lastmodFor(path).toISOString(),
        about: { "@type": "Thing", name: `${name} 일간` },
      },
      breadcrumbLd([
        { name: "무료 사주", path: SAJU_PATH },
        { name: `${year} ${name} 일간 운세`, path },
      ]),
      faqLd(f.faq),
    ],
  };

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-5 px-5 pb-12 pt-8">
      <JsonLd data={jsonLd} />
      <Breadcrumb items={[{ name: "무료 사주", path: SAJU_PATH }, { name: `${name} 일간 ${year}` }]} />

      <header className="text-center">
        <p
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-4xl font-extrabold ${ELEMENT_CLASS[el]}`}
          aria-hidden
        >
          {STEMS_HANJA[stem]}
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
          {year}년 {name} 일간 운세
          <span className="mt-1 block text-base font-bold text-foreground/50">
            {pillarName(yp)}년({pillarHanja(yp)}) · {f.god}운의 해
          </span>
        </h1>
        <p className="mt-2 text-base font-bold text-primary">{f.headline}</p>
      </header>

      <Card className="flex flex-col items-center gap-4">
        <BigScore score={f.score} emoji={sajuScoreEmoji(f.score)} caption={sajuScoreLabel(f.score)} />
        <p className="text-sm leading-relaxed text-foreground/80">{f.summary}</p>
      </Card>

      <Card>
        <SectionTitle>{year}년 {name}에게 오는 기운</SectionTitle>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
          <dt className="font-bold text-foreground/60">그 해</dt>
          <dd>
            {pillarName(yp)}년 — 하늘 {STEMS_HANJA[yp.stem]}({stemYinYang(yp.stem)}의 {STEM_ELEMENT[yp.stem]}) · 땅{" "}
            {BRANCHES_HANJA[yp.branch]}({BRANCH_ELEMENT[yp.branch]})
          </dd>
          <dt className="font-bold text-foreground/60">십성</dt>
          <dd>
            <b className="text-primary">{f.god}</b> · {TEN_GOD_DESC[f.god]}
          </dd>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-foreground/50">
          일간 하나로 본 일반 흐름이야. 같은 {name} 일간이라도 나머지 일곱 글자에 따라 강약이 달라서,{" "}
          <Link href={SAJU_PATH} className="font-bold text-primary underline">
            생년월일시로 내 사주
          </Link>
          를 넣으면 내 점수가 따로 나와.
        </p>
      </Card>

      <Card>
        <SectionTitle>분야별 운세</SectionTitle>
        <div className="flex flex-col gap-3">
          {f.fields.map((x) => (
            <ScoreBar key={x.field} label={x.field} score={x.score} emoji={SAJU_FIELD_EMOJI[x.field]} />
          ))}
        </div>
      </Card>

      <ArticleAd />

      {f.fields.map((x) => (
        <Card key={x.field}>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight">
              {SAJU_FIELD_EMOJI[x.field]} {x.field}운
            </h2>
            <span className="text-sm font-extrabold text-primary">
              {sajuScoreEmoji(x.score)} {x.score}점
            </span>
          </div>
          <p className="text-sm leading-relaxed text-foreground/80">{x.text}</p>
          <p className="mt-3 rounded-2xl bg-primary/5 px-3 py-2 text-sm leading-relaxed">
            <span className="font-bold text-primary">TIP </span>
            {x.tip}
          </p>
        </Card>
      ))}

      <TtiGiftCard
        ttis={[branchTti(yearPillar(year).branch)]}
        entry="fortune"
        lead={`${year}년은 ${ttiName(branchTti(yearPillar(year).branch))}의 해. 새해 선물로 상징 아이템은 의미까지 챙길 수 있어`}
      />

      <GoldboxCta
        campaign="family_saju-stem-cta"
        content={`${year}-${STEM_SLUGS[stem]}`}
        vertical="saju"
        title="새해 선물·설 선물, 오늘 특가인지 보고 사자 🎁"
        description="골드박스 오늘의 특가와 역대 최저가 한눈에"
      />

      <Card>
        <SectionTitle>
          {year}년 {name} 월별 운세
        </SectionTitle>
        <p className="-mt-1 mb-3 text-xs leading-relaxed text-foreground/50">
          사주의 달은 절기로 바뀌어. 1월은 입춘(양력 2월 4일 무렵)부터 한 달, 12월은 다음 해 1월 무렵이야.
          좋은 달은 {best.map((b) => `${b.month}월`).join("·")}.
        </p>
        <ol className="flex flex-col gap-3">
          {f.monthScores.map((m) => {
            const text = f.months.find((x) => x.month === m.month)?.text;
            const mp = monthPillarOf(year, m.month);
            return (
              <li key={m.month} className="flex gap-3">
                <span className="flex w-16 shrink-0 flex-col items-center rounded-xl bg-background py-1.5">
                  <span className="text-sm font-extrabold">{m.month}월</span>
                  <span className="text-[11px] font-bold text-primary">
                    {sajuScoreEmoji(m.score)} {m.score}
                  </span>
                </span>
                <span className="flex flex-col">
                  <span className="text-[11px] text-foreground/40">
                    {pillarName(mp)}월 · {m.god}
                  </span>
                  <span className="text-sm leading-relaxed text-foreground/80">{text}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </Card>

      <Card>
        <SectionTitle>{name} 일간은 어떤 사람?</SectionTitle>
        <p className="mb-2 text-xs font-bold text-foreground/50">
          {stemYinYang(stem)}의 {el}({ELEMENT_HANJA[el]}) · {STEM_IMAGE[stem]}
        </p>
        <p className="text-sm leading-relaxed text-foreground/80">{f.nature}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {f.keywords.map((k) => (
            <li key={k} className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${ELEMENT_CLASS[el]}`}>
              #{k}
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <SectionTitle>{year}년 {name} 행운 포인트</SectionTitle>
        <p className="text-sm leading-relaxed text-foreground/80">{f.lucky}</p>
      </Card>

      <Card>
        <SectionTitle>{name}에게 한마디</SectionTitle>
        <p className="text-sm leading-relaxed text-foreground/80">{f.advice}</p>
      </Card>

      <Card>
        <SectionTitle>자주 묻는 질문</SectionTitle>
        <FaqList faq={f.faq} />
      </Card>

      <Link
        href={SAJU_PATH}
        className="block rounded-2xl bg-primary py-4 text-center text-base font-bold text-white shadow-md transition active:scale-[0.98]"
      >
        🧧 생년월일시로 내 사주 점수 보기 →
      </Link>

      <Card>
        <SectionTitle>다른 일간 {year}년 운세</SectionTitle>
        <ul className="grid grid-cols-5 gap-2">
          {STEM_SLUGS.map((_, i) => (
            <li key={i}>
              <Link
                href={sajuStemPath(year, i)}
                className={`flex flex-col items-center rounded-xl border-2 py-1.5 text-xs font-bold transition ${
                  i === stem ? "border-primary bg-primary/10 text-primary" : "border-foreground/10 bg-background hover:border-primary/50"
                }`}
              >
                <span className="text-base">{STEMS_HANJA[i]}</span>
                <span>{stemName(i)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <FamilyCard seed={`${year}-${stem}`} campaign="saju" />

      <p className="text-center text-[11px] leading-relaxed text-foreground/40">
        일간별 신년운세는 그 해 천간과 내 일간의 십성 관계, 지지의 오행으로 계산한 참고용 콘텐츠야.
        한 해는 결국 내가 만들어가는 거야.
      </p>
    </main>
  );
}
