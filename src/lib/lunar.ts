/**
 * 한국 음력 ↔ 양력 변환 (1929~2050년).
 *
 * 데이터는 한국천문연구원(KASI) 음양력 자료를 담은 korean-lunar-calendar 0.3.6(MIT, usingsky)의
 * KOREAN_LUNAR_DATA 중 1929~2050년 값만 옮겨 왔다. 패키지는 의존성으로 들이지 않았다(공급망·번들 크기).
 * 중국 음력 표를 쓰면 안 된다 — 한국은 동경 135°(KST) 기준이라 초하루가 하루 갈리는 해가 있다
 * (예: 2027년 설날 한국 2/7, 중국 2/6).
 *
 * 한 해 32비트 값의 구조
 *  - bit 11..0 : 1~12월이 큰달(30일)이면 1 — 1월이 bit 11, 12월이 bit 0
 *  - bit 15..12: 윤달이 드는 달 (0 이면 윤달 없음)
 *  - bit 16    : 윤달이 큰달이면 1
 *  - bit 25..17: 그 해 음력 총 일수
 *
 * 기준점: 음력 2000년 1월 1일 = 양력 2000년 2월 5일. 다른 해는 연 총 일수를 더하고 빼서 구한다.
 * 검증은 scripts/verify-saju.mjs (설날 날짜·윤달·초하루와 합삭 일치).
 *
 * 순수 함수만 둔다(클라이언트 계산기·서버 공유 페이지 공용). 다른 모듈을 import 하지 않는다.
 */

export const LUNAR_MIN_YEAR = 1929;
export const LUNAR_MAX_YEAR = 2050;

const DATA = [
  0x82c40497, 0x82fe6656, 0x82c40e4a, 0xc2c60ea5, 0x830156a9, 0x82c605b5,
  0x82c402b6, 0xc30138ae, 0x82c4092e, 0x83017c8d, 0x82c40c95, 0xc2c40d4a,
  0x83016d8a, 0x82c60b69, 0x82c6056d, 0xc301425b, 0x82c4025d, 0x82c4092d,
  0x83002d2b, 0xc2c40a95, 0x83007d55, 0x82c40b4a, 0x82c60b55, 0xc3015555,
  0x82c604db, 0x82c4025b, 0x83013857, 0xc2c4052b, 0x83008a9b, 0x82c40695,
  0x82c406aa, 0xc3006aea, 0x82c60ab5, 0x82c404b6, 0x83004aae, 0xc2c60a57,
  0x82c40527, 0x82fe3726, 0x82c60d95, 0xc30076b5, 0x82c4056a, 0x82c609ad,
  0x830054dd, 0xc2c404ae, 0x82c40a4e, 0x83004d4d, 0x82c40d25, 0xc3008d59,
  0x82c40b54, 0x82c60d6a, 0x8301695a, 0xc2c6095b, 0x82c4049b, 0x83004a9b,
  0x82c40a4b, 0xc300ab27, 0x82c406a5, 0x82c406d4, 0x83026b75, 0xc2c402b6,
  0x82c6095b, 0x830054b7, 0x82c40497, 0xc2c4064b, 0x82fe374a, 0x82c60ea5,
  0x830086d9, 0xc2c605ad, 0x82c402b6, 0x8300596e, 0x82c4092e, 0xc2c40c96,
  0x83004e95, 0x82c40d4a, 0x82c60da5, 0xc3002755, 0x82c4056c, 0x83027abb,
  0x82c4025d, 0xc2c4092d, 0x83005cab, 0x82c40a95, 0x82c40b4a, 0xc3013b4a,
  0x82c60b55, 0x8300955d, 0x82c404ba, 0xc2c60a5b, 0x83005557, 0x82c4052b,
  0x82c40a95, 0xc3004b95, 0x82c406aa, 0x82c60ad5, 0x830026b5, 0xc2c404b6,
  0x83006a6e, 0x82c60a57, 0x82c40527, 0xc2fe56a6, 0x82c60d93, 0x82c405aa,
  0x83003b6a, 0xc2c6096d, 0x8300b4af, 0x82c404ae, 0x82c40a4d, 0xc3016d0d,
  0x82c40d25, 0x82c40d52, 0x83005dd4, 0xc2c60b6a, 0x82c6096d, 0x8300255b,
  0x82c4049b, 0xc3007a57, 0x82c40a4b, 0x82c40b25, 0x83015b25, 0xc2c406d4,
  0x82c60ada, 0x830138b6,
];

