import saju2027 from "@/data/saju-2027.json";
import type { Faq } from "./site";
import { STEM_SLUGS, stemMonthScore, stemYearScore, type TenGod } from "./saju";

/**
 * 일간별 신년운세 본문 (src/data/saju-<year>.json, 커밋된 정적 데이터).
 * 총운·월별 점수는 본문에 없다 — saju.ts 규칙에서 계산해 합친다(분야별 점수만 본문에 있다).
 * 서버 컴포넌트 전용 (계산기 클라이언트는 import 하지 말 것).
 */

export const SAJU_YEARS = [2027] as const;
export type SajuYearKey = (typeof SAJU_YEARS)[number];

/** 해마다 본문 발행일. 새 해 데이터를 넣으면 같이 추가한다 */
export const SAJU_PUBLISHED: Record<SajuYearKey, Date> = {
  2027: new Date("2026-12-04T00:00:00+09:00"),
};

export const SAJU_FIELDS = ["연애", "재물", "일", "건강"] as const;
export type SajuField = (typeof SAJU_FIELDS)[number];
export const SAJU_FIELD_EMOJI: Record<SajuField, string> = { 연애: "💕", 재물: "💰", 일: "💼", 건강: "🌿" };

export interface SajuStemContent {
  headline: string;
  nature: string;
  keywords: string[];
  summary: string;
  fields: { field: SajuField; score: number; text: string; tip: string }[];
  months: { month: number; text: string }[];
  lucky: string;
  advice: string;
  faq: Faq[];
}

export interface SajuStemFortune extends SajuStemContent {
  stem: number;
  year: number;
  god: TenGod;
  score: number;
  monthScores: { month: number; god: TenGod; score: number }[];
}

const DATA: Record<SajuYearKey, Record<string, SajuStemContent>> = {
  2027: saju2027 as unknown as Record<string, SajuStemContent>,
};

export function isSajuYear(y: number): y is SajuYearKey {
  return (SAJU_YEARS as readonly number[]).includes(y);
}

export function getSajuStem(year: number, stem: number): SajuStemFortune | null {
  if (!isSajuYear(year)) return null;
  const c = DATA[year][STEM_SLUGS[stem]];
  if (!c) return null;
  const { god, score } = stemYearScore(stem, year);
  return {
    ...c,
    stem,
    year,
    god,
    score,
    monthScores: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, ...stemMonthScore(stem, year, i + 1) })),
  };
}

/** 본문이 있는 일간 (갑~계 순) */
export function getSajuStems(year: number): number[] {
  return STEM_SLUGS.map((_, i) => i).filter((i) => getSajuStem(year, i));
}

/** 일간별 총운 순위 (본문 유무와 무관하게 10개) */
export function sajuStemRanking(year: number): { stem: number; god: TenGod; score: number }[] {
  return STEM_SLUGS.map((_, stem) => ({ stem, ...stemYearScore(stem, year) })).sort(
    (a, b) => b.score - a.score || a.stem - b.stem,
  );
}
