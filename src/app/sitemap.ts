import type { MetadataRoute } from "next";
import { TODAY_PATH, kstToday, todayTtiPath, todayZodiacPath } from "@/lib/daily";
import { TTI_IDS } from "@/lib/tti";
import { ZODIAC_IDS } from "@/lib/zodiac";
import { EVENTS, EVENT_CONTENT_UPDATED, eventPath } from "@/lib/events";
import { lastmodFor } from "@/lib/lastmod";
import {
  MBTI_LIST,
  SITE_URL,
  getAllPairs,
  giftPath,
  pairPath,
  typePath,
} from "@/lib/mbti";
import { TTI_INDEX_PATH, ttiPairPath, ttiTypePath } from "@/lib/tti";
import { getAllTtiPairs, getAllTtiTypes } from "@/lib/tti-content";
import { FORTUNE_YEARS, fortuneIndexPath, fortunePath } from "@/lib/fortune";
import { getFortuneTtis } from "@/lib/fortune-content";
import { bornIndexPath, bornYearPath } from "@/lib/born-year";
import { getBornYears } from "@/lib/born-content";
import { ZODIAC_INDEX_PATH, zodiacPairPath, zodiacTypePath } from "@/lib/zodiac";
import { getAllZodiacPairs, getAllZodiacTypes } from "@/lib/zodiac-content";
import { SAJU_PATH, sajuStemPath } from "@/lib/saju";
import { SAJU_YEARS, getSajuStems } from "@/lib/saju-content";
import { ZODIAC_FORTUNE_YEARS, zodiacFortuneIndexPath, zodiacFortunePath } from "@/lib/zodiac-fortune";
import { getZodiacFortuneSigns } from "@/lib/zodiac-fortune-content";

