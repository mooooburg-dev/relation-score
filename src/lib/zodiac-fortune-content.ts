import zodiac2027 from "@/data/zodiac-fortune-2027.json";
import type { Faq } from "./site";
import type { Zodiac } from "./zodiac-rules";
import { ZODIAC_IDS } from "./zodiac";
import {
  isZodiacFortuneYear,
  zodiacFortuneScore,
  type ZodiacFortuneField,
  type ZodiacFortuneScore,
} from "./zodiac-fortune";

/**
 * 별자리 신년운세 본문 (src/data/zodiac-fortune-<year>.json, 커밋된 정적 데이터).
 * 점수는 본문에 없다 — zodiac-fortune.ts 규칙(목성·토성 트랜짓)에서 계산해 합친다.
 * 서버 컴포넌트 전용.
 */

export const ZODIAC_FORTUNE_PUBLISHED: Record<number, Date> = {
  2027: new Date("2026-12-04T00:00:00+09:00"),
};

export const ZODIAC_FIELD_EMOJI: Record<ZodiacFortuneField, string> = {
  연애: "💕",
  재물: "💰",
  일: "💼",
  인간관계: "🤝",
};

export interface ZodiacFortuneContent {
  headline: string;
  summary: string;
  firstHalf: string;
  secondHalf: string;
  fields: { field: ZodiacFortuneField; text: string; tip: string }[];
  lucky: string;
  advice: string;
  faq: Faq[];
}

export interface ZodiacFortune extends ZodiacFortuneContent, Omit<ZodiacFortuneScore, "fields"> {
  fieldScores: ZodiacFortuneScore["fields"];
}

const DATA: Record<number, Record<string, ZodiacFortuneContent>> = {
  2027: zodiac2027 as unknown as Record<string, ZodiacFortuneContent>,
};

export function getZodiacFortune(year: number, z: Zodiac): ZodiacFortune | null {
  if (!isZodiacFortuneYear(year)) return null;
  const c = DATA[year]?.[z];
  const s = zodiacFortuneScore(year, z);
  if (!c || !s) return null;
  const { fields, ...rest } = s;
  return { ...c, ...rest, fieldScores: fields };
}

export function getZodiacFortuneSigns(year: number): Zodiac[] {
  return ZODIAC_IDS.filter((z) => getZodiacFortune(year, z));
}
