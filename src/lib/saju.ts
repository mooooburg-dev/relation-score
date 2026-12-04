/**
 * 사주(만세력) 계산 엔진 + 신년 사주 점수 규칙.
 *
 * 만세력 규칙
 *  - 년주: 입춘(태양 황경 315°)이 지나야 해가 바뀐다. 설날이 아니다.
 *  - 월주: 12절(입춘·경칩·청명…·소한) 기준. 태어난 순간의 태양 황경으로 몇 번째 달인지 정한다.
 *    월간은 년간에서 정해진다(갑기년 병인월 시작, 을경년 무인월…).
 *  - 일주: 1900-01-01 갑술일 기준 60갑자 순환 (daily.ts 일진과 같은 식).
 *  - 시주: 한국 관행대로 동경 127.5° 기준(표준시 −30분)으로 자시=23:30~01:29.
 *    23:30 이후 출생은 다음 날 일주로 본다(통자시). 시간은 일간에서 정해진다(갑기일 갑자시 시작…).
 *  - 출생 시각 → UTC 변환은 Intl 의 Asia/Seoul 시간대 이력을 쓴다. 그래서 1954~61년(UTC+8:30)과
 *    서머타임(1948~51·1955~60·1987~88)이 자동으로 보정된다.
 *  - 태양 황경은 VSOP87 축약 급수(공개 절입 시각과 1분 안쪽으로 맞는 것을 확인). 절입 시각과 몇 분 차이로
 *    갈리는 출생은 경고를 띄운다.
 *
 * 신년 사주 점수(세운)는 띠 운세처럼 규칙으로 고정한다 — 같은 사주면 언제 봐도 같은 점수.
 *
 * 순수 함수만 둔다(클라이언트 계산기·서버 페이지·검증 스크립트가 함께 쓴다).
 * tti-rules 외에는 import 하지 않는다. 타입만 지우면 node 로 바로 돌아가는 문법만 쓴다.
 */
import { scoreTti, TTI_LIST, type Element, type Tti } from "./tti-rules";

// ---- 기본 표 ----

export const STEMS = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"] as const;
export const STEMS_HANJA = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
export const STEM_ELEMENT: Element[] = ["목", "목", "화", "화", "토", "토", "금", "금", "수", "수"];
export const BRANCHES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"] as const;
export const BRANCHES_HANJA = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;
export const BRANCH_ELEMENT: Element[] = TTI_LIST.map((t) => t.element);
/** 지지의 본기(本氣) 천간 — 지지의 십성은 본기로 본다 */
const BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];

export const ELEMENTS: Element[] = ["목", "화", "토", "금", "수"];
export const ELEMENT_HANJA: Record<Element, string> = { 목: "木", 화: "火", 토: "土", 금: "金", 수: "水" };
const GENERATES: Record<Element, Element> = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
const CONTROLS: Record<Element, Element> = { 목: "토", 토: "수", 수: "화", 화: "금", 금: "목" };

/** 일간 slug (URL 용) */
export const STEM_SLUGS = ["gap", "eul", "byeong", "jeong", "mu", "gi", "gyeong", "sin", "im", "gye"] as const;
export type StemSlug = (typeof STEM_SLUGS)[number];

export function isStemSlug(v: string): v is StemSlug {
  return (STEM_SLUGS as readonly string[]).includes(v);
}
export function stemOfSlug(s: StemSlug): number {
  return STEM_SLUGS.indexOf(s);
}

/** 일간 상징 한 줄 (계산기 결과·OG 공용) */
export const STEM_IMAGE = [
  "곧게 뻗는 큰 나무",
  "어디든 뿌리내리는 꽃과 덩굴",
  "모두를 비추는 태양",
  "어둠을 밝히는 등불",
  "든든한 큰 산",
  "곡식을 키우는 기름진 땅",
  "단단한 바위와 무쇠",
  "빛나는 보석과 칼날",
  "멀리 흐르는 바다와 큰 강",
  "땅을 적시는 비와 이슬",
] as const;

