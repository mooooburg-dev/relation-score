/**
 * 별자리 신년운세 규칙 엔진 — 그 해 목성(행운·확장)과 토성(시험·책임)이 어느 별자리를 지나는지로 본다.
 *
 * 서양 점성술의 연간 운세가 실제로 보는 것이 이 두 행성의 트랜짓이다. 별자리(태양 별자리)를 1하우스로
 * 두는 홀 사인 하우스로, 목성·토성이 내 별자리에서 몇 칸 떨어져 있는지(각도)와 몇 번째 하우스(분야)에
 * 들어오는지를 점수로 바꾼다.
 *
 * 2027년 (회귀 황도, 서양 점성술 기준)
 *  - 목성: 1월 1일 ~ 7월 25일 사자자리, 7월 26일 ~ 12월 31일 처녀자리 (2028년 8월까지)
 *  - 토성: 1년 내내 양자리 (2026년 2월 진입, 2028년 4월까지)
 *
 * 점수 = 70 + 목성 각도 점수(상반기 7/12·하반기 5/12 가중) + 토성 각도 점수 → 40~96.
 * 분야 점수 = 총운 + 목성이 그 분야 하우스에 있는 기간만큼 가산 − 토성이 있으면 감산.
 *
 * zodiac-rules 외에는 import 하지 않는다(클라이언트·스크립트 공용).
 */
import { ZODIAC_LIST, type Zodiac } from "./zodiac-rules";

export interface TransitYear {
  year: number;
  /** 목성 구간: [별자리, 시작 "M/D", 그 해 안에서 차지하는 비율] */
  jupiter: { sign: Zodiac; from: string; to: string; weight: number }[];
  saturn: Zodiac;
}

export const TRANSITS: Record<number, TransitYear> = {
  2027: {
    year: 2027,
    jupiter: [
      { sign: "leo", from: "1월 1일", to: "7월 25일", weight: 7 / 12 },
      { sign: "virgo", from: "7월 26일", to: "12월 31일", weight: 5 / 12 },
    ],
    saturn: "aries",
  },
};

export const ZODIAC_FORTUNE_YEARS = [2027] as const;
export function isZodiacFortuneYear(y: number): boolean {
  return (ZODIAC_FORTUNE_YEARS as readonly number[]).includes(y);
}

const idx = (z: Zodiac) => ZODIAC_LIST.find((x) => x.id === z)!.index;
const koOf = (z: Zodiac) => ZODIAC_LIST.find((x) => x.id === z)!.ko;

/** 두 별자리 사이 칸 수 0~6 */
function steps(a: Zodiac, b: Zodiac): number {
  const d = Math.abs(idx(a) - idx(b)) % 12;
  return Math.min(d, 12 - d);
}
/** 내 별자리를 1하우스로 볼 때 행성이 들어오는 하우스 (1~12) */
export function houseOf(me: Zodiac, planet: Zodiac): number {
  return ((idx(planet) - idx(me) + 12) % 12) + 1;
}

const ASPECT_NAME = ["컨정션(같은 별자리)", "세미섹스타일(30°)", "섹스타일(60°)", "스퀘어(90°)", "트라인(120°)", "퀸컹스(150°)", "오포지션(180°)"];
/** 목성은 길성이라 스퀘어도 손해가 아니다. 같은 별자리(12년 만의 귀환)가 가장 크다 */
const JUPITER = [14, 2, 8, 0, 12, 1, 5];
/** 토성은 시험의 별. 같은 별자리·스퀘어·오포지션이 무겁고, 트라인·섹스타일은 오히려 안정 */
const SATURN = [-10, -1, 4, -8, 6, -3, -8];

export const HOUSE_THEME: Record<number, string> = {
  1: "나 자신·이미지",
  2: "돈·소유",
  3: "소통·배움·이동",
  4: "집·가족",
  5: "연애·즐거움·창작",
  6: "일상 업무·건강",
  7: "파트너·결혼·계약",
  8: "공동 재산·깊은 관계",
  9: "여행·공부·확장",
  10: "커리어·명예",
  11: "친구·모임·소망",
  12: "휴식·정리·내면",
};

export const ZODIAC_FORTUNE_FIELDS = ["연애", "재물", "일", "인간관계"] as const;
export type ZodiacFortuneField = (typeof ZODIAC_FORTUNE_FIELDS)[number];
const FIELD_HOUSES: Record<ZodiacFortuneField, number[]> = {
  연애: [5, 7],
  재물: [2, 8],
  일: [6, 10],
  인간관계: [3, 11],
};

export interface ZodiacFortuneFactor {
  name: string;
  delta: number;
  desc: string;
}

export interface ZodiacFortuneScore {
  year: number;
  sign: Zodiac;
  score: number;
  factors: ZodiacFortuneFactor[];
  fields: Record<ZodiacFortuneField, number>;
  /** 목성 구간별 하우스 */
  jupiterHouses: { sign: Zodiac; from: string; to: string; house: number; aspect: string }[];
  saturnHouse: number;
  saturnAspect: string;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function zodiacFortuneScore(year: number, sign: Zodiac): ZodiacFortuneScore | null {
  const tr = TRANSITS[year];
  if (!tr) return null;
  const factors: ZodiacFortuneFactor[] = [];
  let total = 70;
  const jupiterHouses = tr.jupiter.map((j) => {
    const s = steps(sign, j.sign);
    const d = JUPITER[s] * j.weight;
    total += d;
    const house = houseOf(sign, j.sign);
    factors.push({
      name: `목성 ${koOf(j.sign)} (${j.from}~${j.to}) · ${ASPECT_NAME[s]} · ${house}하우스`,
      delta: Math.round(d),
      desc: `행운의 별 목성이 ${HOUSE_THEME[house]} 영역을 비춰.`,
    });
    return { sign: j.sign, from: j.from, to: j.to, house, aspect: ASPECT_NAME[s] };
  });
  const ss = steps(sign, tr.saturn);
  const saturnHouse = houseOf(sign, tr.saturn);
  total += SATURN[ss];
  factors.push({
    name: `토성 ${koOf(tr.saturn)} (1년 내내) · ${ASPECT_NAME[ss]} · ${saturnHouse}하우스`,
    delta: SATURN[ss],
    desc: `시험의 별 토성이 ${HOUSE_THEME[saturnHouse]} 영역에 숙제를 줘.`,
  });
  const score = clamp(Math.round(total), 40, 96);

  const fields = Object.fromEntries(
    ZODIAC_FORTUNE_FIELDS.map((f) => {
      let v = score;
      for (const j of tr.jupiter) if (FIELD_HOUSES[f].includes(houseOf(sign, j.sign))) v += Math.round(14 * j.weight);
      if (FIELD_HOUSES[f].includes(saturnHouse)) v -= 8;
      return [f, clamp(v, 40, 96)];
    }),
  ) as Record<ZodiacFortuneField, number>;

  factors.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  return { year, sign, score, factors, fields, jupiterHouses, saturnHouse, saturnAspect: ASPECT_NAME[ss] };
}

export function zodiacFortuneRanking(year: number): ZodiacFortuneScore[] {
  return ZODIAC_LIST.map((z) => zodiacFortuneScore(year, z.id)!)
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || idx(a.sign) - idx(b.sign));
}

export function zodiacFortuneIndexPath(year: number): string {
  return `/fortune/${year}/zodiac`;
}
export function zodiacFortunePath(year: number, z: Zodiac): string {
  return `/fortune/${year}/zodiac/${z}`;
}
