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
import { FamilyCard } from "@/components/family";
import { ZodiacGiftCard } from "@/components/zodiac";
import { SITE_URL } from "@/lib/site";
import { lastmodFor } from "@/lib/lastmod";
import { todayZodiacPath } from "@/lib/daily";
import { fortuneIndexPath } from "@/lib/fortune";
import { SAJU_PATH, sajuScoreEmoji, sajuScoreLabel } from "@/lib/saju";
import {
  ZODIAC_IDS,
  isZodiac,
  zodiacDates,
  zodiacInfo,
  zodiacName,
  zodiacTypePath,
  type Zodiac,
} from "@/lib/zodiac";
import {
  HOUSE_THEME,
  ZODIAC_FORTUNE_YEARS,
  isZodiacFortuneYear,
  zodiacFortuneIndexPath,
  zodiacFortunePath,
} from "@/lib/zodiac-fortune";
import {
  ZODIAC_FIELD_EMOJI,
  ZODIAC_FORTUNE_PUBLISHED,
  getZodiacFortune,
  getZodiacFortuneSigns,
} from "@/lib/zodiac-fortune-content";

// 대문자 slug 는 정규 경로로 리다이렉트해야 해서 true. 없는 해·별자리는 404
export const dynamicParams = true;

export function generateStaticParams() {
  return ZODIAC_FORTUNE_YEARS.flatMap((y) => getZodiacFortuneSigns(y).map((sign) => ({ year: String(y), sign })));
}

type Params = { year: string; sign: string };