/** "갑목" (일간 이름) */
export function stemName(stem: number): string {
  return `${STEMS[stem]}${STEM_ELEMENT[stem]}`;
}
export function stemYinYang(stem: number): "양" | "음" {
  return stem % 2 === 0 ? "양" : "음";
}

export interface Pillar {
  stem: number;
  branch: number;
}

/** 60갑자 index → 기둥 */
export function pillarOf(i: number): Pillar {
  const n = ((i % 60) + 60) % 60;
  return { stem: n % 10, branch: n % 12 };
}
/** "정미" */
export function pillarName(p: Pillar): string {
  return `${STEMS[p.stem]}${BRANCHES[p.branch]}`;
}
export function pillarHanja(p: Pillar): string {
  return `${STEMS_HANJA[p.stem]}${BRANCHES_HANJA[p.branch]}`;
}
export function branchTti(branch: number): Tti {
  return TTI_LIST[branch].id;
}

/** 그 해(양력 연도)의 세운 기둥 — 입춘 이후 기준 */
export function yearPillar(year: number): Pillar {
  return { stem: (((year - 4) % 10) + 10) % 10, branch: (((year - 4) % 12) + 12) % 12 };
}

// ---- 천문 ----

const RAD = Math.PI / 180;

/** UTC ms → 율리우스일 */
function julianDay(ms: number): number {
  return ms / 86_400_000 + 2440587.5;
}

// VSOP87 지구 일심 황경 축약 급수 (Meeus 부록 III 앞쪽 항). [A, B, C] → A·cos(B + C·τ), 단위 1e-8 rad
// 저정밀식(오차 0.01° ≒ 15분)으로는 절입이 최대 12분 어긋나 이 급수를 쓴다.
const VSOP_L: [number, number, number][][] = [
  [
    [175347046, 0, 0], [3341656, 4.6692568, 6283.07585], [34894, 4.6261, 12566.1517],
    [3497, 2.7441, 5753.3849], [3418, 2.8289, 3.5231], [3136, 3.6277, 77713.7715],
    [2676, 4.4181, 7860.4194], [2343, 6.1352, 3930.2097], [1324, 0.7425, 11506.7698],
    [1273, 2.0371, 529.691], [1199, 1.1096, 1577.3435], [990, 5.233, 5884.927],
    [902, 2.045, 26.298], [857, 3.508, 398.149], [780, 1.179, 5223.694],
    [753, 2.533, 5507.553], [505, 4.583, 18849.228], [492, 4.205, 775.523],
    [357, 2.92, 0.067], [317, 5.849, 11790.629], [284, 1.899, 796.298],
    [271, 0.315, 10977.079], [243, 0.345, 5486.778], [206, 4.806, 2544.314],
    [205, 1.869, 5573.143], [202, 2.458, 6069.777], [156, 0.833, 213.299],
    [132, 3.411, 2942.463], [126, 1.083, 20.775], [115, 0.645, 0.98],
    [103, 0.636, 4694.003], [102, 0.976, 15720.839], [102, 4.267, 7.114],
    [99, 6.21, 2146.17], [98, 0.68, 155.42], [86, 5.98, 161000.69],
    [85, 1.3, 6275.96], [85, 3.67, 71430.7], [80, 1.81, 17260.15],
  ],
  [
    [628331966747, 0, 0], [206059, 2.678235, 6283.07585], [4303, 2.6351, 12566.1517],
    [425, 1.59, 3.523], [119, 5.796, 26.298], [109, 2.966, 1577.344],
    [93, 2.59, 18849.23], [72, 1.14, 529.69], [68, 1.87, 398.15],
    [67, 4.41, 5507.55], [59, 2.89, 5223.69], [56, 2.17, 155.42],
    [45, 0.4, 796.3], [36, 0.47, 775.52], [29, 2.65, 7.11],
    [21, 5.34, 0.98], [19, 1.85, 5486.78], [19, 4.97, 213.3],
    [17, 2.99, 6275.96], [16, 0.03, 2544.31],
  ],
  [
    [52919, 0, 0], [8720, 1.0721, 6283.0758], [309, 0.867, 12566.152],
    [27, 0.05, 3.52], [16, 5.19, 26.3], [16, 3.68, 155.42],
    [10, 0.76, 18849.23], [9, 2.06, 77713.77], [7, 0.83, 775.52], [5, 4.66, 1577.34],
  ],
  [[289, 5.844, 6283.076], [35, 0, 0], [17, 5.49, 12566.15], [3, 5.2, 155.42], [1, 4.72, 3.52]],
  [[114, 3.142, 0], [8, 4.13, 6283.08], [1, 3.84, 12566.15]],
  [[1, 3.14, 0]],
];

