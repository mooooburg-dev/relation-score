import { lastmodFor } from "@/lib/lastmod";
import {
  CONTENT_UPDATED,
  SITE_NAME,
  SITE_URL,
  getAllPairs,
  getAllTypes,
  ko,
  pairPath,
  typePath,
} from "@/lib/mbti";
import { TTI_INDEX_PATH, ttiInfo, ttiName, ttiPairPath, ttiScoreLabel, ttiTypePath } from "@/lib/tti";
import { getAllTtiPairs, getAllTtiTypes } from "@/lib/tti-content";
import { FORTUNE_YEARS, fortuneIndexPath, fortuneLabel, fortunePath, yearLabel } from "@/lib/fortune";
import { getFortune, getFortuneTtis } from "@/lib/fortune-content";
import { bornIndexPath, bornYearPath } from "@/lib/born-year";
import { getBorn, getBornYears } from "@/lib/born-content";
import { ZODIAC_INDEX_PATH, zodiacName, zodiacPairPath, zodiacScoreLabel, zodiacTypePath } from "@/lib/zodiac";
import { getAllZodiacPairs, getAllZodiacTypes } from "@/lib/zodiac-content";
import { EVENTS, daysUntil, eventPath, nextOccurrence } from "@/lib/events";
import { SAJU_PATH, SAJU_YEAR, pillarName, sajuScoreLabel, sajuStemPath, stemName, yearPillar } from "@/lib/saju";
import { SAJU_YEARS, getSajuStem, getSajuStems } from "@/lib/saju-content";
import { ZODIAC_FORTUNE_YEARS, zodiacFortuneIndexPath, zodiacFortunePath } from "@/lib/zodiac-fortune";
import { getZodiacFortune, getZodiacFortuneSigns } from "@/lib/zodiac-fortune-content";

// 정적 데이터로만 만드는 피드라 빌드 시 한 번 생성한다.
// (Route Handler 는 Next 16 기준 기본 비캐시)
export const dynamic = "force-static";

const FEED_DESCRIPTION =
  "MBTI 16가지 유형별 궁합 순위와 136가지 조합, 12띠·12별자리 78가지 조합의 관계별 궁합 점수, 띠별·별자리 신년운세와 무료 신년 사주.";