function parse(p: Params): { year: number; z: Zodiac } | null {
  const year = Number(p.year);
  const z = p.sign.toLowerCase();
  return isZodiacFortuneYear(year) && isZodiac(z) ? { year, z } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const parsed = parse(await params);
  const f = parsed ? getZodiacFortune(parsed.year, parsed.z) : null;
  if (!parsed || !f) return {};
  const { year, z } = parsed;
  const name = zodiacName(z);
  const alias = zodiacInfo(z).alias;
  const title = `${year} ${name} 운세 - 별자리 신년운세 ${f.score}점, 연애운·재물운·상하반기`;
  const description = `${year}년 ${name}${alias ? `(${alias})` : ""} 신년운세는 ${f.score}점, ${sajuScoreLabel(f.score)}. ${f.headline} 목성·토성이 지나는 자리로 본 연애·재물·일·인간관계와 상반기·하반기 흐름을 정리했어.`;
  const path = zodiacFortunePath(year, z);
  return {
    title,
    description,
    keywords: [
      `${year} ${name} 운세`,
      `${year}년 ${name} 운세`,
      `${name} ${year} 운세`,
      `${year} ${name} 신년운세`,
      `${year} ${name} 연애운`,
      `${year} ${name} 재물운`,
      ...(alias ? [`${year} ${alias} 운세`] : []),
    ],
    alternates: { canonical: path },
    openGraph: { title: `${title} | 몇점이야?`, description, url: `${SITE_URL}${path}`, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ZodiacFortunePage({ params }: { params: Promise<Params> }) {
  const raw = await params;
  const parsed = parse(raw);
  if (!parsed) notFound();
  const { year, z } = parsed;
  if (raw.sign !== z) permanentRedirect(zodiacFortunePath(year, z));

  const f = getZodiacFortune(year, z);
  if (!f) notFound();

  const info = zodiacInfo(z);
  const name = zodiacName(z);
  const path = zodiacFortunePath(year, z);
  const indexPath = zodiacFortuneIndexPath(year);
  const [h1, h2] = f.jupiterHouses;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: `${year} ${name} 운세`,
        alternativeHeadline: `${year}년 ${name} 별자리 신년운세`,
        description: f.headline,
        url: `${SITE_URL}${path}`,
        inLanguage: "ko-KR",
        author: { "@type": "Organization", name: "몇점이야?", url: SITE_URL },
        publisher: { "@type": "Organization", name: "몇점이야?", url: SITE_URL },
        mainEntityOfPage: `${SITE_URL}${path}`,
        datePublished: ZODIAC_FORTUNE_PUBLISHED[year].toISOString(),
        dateModified: lastmodFor(path).toISOString(),
        about: { "@type": "Thing", name },
      },
      breadcrumbLd([
        { name: `${year} 별자리 운세`, path: indexPath },
        { name: `${year} ${name} 운세`, path },
      ]),
      faqLd(f.faq),
    ],
  };

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-5 px-5 pb-12 pt-8">
      <JsonLd data={jsonLd} />
      <Breadcrumb items={[{ name: `${year} 별자리 운세`, path: indexPath }, { name: `${name} 운세` }]} />

      <header className="text-center">
        <p className="text-5xl leading-none" aria-hidden>
          {info.symbol}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          {year}년 {name} 운세
          <span className="mt-1 block text-base font-bold text-foreground/50">
            {zodiacDates(z)}
            {info.alias ? ` · ${info.alias}` : ""}
          </span>
        </h1>
        <p className="mt-2 text-base font-bold text-primary">{f.headline}</p>
      </header>

      <Card className="flex flex-col items-center gap-4">
        <BigScore score={f.score} emoji={sajuScoreEmoji(f.score)} caption={sajuScoreLabel(f.score)} />
        <p className="text-sm leading-relaxed text-foreground/80">{f.summary}</p>
      </Card>

      <Card>
        <SectionTitle>왜 {f.score}점일까?</SectionTitle>
        <ul className="flex flex-col gap-3">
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
          기본 70점에서 목성이 좋은 각도(같은 별자리·트라인·섹스타일)면 오르고, 토성이 같은 별자리·스퀘어·
          오포지션이면 깎여. 하우스는 {name}를 1하우스로 둔 홀 사인 방식이야.{" "}
          <Link href={`${indexPath}`} className="underline">
            전체 순위 보기
          </Link>
        </p>
      </Card>

      <Card>
        <SectionTitle>분야별 운세</SectionTitle>
        <div className="flex flex-col gap-3">
          {f.fields.map((x) => (
            <ScoreBar key={x.field} label={x.field} score={f.fieldScores[x.field]} emoji={ZODIAC_FIELD_EMOJI[x.field]} />
          ))}
        </div>
      </Card>

      <ArticleAd />

      <Card>
        <SectionTitle>
          상반기 ({h1.from}~{h1.to})
        </SectionTitle>
        <p className="-mt-1 mb-2 text-xs text-foreground/50">
          목성 {zodiacName(h1.sign)} · {h1.house}하우스({HOUSE_THEME[h1.house]})
        </p>
        <p className="text-sm leading-relaxed text-foreground/80">{f.firstHalf}</p>
      </Card>
      {h2 && (
        <Card>
          <SectionTitle>
            하반기 ({h2.from}~{h2.to})
          </SectionTitle>
          <p className="-mt-1 mb-2 text-xs text-foreground/50">
            목성 {zodiacName(h2.sign)} · {h2.house}하우스({HOUSE_THEME[h2.house]})
          </p>
          <p className="text-sm leading-relaxed text-foreground/80">{f.secondHalf}</p>
        </Card>
      )}

      {f.fields.map((x) => (
        <Card key={x.field}>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight">
              {ZODIAC_FIELD_EMOJI[x.field]} {x.field}운
            </h2>
            <span className="text-sm font-extrabold text-primary">
              {sajuScoreEmoji(f.fieldScores[x.field])} {f.fieldScores[x.field]}점
            </span>
          </div>
          <p className="text-sm leading-relaxed text-foreground/80">{x.text}</p>
          <p className="mt-3 rounded-2xl bg-primary/5 px-3 py-2 text-sm leading-relaxed">
            <span className="font-bold text-primary">TIP </span>
            {x.tip}
          </p>
        </Card>
      ))}

      <ZodiacGiftCard signs={[z]} lead={`새해 선물로 ${name} 상징 아이템은 의미까지 챙길 수 있어`} />

      <GoldboxCta
        campaign="family_zodiac-fortune-cta"
        content={`${year}-${z}`}
        vertical="zodiac"
        title="새해 선물·설 선물, 오늘 특가인지 보고 사자 🎁"
        description="골드박스 오늘의 특가와 역대 최저가 한눈에"
      />

      <Card>
        <SectionTitle>{year}년 {name} 행운 포인트</SectionTitle>
        <p className="text-sm leading-relaxed text-foreground/80">{f.lucky}</p>
        <p className="mt-3 rounded-2xl bg-background px-3 py-2 text-xs leading-relaxed text-foreground/60">
          토성 {f.saturnHouse}하우스({HOUSE_THEME[f.saturnHouse]}) · {f.saturnAspect} — 1년 내내 숙제가 오는 자리야.
        </p>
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
        href={todayZodiacPath(z)}
        className="block rounded-2xl border-2 border-primary py-3.5 text-center text-sm font-bold text-primary transition active:scale-[0.98]"
      >
        ☀️ {name} 오늘의 운세 보기 →
      </Link>
      <Link
        href={zodiacTypePath(z)}
        className="block rounded-2xl border-2 border-primary py-3.5 text-center text-sm font-bold text-primary transition active:scale-[0.98]"
      >
        {info.symbol} {name}와 잘 맞는 별자리는? 궁합 순위 보기 →
      </Link>
      <Link
        href={SAJU_PATH}
        className="block rounded-2xl border-2 border-primary py-3.5 text-center text-sm font-bold text-primary transition active:scale-[0.98]"
      >
        🧧 생년월일시로 {year} 신년 사주도 보기 →
      </Link>

      <Card>
        <SectionTitle>다른 별자리 {year}년 운세</SectionTitle>
        <ul className="grid grid-cols-4 gap-2">
          {ZODIAC_IDS.map((x) => (
            <li key={x}>
              <Link
                href={zodiacFortunePath(year, x)}
                className={`flex flex-col items-center rounded-xl border-2 py-1.5 text-xs font-bold transition ${
                  x === z ? "border-primary bg-primary/10 text-primary" : "border-foreground/10 bg-background hover:border-primary/50"
                }`}
              >
                <span aria-hidden>{zodiacInfo(x).symbol}</span>
                <span>{zodiacName(x)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-right">
          <Link href={fortuneIndexPath(year)} className="text-xs font-bold text-primary underline underline-offset-2">
            {year} 띠별 운세도 보기 →
          </Link>
        </p>
      </Card>

      <FamilyCard seed={`${year}-${z}`} campaign="zodiac-fortune" />

      <p className="text-center text-[11px] leading-relaxed text-foreground/40">
        별자리 신년운세는 서양 점성술(회귀 황도)의 목성·토성 트랜짓으로 계산한 참고용 콘텐츠야. 한 해는 결국
        내가 만들어가는 거야.
      </p>
    </main>
  );
}
