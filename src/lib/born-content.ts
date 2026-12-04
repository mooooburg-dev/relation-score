import born2027 from "@/data/born-2027.json";
import type { Faq } from "./site";
import { fortuneScore, isFortuneYear } from "./fortune";
import { BORN_MAX, BORN_MIN, bornScore, bornYearInfo, type BornYearInfo } from "./born-year";

/**
 * 출생연도별 신년운세 본문 (src/data/born-<year>.json, 커밋된 정적 데이터).
 * 점수는 본문에 없다 — 띠 총운(fortune.ts) + 출생연도 보정(born-year.ts)으로 계산해 합친다.
 * 서버 컴포넌트 전용.
 */

export const BORN_PUBLISHED: Record<number, Date> = {
  2027: new Date("2026-12-04T00:00:00+09:00"),
};

export interface BornContent {
  headline: string;
  summary: string;
  focus: { title: string; text: string }[];
  advice: string;
  faq: Faq[];
}

export interface BornFortune extends BornContent, BornYearInfo {
  ttiScore: number;
  score: number;
}

const DATA: Record<number, Record<string, BornContent>> = {
  2027: born2027 as unknown as Record<string, BornContent>,
};

export function getBorn(year: number, birthYear: number): BornFortune | null {
  if (!isFortuneYear(year)) return null;
  const c = DATA[year]?.[String(birthYear)];
  if (!c) return null;
  const info = bornYearInfo(birthYear, year);
  const ttiScore = fortuneScore(year, info.tti).score;
  return { ...c, ...info, ttiScore, score: bornScore(ttiScore, info) };
}

/** 본문이 있는 출생연도 (오래된 순) */
export function getBornYears(year: number): number[] {
  const out: number[] = [];
  for (let y = BORN_MIN; y <= BORN_MAX; y++) if (DATA[year]?.[String(y)]) out.push(y);
  return out;
}
