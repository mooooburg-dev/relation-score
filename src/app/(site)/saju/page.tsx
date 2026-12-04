import type { Metadata } from "next";
import Link from "next/link";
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
import { TtiGiftCard } from "@/components/tti";
import SajuApp from "@/components/saju-app";
import { SITE_URL, type Faq } from "@/lib/site";
import { YEAR_MAX, ttiName } from "@/lib/tti";
import {
  BRANCHES_HANJA,
  BRANCH_ELEMENT,
  ELEMENT_CLASS,
  SAJU_PATH,
  SAJU_YEAR,
  STEMS_HANJA,
  branchTti,
  STEM_ELEMENT,
  jeolTimes,
  kstTimeLabel,
  pillarHanja,
  pillarName,
  sajuScoreEmoji,
  sajuStemPath,
  stemName,
  stemYinYang,
  yearPillar,
} from "@/lib/saju";
import { getSajuStem, sajuStemRanking } from "@/lib/saju-content";
import { fortuneIndexPath, yearLabel } from "@/lib/fortune";
import { zodiacFortuneIndexPath } from "@/lib/zodiac-fortune";

const Y = SAJU_YEAR;
const P = yearPillar(Y);
/** "붉은 양" */
const COLOR = yearLabel(Y).color;
/** "음의 화(丁), 땅 기운은 토(未)" */
const ELEMENTS_TEXT = `${stemYinYang(P.stem)}의 ${STEM_ELEMENT[P.stem]}(${STEMS_HANJA[P.stem]}), 땅 기운은 ${BRANCH_ELEMENT[P.branch]}(${BRANCHES_HANJA[P.branch]})`;
const TITLE = `무료 사주 - ${Y} 신년 사주 풀이, 만세력으로 보는 내 사주팔자`;
const DESCRIPTION = `양력·음력 생년월일과 태어난 시간만 넣으면 만세력으로 사주팔자(년주·월주·일주·시주)를 바로 뽑아 줘. 내 일간과 오행 분포, ${Y}년 ${pillarName(P)}년 신년 사주 점수와 월별 흐름까지 무료로. 회원가입·저장 없이 브라우저에서 계산해.`;