// 오늘의 운세 lastModified 가 매일 바뀌어야 해서 sitemap 도 1시간마다 다시 만든다
export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  // 오늘의 운세는 매일 자정(KST)에 바뀐다 — 오늘 날짜를 lastModified 로 쓴다
  const t = kstToday();
  const todayMod = new Date(`${t.y}-${String(t.m).padStart(2, "0")}-${String(t.d).padStart(2, "0")}T00:00:00+09:00`);
  const daily: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}${TODAY_PATH}`, lastModified: todayMod, changeFrequency: "daily", priority: 0.9 },
    ...TTI_IDS.map((x) => ({
      url: `${SITE_URL}${todayTtiPath(x)}`,
      lastModified: todayMod,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...ZODIAC_IDS.map((x) => ({
      url: `${SITE_URL}${todayZodiacPath(x)}`,
      lastModified: todayMod,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];

  const home: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: lastmodFor("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/mbti`,
      lastModified: lastmodFor("/mbti"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}${TTI_INDEX_PATH}`,
      lastModified: lastmodFor(TTI_INDEX_PATH),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // 입력형 도구 — 공유 결과(/name/r, /birthday/r)는 noindex 라 넣지 않는다
    {
      url: `${SITE_URL}/name`,
      lastModified: lastmodFor("/name"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/birthday`,
      lastModified: lastmodFor("/birthday"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/anniversary`,
      lastModified: lastmodFor("/anniversary"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/gift`,
      lastModified: lastmodFor("/gift"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
  const types: MetadataRoute.Sitemap = MBTI_LIST.map((t) => ({
    url: `${SITE_URL}${typePath(t)}`,
    lastModified: lastmodFor(typePath(t)),
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  const gifts: MetadataRoute.Sitemap = MBTI_LIST.map((t) => ({
    url: `${SITE_URL}${giftPath(t)}`,
    lastModified: lastmodFor(giftPath(t)),
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  const pairs: MetadataRoute.Sitemap = getAllPairs().map((p) => ({
    url: `${SITE_URL}${pairPath(p.a, p.b)}`,
    lastModified: lastmodFor(pairPath(p.a, p.b)),
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  const ttiTypes: MetadataRoute.Sitemap = getAllTtiTypes().map((t) => ({
    url: `${SITE_URL}${ttiTypePath(t.id)}`,
    lastModified: lastmodFor(ttiTypePath(t.id)),
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  const ttiPairs: MetadataRoute.Sitemap = getAllTtiPairs().map((p) => ({
    url: `${SITE_URL}${ttiPairPath(p.a, p.b)}`,
    lastModified: lastmodFor(ttiPairPath(p.a, p.b)),
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  // 신년운세는 시즌(11~1월) 검색이라 인덱스·띠별 모두 weekly 로 둔다
  const fortunes: MetadataRoute.Sitemap = FORTUNE_YEARS.flatMap((y) => {
    const ttis = getFortuneTtis(y);
    if (!ttis.length) return [];
    return [
      {
        url: `${SITE_URL}${fortuneIndexPath(y)}`,
        lastModified: lastmodFor(fortuneIndexPath(y)),
        changeFrequency: "weekly" as const,
        priority: 0.9,
      },
      ...ttis.map((t) => ({
        url: `${SITE_URL}${fortunePath(y, t)}`,
        lastModified: lastmodFor(fortunePath(y, t)),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...(getBornYears(y).length
        ? [
            {
              url: `${SITE_URL}${bornIndexPath(y)}`,
              lastModified: lastmodFor(bornIndexPath(y)),
              changeFrequency: "weekly" as const,
              priority: 0.8,
            },
          ]
        : []),
      ...getBornYears(y).map((b) => ({
        url: `${SITE_URL}${bornYearPath(y, b)}`,
        lastModified: lastmodFor(bornYearPath(y, b)),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ];
  });
  // 신년 사주(계산기 + 일간별)와 별자리 신년운세도 시즌 검색이라 weekly
  const saju: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}${SAJU_PATH}`,
      lastModified: lastmodFor(SAJU_PATH),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...SAJU_YEARS.flatMap((y) =>
      getSajuStems(y).map((s) => ({
        url: `${SITE_URL}${sajuStemPath(y, s)}`,
        lastModified: lastmodFor(sajuStemPath(y, s)),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ),
  ];
  const zodiacFortunes: MetadataRoute.Sitemap = ZODIAC_FORTUNE_YEARS.flatMap((y) => {
    const signs = getZodiacFortuneSigns(y);
    if (!signs.length) return [];
    return [
      {
        url: `${SITE_URL}${zodiacFortuneIndexPath(y)}`,
        lastModified: lastmodFor(zodiacFortuneIndexPath(y)),
        changeFrequency: "weekly" as const,
        priority: 0.9,
      },
      ...signs.map((z) => ({
        url: `${SITE_URL}${zodiacFortunePath(y, z)}`,
        lastModified: lastmodFor(zodiacFortunePath(y, z)),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  });
  const zodiacs: MetadataRoute.Sitemap = getAllZodiacTypes().length
    ? [
        {
          url: `${SITE_URL}${ZODIAC_INDEX_PATH}`,
          lastModified: lastmodFor(ZODIAC_INDEX_PATH),
          changeFrequency: "weekly",
          priority: 0.9,
        },
        ...getAllZodiacTypes().map((t) => ({
          url: `${SITE_URL}${zodiacTypePath(t.id)}`,
          lastModified: lastmodFor(zodiacTypePath(t.id)),
          changeFrequency: "monthly" as const,
          priority: 0.8,
        })),
        ...getAllZodiacPairs().map((p) => ({
          url: `${SITE_URL}${zodiacPairPath(p.a, p.b)}`,
          lastModified: lastmodFor(zodiacPairPath(p.a, p.b)),
          changeFrequency: "monthly" as const,
          priority: 0.7,
        })),
      ]
    : [];
  const events: MetadataRoute.Sitemap = EVENTS.map((e) => ({
    url: `${SITE_URL}${eventPath(e.slug)}`,
    lastModified: EVENT_CONTENT_UPDATED,
    changeFrequency: "weekly",
    priority: 0.8,
  }));
  return [
    ...home,
    ...daily,
    ...events,
    ...fortunes,
    ...saju,
    ...zodiacFortunes,
    ...types,
    ...gifts,
    ...pairs,
    ...ttiTypes,
    ...ttiPairs,
    ...zodiacs,
  ];
}