const DAY_MS = 86_400_000;
/** 음력 2000-01-01 = 양력 2000-02-05 */
const ANCHOR_YEAR = 2000;
const ANCHOR_UTC = Date.UTC(2000, 1, 5);

function data(y: number): number {
  return DATA[y - LUNAR_MIN_YEAR];
}

/** 그 해 윤달 (없으면 0) */
export function leapMonthOf(y: number): number {
  if (y < LUNAR_MIN_YEAR || y > LUNAR_MAX_YEAR) return 0;
  return (data(y) >>> 12) & 0xf;
}

/** 음력 달 일수 (29·30). 윤달이 아닌데 leap=true 면 0 */
export function lunarMonthDays(y: number, m: number, leap = false): number {
  if (y < LUNAR_MIN_YEAR || y > LUNAR_MAX_YEAR || m < 1 || m > 12) return 0;
  const v = data(y);
  if (leap) return leapMonthOf(y) === m ? ((v >>> 16) & 1 ? 30 : 29) : 0;
  return (v >>> (12 - m)) & 1 ? 30 : 29;
}

function yearDays(y: number): number {
  return (data(y) >>> 17) & 0x1ff;
}

/** 음력 y년 1월 1일의 양력 (UTC ms) */
function newYearUtc(y: number): number {
  let ms = ANCHOR_UTC;
  if (y >= ANCHOR_YEAR) for (let k = ANCHOR_YEAR; k < y; k++) ms += yearDays(k) * DAY_MS;
  else for (let k = y; k < ANCHOR_YEAR; k++) ms -= yearDays(k) * DAY_MS;
  return ms;
}

export interface Ymd {
  y: number;
  m: number;
  d: number;
}

/** 음력 → 양력. 없는 날짜(30일 없는 작은달, 윤달 없는 달의 윤달 등)면 null */
export function lunarToSolar(y: number, m: number, d: number, leap = false): Ymd | null {
  const len = lunarMonthDays(y, m, leap);
  if (!len || !Number.isInteger(d) || d < 1 || d > len) return null;
  const lm = leapMonthOf(y);
  let days = 0;
  for (let k = 1; k < m; k++) days += lunarMonthDays(y, k);
  // 윤달은 본달 바로 뒤에 온다: 윤달 앞의 본달까지 지났으면 윤달 일수를 더한다
  if (lm && lm < m) days += lunarMonthDays(y, lm, true);
  if (leap) days += lunarMonthDays(y, m);
  const dt = new Date(newYearUtc(y) + (days + d - 1) * DAY_MS);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

/** 양력 → 음력 (범위 밖이면 null) */
export function solarToLunar(s: Ymd): (Ymd & { leap: boolean }) | null {
  const t = Date.UTC(s.y, s.m - 1, s.d);
  let y = s.y;
  if (t < newYearUtc(y)) y--;
  if (y < LUNAR_MIN_YEAR || y > LUNAR_MAX_YEAR) return null;
  let off = Math.round((t - newYearUtc(y)) / DAY_MS);
  const lm = leapMonthOf(y);
  for (let m = 1; m <= 12; m++) {
    for (const leap of m === lm ? [false, true] : [false]) {
      const len = lunarMonthDays(y, m, leap);
      if (off < len) return { y, m, d: off + 1, leap };
      off -= len;
    }
  }
  return null;
}