/** 태양의 겉보기 황경 (도). VSOP87 축약 + FK5 보정 + 장동 + 광행차. ΔT 는 약 69초로 둔다 */
export function sunLongitude(ms: number): number {
  const jde = julianDay(ms) + 69 / 86400;
  const T = (jde - 2451545) / 36525;
  const tau = T / 10;
  let L = 0;
  for (let k = VSOP_L.length - 1; k >= 0; k--) {
    const sum = VSOP_L[k].reduce((a, [A, B, C]) => a + A * Math.cos(B + C * tau), 0);
    L = L * tau + sum;
  }
  // 지구 일심 → 태양 지심 (+180°)
  let lon = (L / 1e8) / RAD + 180;
  // FK5 보정 (−0.09033″)
  lon -= 0.09033 / 3600;
  // 장동 (주요 4항)
  const omega = 125.04452 - 1934.136261 * T;
  const Ls = 280.4665 + 36000.7698 * T;
  const Lm = 218.3165 + 481267.8813 * T;
  const dpsi =
    -17.2 * Math.sin(omega * RAD) - 1.32 * Math.sin(2 * Ls * RAD) -
    0.23 * Math.sin(2 * Lm * RAD) + 0.21 * Math.sin(2 * omega * RAD);
  lon += dpsi / 3600;
  // 광행차 (거리는 근사)
  const M = 357.52911 + 35999.05029 * T;
  const R = 1.000140 - 0.016708 * Math.cos(M * RAD) - 0.000140 * Math.cos(2 * M * RAD);
  lon -= 20.4898 / 3600 / R;
  return ((lon % 360) + 360) % 360;
}

/** 태양 황경이 target 이 되는 시각(UTC ms). near 근처(±20일)에서 찾는다 */
export function solarTermTime(target: number, near: number): number {
  let t = near;
  for (let i = 0; i < 20; i++) {
    let diff = target - sunLongitude(t);
    diff = ((diff + 540) % 360) - 180;
    t += (diff / 360) * 365.2422 * 86_400_000;
    if (Math.abs(diff) < 1e-6) break;
  }
  return t;
}