export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "무료 사주",
    "사주",
    "신년 사주",
    `${Y} 신년 사주`,
    `${Y} 사주`,
    `${Y} 신년운세`,
    "사주팔자",
    "만세력",
    "무료 만세력",
    "음력 사주",
    "음력 생일 사주",
    "사주 보는 법",
    "일간",
    `${pillarName(P)}년 운세`,
  ],
  alternates: { canonical: SAJU_PATH },
  openGraph: { title: `${TITLE} | 몇점이야?`, description: DESCRIPTION, url: `${SITE_URL}${SAJU_PATH}`, type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function SajuPage() {
  const ipchun = jeolTimes(Y)[0];
  const ranking = sajuStemRanking(Y);

  const faq: Faq[] = [
    {
      q: "사주는 어떻게 계산해?",
      a: `태어난 연·월·일·시를 각각 천간과 지지 두 글자로 바꾼 여덟 글자가 사주팔자야. 연은 입춘, 월은 절기(입춘·경칩·청명…)를 기준으로 바뀌고, 일은 60갑자가 하루씩 돌고, 시는 두 시간마다 바뀌어. 여기서는 태양의 위치를 직접 계산하는 만세력으로 뽑아.`,
    },
    {
      q: `${Y}년은 무슨 해야?`,
      a: `${Y}년은 ${pillarName(P)}년(${pillarHanja(P)}年), ${COLOR}의 해야. 하늘 기운은 ${ELEMENTS_TEXT}이야. 사주에서는 입춘인 ${Y}년 ${kstTimeLabel(ipchun.ms)}부터 ${pillarName(P)}년으로 봐.`,
    },
    {
      q: "사주에서 띠는 설날 기준이야, 입춘 기준이야?",
      a: `사주(명리)는 입춘 기준이야. 그래서 1월~2월 초에 태어났다면 설날을 지났어도 입춘 전이면 전년도 띠(년주)가 돼. 민속에서 말하는 띠는 설날 기준이라 둘이 다를 수 있어. ${Y}년 설날은 2월 7일, 입춘은 2월 4일이야.`,
    },
    {
      q: "태어난 시간을 모르면?",
      a: "시주 없이 여섯 글자(년·월·일주)로도 일간과 신년운은 그대로 볼 수 있어. 시간을 알면 시주가 더해져 오행 분포와 신강·신약 판단이 더 정확해져.",
    },
    {
      q: "음력 생일로도 사주를 볼 수 있어?",
      a: "응. 생년월일 옆의 음력을 고르면 한국천문연구원 음력표로 양력 날짜를 구해서 똑같이 계산해. 윤달생이면 '윤달생이야'를 체크해 줘. 결과 화면에 양력·음력 날짜가 함께 나와서 맞게 바뀌었는지 확인할 수 있어. 1930년생부터 음력 생일을 넣을 수 있어.",
    },
    {
      q: "밤 11시 30분 이후에 태어나면 일주가 바뀌어?",
      a: "한국에서는 동경 127.5도 기준으로 자시를 23시 30분~01시 29분으로 봐. 여기서는 23시 30분 이후 출생을 다음 날 일주로 보는 방식(통자시)을 써. 야자시를 따로 쓰는 만세력과는 결과가 다를 수 있어.",
    },
    {
      q: "신년 사주 점수는 어떻게 매겨?",
      a: `${Y}년의 천간(${STEMS_HANJA[P.stem]})이 내 일간에게 어떤 십성(재물·관운·인성 등)인지로 기본 점수를 정하고, 사주가 신강인지 신약인지, 생활 터전을 뜻하는 일지가 그 해 지지(${BRANCHES_HANJA[P.branch]})와 합인지 충인지를 더하고 빼서 계산해. 같은 사주면 언제 봐도 같은 점수가 나와.`,
    },
    {
      q: "입력한 생년월일이 저장돼?",
      a: "아니. 계산은 전부 내 휴대폰·브라우저 안에서 끝나고 생년월일시는 서버로 보내지 않아. 결과를 공유할 때만 링크 안에 담겨.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: `무료 사주 · ${Y} 신년 사주`,
        url: `${SITE_URL}${SAJU_PATH}`,
        description: DESCRIPTION,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        inLanguage: "ko-KR",
        offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
      },
      breadcrumbLd([{ name: "무료 사주", path: SAJU_PATH }]),
      {
        "@type": "ItemList",
        name: `${Y}년 일간별 신년운세`,
        itemListElement: ranking.map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `${stemName(r.stem)} 일간 ${Y}년 운세`,
          url: `${SITE_URL}${sajuStemPath(Y, r.stem)}`,
        })),
      },
      faqLd(faq),
    ],
  };

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-col gap-5 px-5 pb-12 pt-8">
      <JsonLd data={jsonLd} />
      <Breadcrumb items={[{ name: "무료 사주" }]} />

      <header className="text-center">
        <p className="text-5xl leading-none" aria-hidden>
          🧧
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          무료 사주 · {Y} 신년 사주
          <span className="mt-1 block text-base font-bold text-foreground/50">
            {pillarName(P)}년({pillarHanja(P)}) · {COLOR}의 해
          </span>
        </h1>
        <p className="mt-3 text-left text-sm leading-relaxed text-foreground/70">
          생년월일과 태어난 시간으로 만세력 사주팔자를 뽑고, 나를 뜻하는 글자(일간)와 오행 분포, {Y}년
          신년 사주 점수와 월별 흐름까지 한 번에 보여줘. 계산은 브라우저 안에서 끝나서 입력값이 어디에도
          저장되지 않아.
        </p>
      </header>

      <Card>
        <SajuApp maxYear={YEAR_MAX} />
      </Card>

      <ArticleAd />

      <Card>
        <SectionTitle>
          {Y}년 일간별 운세 순위
        </SectionTitle>
        <p className="-mt-1 mb-3 text-xs leading-relaxed text-foreground/50">
          일간은 태어난 날의 천간, 사주에서 &lsquo;나&rsquo;를 뜻하는 글자야. 위 계산기로 내 일간을 확인하고 눌러 봐.
        </p>
        <ol className="flex flex-col gap-1.5">
          {ranking.map((r, i) => {
            const c = getSajuStem(Y, r.stem);
            const row = (
              <>
                <span className="w-5 shrink-0 text-right text-xs font-bold text-foreground/40">{i + 1}</span>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold ${ELEMENT_CLASS[STEM_ELEMENT[r.stem]]}`}>
                  {STEMS_HANJA[r.stem]}
                </span>
                <span className="w-14 shrink-0 text-sm font-bold">{stemName(r.stem)}</span>
                <span className="flex-1 truncate text-xs text-foreground/60">{c?.headline ?? `${r.god}운의 해`}</span>
                <span className="shrink-0 text-sm font-extrabold text-primary">
                  {sajuScoreEmoji(r.score)} {r.score}
                </span>
              </>
            );
            return (
              <li key={r.stem}>
                {c ? (
                  <Link href={sajuStemPath(Y, r.stem)} className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-background">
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

      <Card>
        <SectionTitle>사주는 이렇게 읽어</SectionTitle>
        <ul className="flex flex-col gap-3 text-sm leading-relaxed text-foreground/80">
          <li>
            <b>🀄 사주팔자</b> — 태어난 해·달·날·시를 기둥(주) 네 개로 세우고, 기둥마다 하늘 글자(천간)와
            땅 글자(지지)가 하나씩 있어서 모두 여덟 글자야.
          </li>
          <li>
            <b>🙋 일간</b> — 태어난 날의 천간이 &lsquo;나&rsquo;야. 갑목(큰 나무)부터 계수(비·이슬)까지 열 가지가 있고,
            나머지 글자는 일간과의 관계(십성)로 읽어.
          </li>
          <li>
            <b>🌳 오행</b> — 여덟 글자를 목·화·토·금·수로 나눠 세면 많은 기운과 비어 있는 기운이 보여. 비어 있는
            기운은 색·습관으로 채우라고들 해.
          </li>
          <li>
            <b>🧧 신년 사주(세운)</b> — 그 해의 두 글자({pillarName(P)})가 내 사주와 어떤 관계인지로 한 해 흐름을 봐.
            {Y}년의 {STEMS_HANJA[P.stem]}({stemYinYang(P.stem)}의 {STEM_ELEMENT[P.stem]})이 나에게 재물이면 재물운, 관이면 직장운의 해가 되는 식이야.
          </li>
        </ul>
      </Card>

      <TtiGiftCard
        ttis={[branchTti(yearPillar(Y).branch)]}
        entry="fortune"
        lead={`${Y}년은 ${ttiName(branchTti(yearPillar(Y).branch))}의 해. 새해 선물로 상징 아이템은 의미까지 챙길 수 있어`}
      />

      <GoldboxCta
        campaign="family_saju-cta"
        content="saju_index"
        vertical="saju"
        title="새해 선물·설 선물, 오늘 특가인지 보고 사자 🎁"
        description="골드박스 오늘의 특가와 역대 최저가 한눈에"
      />

      <Card>
        <SectionTitle>자주 묻는 질문</SectionTitle>
        <FaqList faq={faq} />
      </Card>

      <Card>
        <SectionTitle>{Y} 신년운세 더 보기</SectionTitle>
        <div className="grid grid-cols-2 gap-2 text-sm font-bold">
          <Link href={fortuneIndexPath(Y)} className="rounded-xl bg-background py-3 text-center hover:text-primary">
            🐑 {Y} 띠별 운세
          </Link>
          <Link href={zodiacFortuneIndexPath(Y)} className="rounded-xl bg-background py-3 text-center hover:text-primary">
            ♌ {Y} 별자리 운세
          </Link>
          <Link href="/today" className="rounded-xl bg-background py-3 text-center hover:text-primary">
            ☀️ 오늘의 운세
          </Link>
          <Link href="/birthday" className="rounded-xl bg-background py-3 text-center hover:text-primary">
            🎂 생일 궁합
          </Link>
        </div>
      </Card>

      <p className="text-center text-[11px] leading-relaxed text-foreground/40">
        사주 풀이는 명리학의 기본 규칙(천간·지지·오행·십성)으로 계산한 참고용 콘텐츠야. 대운·용신까지 보는
        전문 감명을 대신하지 않아.
      </p>
    </main>
  );
}