interface FeedItem {
  title: string;
  path: string;
  description: string;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 300자 안쪽으로 잘라 요약문으로 쓴다. */
function summarize(s: string, max = 300): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1)}…`;
}

/**
 * 수집 우선순위 순서. 네이버 RSS 수집기는 앞쪽 항목부터 읽어가므로
 * 아직 색인이 얇은 조합(pair) 페이지를 먼저 싣고 유형·인덱스를 뒤에 둔다.
 * 새로 연 띠 궁합 조합이 색인이 가장 얇아 맨 앞에 둔다.
 * 신년운세는 시즌(11~1월) 전에 색인돼야 의미가 있어 그보다도 앞에 둔다.
 */
function feedItems(): FeedItem[] {
  const fortunes: FeedItem[] = FORTUNE_YEARS.flatMap((y) => {
    const ttis = getFortuneTtis(y);
    if (!ttis.length) return [];
    const { ganji } = yearLabel(y);
    return [
      {
        title: `${y}년 띠별 운세 - ${ganji} 신년운세 순위와 삼재 띠`,
        path: fortuneIndexPath(y),
        description: `${y}년 ${ganji} 12띠 신년운세를 총운 점수 순위로 정리. 분야별·월별 운세와 삼재 띠까지.`,
      },
      ...ttis.map((t) => {
        const f = getFortune(y, t)!;
        return {
          title: `${y} ${ttiName(t)} 운세 - ${ganji} 총운 ${f.score}점, ${fortuneLabel(f.score)}`,
          path: fortunePath(y, t),
          description: summarize(`${f.headline} ${f.summary}`),
        };
      }),
    ];
  });

  // 새로 연 신년 사주·별자리 신년운세 — 색인이 가장 얇고 시즌(12~2월)이라 맨 앞에 둔다
  const newYear: FeedItem[] = [
    {
      title: `무료 사주 - ${SAJU_YEAR} 신년 사주 풀이, 만세력으로 보는 내 사주팔자`,
      path: SAJU_PATH,
      description: `생년월일시로 만세력 사주팔자와 일간·오행 분포, ${SAJU_YEAR}년 ${pillarName(yearPillar(SAJU_YEAR))}년 신년 사주 점수와 월별 흐름을 무료로.`,
    },
    ...SAJU_YEARS.flatMap((y) =>
      getSajuStems(y).map((st) => {
        const f = getSajuStem(y, st)!;
        return {
          title: `${y} ${stemName(st)} 일간 운세 - ${f.god}운, 신년 사주 ${f.score}점 ${sajuScoreLabel(f.score)}`,
          path: sajuStemPath(y, st),
          description: summarize(`${f.headline} ${f.summary}`),
        };
      }),
    ),
    ...ZODIAC_FORTUNE_YEARS.flatMap((y) => {
      const signs = getZodiacFortuneSigns(y);
      if (!signs.length) return [];
      return [
        {
          title: `${y} 별자리 운세 - 12별자리 신년운세 순위`,
          path: zodiacFortuneIndexPath(y),
          description: `${y}년 목성·토성이 지나는 자리로 본 12별자리 신년운세 순위와 분야별·상하반기 흐름.`,
        },
        ...signs.map((z) => {
          const f = getZodiacFortune(y, z)!;
          return {
            title: `${y} ${zodiacName(z)} 운세 - 별자리 신년운세 ${f.score}점`,
            path: zodiacFortunePath(y, z),
            description: summarize(`${f.headline} ${f.summary}`),
          };
        }),
      ];
    }),
  ];

  // 출생연도별 신년운세 — 새로 열어 색인이 얇다. 신년 묶음 바로 뒤
  const born: FeedItem[] = FORTUNE_YEARS.flatMap((y) => {
    const years = getBornYears(y);
    if (!years.length) return [];
    return [
      {
        title: `${y} 출생연도별 운세 - 48년생부터 20년생까지`,
        path: bornIndexPath(y),
        description: `${y}년 신년운세를 출생연도별로. 띠·나이·납음오행과 점수, 좋은 달까지.`,
      },
      ...years.map((b) => {
        const f = getBorn(y, b)!;
        return {
          title: `${b}년생 ${y}년 운세 - ${f.colorTti}, 만 ${f.age}세 신년운세 ${f.score}점`,
          path: bornYearPath(y, b),
          description: summarize(`${f.headline} ${f.summary}`),
        };
      }),
    ];
  });

  // 다가오는 시즌 이벤트가 가장 앞 (가까운 순)
  const events: FeedItem[] = [...EVENTS]
    .sort((a, b) => daysUntil(a) - daysUntil(b))
    .map((e) => ({
      title: `${nextOccurrence(e).y} ${e.name} - 연애운 좋은 띠·별자리 순위와 선물 추천`,
      path: eventPath(e.slug),
      description: summarize(e.intro),
    }));

  // 새로 연 별자리 조합 — 시즌 운세 다음, 띠 조합 앞
  const zodiacPairs: FeedItem[] = getAllZodiacPairs()
    .sort((x, y) => y.score - x.score)
    .map((p) => ({
      title: `${zodiacName(p.a)} ${zodiacName(p.b)} 궁합 ${p.score}점 - ${zodiacScoreLabel(p.score)}`,
      path: zodiacPairPath(p.a, p.b),
      description: summarize(`${p.headline} ${p.summary}`),
    }));
  const zodiacTypes: FeedItem[] = getAllZodiacTypes().map((t) => ({
    title: `${zodiacName(t.id)} 궁합 순위 - ${zodiacName(t.id)}와 잘 맞는 별자리, ${zodiacName(t.id)} 성격`,
    path: zodiacTypePath(t.id),
    description: summarize(`${t.tagline}. ${t.intro}`),
  }));

  const ttiPairs: FeedItem[] = getAllTtiPairs()
    .sort((x, y) => y.score - x.score)
    .map((p) => ({
      title: `${ttiName(p.a)} ${ttiName(p.b)} 궁합 ${p.score}점 - ${ttiScoreLabel(p.score)}`,
      path: ttiPairPath(p.a, p.b),
      description: summarize(`${p.headline} ${p.summary}`),
    }));

  const ttiTypes: FeedItem[] = getAllTtiTypes().map((t) => ({
    title: `${ttiName(t.id)} 궁합 순위 - ${ttiName(t.id)}와 잘 맞는 띠, ${ttiName(t.id)} 성격 (${ttiInfo(t.id).branch}·${ttiInfo(t.id).hanja})`,
    path: ttiTypePath(t.id),
    description: summarize(`${t.tagline}. ${t.intro}`),
  }));

  const pairs: FeedItem[] = getAllPairs()
    .sort((x, y) => y.overall - x.overall)
    .map((p) => ({
      title: `${p.a} ${p.b} 궁합 ${p.overall}점 (${ko(p.a)} ${ko(p.b)})`,
      path: pairPath(p.a, p.b),
      description: summarize(`${p.headline} ${p.summary}`),
    }));

  const types: FeedItem[] = getAllTypes().map((t) => ({
    title: `${t.type}(${ko(t.type)}) 궁합 순위 - ${t.type}와 잘 맞는 MBTI, 안 맞는 MBTI`,
    path: typePath(t.type),
    description: summarize(`${t.tagline}. ${t.intro}`),
  }));

  const index: FeedItem[] = [
    {
      title: "오늘의 운세 - 띠별·별자리별 오늘의 운세 순위",
      path: "/today",
      description: "12띠와 12별자리 오늘의 운세 점수 순위와 분야별 운세를 매일 업데이트.",
    },
    {
      title: "이름 궁합 테스트 - 획수로 보는 이름 궁합 점수 계산기",
      path: "/name",
      description: "두 사람 이름을 번갈아 쓰고 획수를 더해 이름 궁합 퍼센트를 계산. 두 방향 점수와 계산 과정까지.",
    },
    {
      title: "생일 궁합 - 생년월일로 보는 띠 궁합 + 별자리 궁합 점수",
      path: "/birthday",
      description: "생년월일 두 개로 띠 궁합과 별자리 궁합을 함께 계산해 종합 점수로 보여주는 생일 궁합.",
    },
    {
      title: "커플 기념일 계산기 - 100일·200일·1주년 날짜와 D-day 계산",
      path: "/anniversary",
      description: "사귄 날만 넣으면 100일·200일·1주년·1000일 날짜와 요일, D-day 를 계산. 캘린더 추가와 기념일 선물 추천까지.",
    },
    {
      title: "별자리 궁합표 - 12별자리 궁합 점수, 잘 맞는 별자리와 안 맞는 별자리",
      path: ZODIAC_INDEX_PATH,
      description:
        "양자리부터 물고기자리까지 12별자리 78가지 조합의 궁합 점수. 점성술 각도로 계산한 근거와 관계별 궁합.",
    },
    {
      title: "띠 궁합표 - 12띠 궁합 점수, 잘 맞는 띠와 안 맞는 띠",
      path: TTI_INDEX_PATH,
      description:
        "쥐띠부터 돼지띠까지 12띠 78가지 조합의 궁합 점수. 육합·삼합·충·원진으로 계산한 근거와 관계별 궁합.",
    },
    {
      title: "MBTI 궁합표 - 16가지 유형별 궁합 순위",
      path: "/mbti",
      description: summarize(FEED_DESCRIPTION),
    },
    {
      title: `${SITE_NAME} - MBTI 궁합 테스트, 띠·별자리 궁합과 무료 사주·신년운세`,
      path: "/",
      description:
        "두 사람의 MBTI·나이·혈액형을 넣으면 관계별 궁합 점수를 AI가 분석해주는 무료 테스트.",
    },
  ];

  return [
    ...newYear,
    ...born,
    ...events,
    ...fortunes,
    ...zodiacPairs,
    ...ttiPairs,
    ...pairs,
    ...zodiacTypes,
    ...ttiTypes,
    ...types,
    ...index,
  ];
}

export async function GET() {
  const entries = feedItems();

  const items = entries
    .map((it) => {
      const url = `${SITE_URL}${it.path}`;
      return `    <item>
      <title>${esc(it.title)}</title>
      <link>${esc(url)}</link>
      <guid isPermaLink="true">${esc(url)}</guid>
      <description>${esc(it.description)}</description>
      <pubDate>${lastmodFor(it.path).toUTCString()}</pubDate>
    </item>`;
    })
    .join("\n");

  // 채널 갱신일은 가장 최근에 바뀐 문서 기준
  const lastBuildDate = new Date(
    Math.max(
      CONTENT_UPDATED.getTime(),
      ...entries.map((it) => lastmodFor(it.path).getTime()),
    ),
  ).toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE_NAME)} - MBTI·띠·별자리 궁합 점수와 신년운세</title>
    <link>${SITE_URL}</link>
    <description>${esc(FEED_DESCRIPTION)}</description>
    <language>ko</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