/** UTC ms → "2월 4일 10시 46분" (KST) */
export function kstTimeLabel(ms: number): string {
  const d = new Date(ms + 9 * 3_600_000);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${d.getUTCHours()}시 ${d.getUTCMinutes()}분`;
}

/** 12절 이름 (월 순서: 인월 시작 입춘 … 축월 시작 소한) */
export const JEOL_NAMES = ["입춘", "경칩", "청명", "입하", "망종", "소서", "입추", "백로", "한로", "입동", "대설", "소한"];

/** 그 해 12절 절입 시각 (UTC ms). 소한은 다음 해 1월 */
export function jeolTimes(year: number): { name: string; ms: number; month: number }[] {
  return JEOL_NAMES.map((name, i) => {
    const lon = (315 + i * 30) % 360;
    // 입춘 2/4 무렵부터 30.4일 간격으로 대략 잡고 뉴턴법으로 맞춘다
    const guess = Date.UTC(year, 1, 4) + i * 30.44 * 86_400_000;
    return { name, ms: solarTermTime(lon, guess), month: i + 1 };
  });
}

// ---- 시간대 ----

const SEOUL = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
});

/** UTC ms 시점의 서울 벽시계와 UTC 의 차이(분) */
function seoulOffsetMin(ms: number): number {
  const p = Object.fromEntries(SEOUL.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  const wall = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour) % 24, Number(p.minute));
  return Math.round((wall - Math.floor(ms / 60_000) * 60_000) / 60_000);
}

/** 서울 벽시계 시각 → UTC ms (그 당시 시간대·서머타임 반영) */
export function seoulWallToUtc(y: number, m: number, d: number, hh: number, mm: number): number {
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  let ms = wall - 9 * 3_600_000;
  for (let i = 0; i < 3; i++) ms = wall - seoulOffsetMin(ms) * 60_000;
  return ms;
}

// ---- 사주 ----

export interface BirthInput {
  y: number;
  m: number;
  d: number;
  /** 출생 시각 (서울 벽시계). 모르면 null */
  hh: number | null;
  mi: number | null;
}

export function isValidBirthInput(b: BirthInput, maxYear: number): boolean {
  const int = Number.isInteger;
  if (!int(b.y) || !int(b.m) || !int(b.d)) return false;
  if (b.y < 1930 || b.y > maxYear || b.m < 1 || b.m > 12 || b.d < 1) return false;
  if (b.d > new Date(Date.UTC(b.y, b.m, 0)).getUTCDate()) return false;
  if (b.hh === null || b.mi === null) return b.hh === null && b.mi === null;
  return int(b.hh) && int(b.mi) && b.hh >= 0 && b.hh <= 23 && b.mi >= 0 && b.mi <= 59;
}

export interface Saju {
  input: BirthInput;
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null;
  /** 절입 시각과 가까워 년주·월주가 달라질 수 있음 (그 절기 이름) */
  nearJeol: string | null;
  /** 자시(평균태양시 23시, 지금 시계로 23:30) 이후 출생이라 다음 날 일주로 봤다 */
  nightRollover: boolean;
  /** 그 당시 서울 시계가 지금 표준시(UTC+9)와 달랐던 분 (서머타임 +60, 1954~61년 −30). 0 이면 보정 없음 */
  clockShiftMin: number;
}

const DAY_MS = 86_400_000;

/** 1900-01-01 = 갑술(10) */
function dayIndex(y: number, m: number, d: number): number {
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 1)) / DAY_MS);
  return 10 + days;
}

export function calcSaju(b: BirthInput): Saju {
  const known = b.hh !== null && b.mi !== null;
  // 절기 비교용 출생 순간. 시간을 모르면 그날 정오로 본다
  const ms = seoulWallToUtc(b.y, b.m, b.d, known ? b.hh! : 12, known ? b.mi! : 0);

  // 월: 태양 황경 315°(입춘)부터 30°씩 0=인월 … 11=축월
  const lon = sunLongitude(ms);
  const mIdx = Math.floor((((lon - 315) % 360) + 360) % 360 / 30);
  // 년: 1~2월인데 아직 자월·축월이면 입춘 전 → 전년도
  const sYear = b.m <= 2 && mIdx >= 10 ? b.y - 1 : b.y;
  const year = yearPillar(sYear);
  const monthStem = ((year.stem % 5) * 2 + 2 + mIdx) % 10;
  const month: Pillar = { stem: monthStem, branch: (mIdx + 2) % 12 };

  // 절입과 가까운지: 시간을 알면 ±10분(계산 오차 1분 안팎 + 만세력마다 다른 몇 분), 모르면 그날 안(±12시간)
  const near = known ? 10 * 60_000 : 12 * 3_600_000;
  const terms = [...jeolTimes(b.y - 1), ...jeolTimes(b.y)];
  const hit = terms.find((t) => Math.abs(t.ms - ms) <= near);

  // 일·시: 동경 127.5° 평균태양시(UTC+8:30) 기준. 23시 이후는 다음 날 자시
  let dayY = b.y;
  let dayM = b.m;
  let dayD = b.d;
  let hour: Pillar | null = null;
  let nightRollover = false;
  if (known) {
    const lmt = new Date(ms + 8.5 * 3_600_000);
    const h = lmt.getUTCHours();
    const base = h >= 23 ? new Date(ms + 8.5 * 3_600_000 + DAY_MS) : lmt;
    dayY = base.getUTCFullYear();
    dayM = base.getUTCMonth() + 1;
    dayD = base.getUTCDate();
    // 서머타임 보정으로 전날이 되는 경우는 자시 넘김이 아니다 — 23시(평균태양시) 이후만 표시
    nightRollover = h >= 23;
    const hb = Math.floor(((h + 1) % 24) / 2);
    const day = pillarOf(dayIndex(dayY, dayM, dayD));
    hour = { stem: ((day.stem % 5) * 2 + hb) % 10, branch: hb };
  }
  const day = pillarOf(dayIndex(dayY, dayM, dayD));

  const clockShiftMin = known ? seoulOffsetMin(ms) - 540 : 0;
  return { input: b, year, month, day, hour, nearJeol: hit ? hit.name : null, nightRollover, clockShiftMin };
}

export function sajuPillars(s: Saju): { label: string; pillar: Pillar | null }[] {
  return [
    { label: "시주", pillar: s.hour },
    { label: "일주", pillar: s.day },
    { label: "월주", pillar: s.month },
    { label: "년주", pillar: s.year },
  ];
}

// ---- 십성 ----

export type TenGod =
  | "비견" | "겁재" | "식신" | "상관" | "편재" | "정재" | "편관" | "정관" | "편인" | "정인";

export const TEN_GODS: TenGod[] = ["비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인"];

/** 일간 기준 대상 천간의 십성 */
export function tenGod(dayStem: number, other: number): TenGod {
  const me = STEM_ELEMENT[dayStem];
  const it = STEM_ELEMENT[other];
  const same = dayStem % 2 === other % 2;
  if (me === it) return same ? "비견" : "겁재";
  if (GENERATES[me] === it) return same ? "식신" : "상관";
  if (CONTROLS[me] === it) return same ? "편재" : "정재";
  if (CONTROLS[it] === me) return same ? "편관" : "정관";
  return same ? "편인" : "정인";
}
export function branchTenGod(dayStem: number, branch: number): TenGod {
  return tenGod(dayStem, BRANCH_MAIN_STEM[branch]);
}

export type TenGodGroup = "비겁" | "식상" | "재성" | "관성" | "인성";
export function tenGodGroup(g: TenGod): TenGodGroup {
  const i = TEN_GODS.indexOf(g);
  return (["비겁", "식상", "재성", "관성", "인성"] as const)[Math.floor(i / 2)];
}

/** 십성 한 줄 뜻 (화면 툴팁·본문 공통) */
export const TEN_GOD_DESC: Record<TenGod, string> = {
  비견: "나와 같은 기운. 자립심·동료·경쟁",
  겁재: "나와 닮았지만 다른 기운. 승부욕·동업·지출",
  식신: "내가 만들어 내는 기운. 재능·여유·먹을 복",
  상관: "내가 뿜어내는 기운. 표현력·창의·말",
  편재: "내가 다루는 큰 재물. 사업·투자·활동 무대",
  정재: "내가 다루는 바른 재물. 월급·저축·성실",
  편관: "나를 다그치는 기운. 도전·압박·결단",
  정관: "나를 바로 세우는 기운. 직장·명예·규칙",
  편인: "나를 돕는 특별한 기운. 직관·전문성·공부",
  정인: "나를 돕는 바른 기운. 배움·자격·윗사람 덕",
};

// ---- 오행 분포·신강약 ----

export interface ElementCount {
  element: Element;
  count: number;
}

export function elementCounts(s: Saju): ElementCount[] {
  const c: Record<Element, number> = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  for (const { pillar } of sajuPillars(s)) {
    if (!pillar) continue;
    c[STEM_ELEMENT[pillar.stem]]++;
    c[BRANCH_ELEMENT[pillar.branch]]++;
  }
  return ELEMENTS.map((element) => ({ element, count: c[element] }));
}

export type Strength = "신강" | "중화" | "신약";

/**
 * 간이 신강·신약 판정. 일간을 돕는 글자(같은 오행·나를 생하는 오행)에 점수를 주고
 * 월지(계절)는 두 배로 센다. 전문 감명의 억부·조후까지는 보지 않는다 — 화면에도 "간이"라고 쓴다.
 */
export function strength(s: Saju): { kind: Strength; support: number; total: number } {
  const me = STEM_ELEMENT[s.day.stem];
  const helps = (e: Element) => e === me || GENERATES[e] === me;
  const items: { e: Element; w: number }[] = [
    { e: STEM_ELEMENT[s.year.stem], w: 1 },
    { e: BRANCH_ELEMENT[s.year.branch], w: 1 },
    { e: STEM_ELEMENT[s.month.stem], w: 1 },
    { e: BRANCH_ELEMENT[s.month.branch], w: 2 },
    { e: BRANCH_ELEMENT[s.day.branch], w: 1 },
  ];
  if (s.hour) {
    items.push({ e: STEM_ELEMENT[s.hour.stem], w: 1 }, { e: BRANCH_ELEMENT[s.hour.branch], w: 1 });
  }
  const total = items.reduce((a, x) => a + x.w, 0);
  const support = items.filter((x) => helps(x.e)).reduce((a, x) => a + x.w, 0);
  const ratio = support / total;
  return { kind: ratio >= 0.55 ? "신강" : ratio <= 0.35 ? "신약" : "중화", support, total };
}

// ---- 세운(신년) 점수 ----

/** 세운 천간 십성의 기본점 — 일반적인 길흉 경향 */
const GOD_BASE: Record<TenGod, number> = {
  정인: 78, 편인: 70, 비견: 72, 겁재: 64, 식신: 80, 상관: 68, 정재: 80, 편재: 76, 정관: 78, 편관: 64,
};

/** 세운 일반 운: 일간만으로 정해지는 점수 (일간별 페이지용) */
export function stemYearScore(dayStem: number, year: number): { god: TenGod; score: number } {
  const y = yearPillar(year);
  const god = tenGod(dayStem, y.stem);
  // 세운 지지(본기)가 일간을 돕는지도 조금 본다
  const me = STEM_ELEMENT[dayStem];
  const be = BRANCH_ELEMENT[y.branch];
  const adj = be === me || GENERATES[be] === me ? 3 : CONTROLS[be] === me ? -3 : 0;
  return { god, score: GOD_BASE[god] + adj };
}

export interface SajuYearFactor {
  name: string;
  delta: number;
  desc: string;
}

export interface SajuYear {
  year: number;
  pillar: Pillar;
  god: TenGod;
  branchGod: TenGod;
  score: number;
  factors: SajuYearFactor[];
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** "정재야" / "상관이야" — 받침 유무로 서술격 조사 고르기 */
export function iya(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return word + (code >= 0 && code % 28 !== 0 ? "이야" : "야");
}

/** 내 사주 × 그 해(세운) 점수 */
export function sajuYear(s: Saju, year: number): SajuYear {
  const y = yearPillar(year);
  const base = stemYearScore(s.day.stem, year);
  const factors: SajuYearFactor[] = [
    {
      name: `세운 천간 ${STEMS[y.stem]}${STEM_ELEMENT[y.stem]} = ${base.god}`,
      delta: base.score - 70,
      desc: `${year}년의 하늘 기운(${STEMS_HANJA[y.stem]})이 내 일간에게 ${iya(base.god)}. ${TEN_GOD_DESC[base.god]}.`,
    },
  ];

  // 신강·신약에 따라 같은 십성도 반갑거나 부담스럽다 (억부)
  const st = strength(s);
  const grp = tenGodGroup(base.god);
  const helps = grp === "비겁" || grp === "인성";
  let adj = 0;
  if (st.kind === "신약") adj = helps ? 6 : -3;
  else if (st.kind === "신강") adj = helps ? -4 : 5;
  if (adj) {
    factors.push({
      name: `${st.kind} 사주 × ${grp}`,
      delta: adj,
      desc:
        st.kind === "신약"
          ? helps
            ? "기운이 약한 편인 사주에 힘을 보태 주는 해라 더 반가워."
            : "기운이 약한 편인데 써야 할 힘이 늘어나는 해라 체력 안배가 중요해."
          : helps
            ? "이미 기운이 센 편이라 같은 힘이 더해지면 고집이 세지기 쉬워."
            : "기운이 넉넉한 사주라 바깥으로 쓰는 힘(재물·일·표현)이 오히려 잘 풀려.",
    });
  }

  // 일지(배우자 자리·생활 터전)와 세운 지지의 관계 — 띠 궁합 규칙을 그대로 쓴다
  const rel = scoreTti(branchTti(s.day.branch), branchTti(y.branch));
  const relAdj = Math.round((rel.score - 70) / 3);
  if (relAdj) {
    factors.push({
      name: `일지 ${BRANCHES[s.day.branch]} × 세운 ${BRANCHES[y.branch]} (${rel.factors[0].name})`,
      delta: relAdj,
      desc:
        relAdj > 0
          ? "생활 터전과 가까운 관계를 뜻하는 일지가 그 해와 손을 잡아 일상이 편안해."
          : "생활 터전을 뜻하는 일지가 그 해와 부딪혀 이사·관계 변화 같은 움직임이 생기기 쉬워.",
    });
  }

  const score = clamp(base.score + adj + relAdj, 40, 96);
  factors.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  return { year, pillar: y, god: base.god, branchGod: branchTenGod(s.day.stem, y.branch), score, factors };
}

// ---- 월운 (절기 월) ----

/** 그 해 절기 n월(1=인월)의 월주 */
export function monthPillarOf(year: number, month: number): Pillar {
  const y = yearPillar(year);
  return { stem: ((y.stem % 5) * 2 + 2 + month - 1) % 10, branch: (month + 1) % 12 };
}

/** 일간 × 그 달 월주 점수 (일간별 페이지·계산기 공통) */
export function stemMonthScore(dayStem: number, year: number, month: number): { god: TenGod; score: number } {
  const p = monthPillarOf(year, month);
  const god = tenGod(dayStem, p.stem);
  const me = STEM_ELEMENT[dayStem];
  const be = BRANCH_ELEMENT[p.branch];
  const adj = be === me ? 2 : GENERATES[be] === me ? 3 : CONTROLS[be] === me ? -4 : GENERATES[me] === be ? -1 : 0;
  return { god, score: GOD_BASE[god] + adj };
}

// ---- 표시용 ----

export function sajuScoreLabel(score: number): string {
  if (score >= 86) return "크게 열리는 해";
  if (score >= 78) return "순풍이 부는 해";
  if (score >= 70) return "무난하게 흐르는 해";
  if (score >= 62) return "다지고 가는 해";
  return "속도를 조절할 해";
}

export function sajuScoreEmoji(score: number): string {
  return score >= 78 ? "🔥" : score >= 66 ? "💛" : "💧";
}

/** 부족한 오행을 채우는 색 */
export const ELEMENT_COLOR: Record<Element, string> = {
  목: "초록·청록",
  화: "빨강·주황",
  토: "노랑·베이지",
  금: "흰색·은색",
  수: "검정·네이비",
};

/** 오행 칩 색 (Tailwind 클래스) */
export const ELEMENT_CLASS: Record<Element, string> = {
  목: "bg-emerald-100 text-emerald-800",
  화: "bg-rose-100 text-rose-800",
  토: "bg-amber-100 text-amber-800",
  금: "bg-slate-100 text-slate-700",
  수: "bg-sky-100 text-sky-800",
};

// ---- 경로 ----

export const SAJU_PATH = "/saju";
export const SAJU_YEAR = 2027;
export function sajuStemPath(year: number, stem: number): string {
  return `/saju/${year}/${STEM_SLUGS[stem]}`;
}
