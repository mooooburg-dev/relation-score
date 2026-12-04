#!/usr/bin/env node
/**
 * 만세력·신년운세 규칙 회귀 검증.
 *
 *   npm run verify-saju
 *
 * saju.ts(절기·사주 계산)와 zodiac-fortune.ts(목성·토성 트랜짓)를 바꿨다면 반드시 돌린다.
 * 기대값 출처
 *  - 절입 시각: 한국천문연구원 월력요항·일본 국립천문대 역서 (KST, 분 단위)
 *  - 일진: 1900-01-01 갑술일, 2000-01-01 무오일 (만세력 공통 기준점)
 *  - 서울 시간대 이력: 1988 서머타임(UTC+10), 1954~61 표준시 UTC+8:30
 *  - 음력: 설날·추석·윤달 공개 날짜, 그리고 모든 음력 초하루가 천문 계산한 합삭(KST 날짜)과 같은지
 * 하나라도 틀리면 exit 1.
 */
import * as S from "../src/lib/saju.ts";
import * as Z from "../src/lib/zodiac-fortune.ts";
import * as L from "../src/lib/lunar.ts";
import * as B from "../src/lib/born-year.ts";

let fail = 0;
function check(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fail++;
  console.log(`${ok ? "✅" : "❌"} ${name}${ok ? "" : ` — 기대 ${JSON.stringify(want)}, 실제 ${JSON.stringify(got)}`}`);
}

// ---- 절입 시각: 공개 값과 ±1분 ----
const kst = (ms) => new Date(ms + 9 * 3_600_000).toISOString().slice(0, 16).replace("T", " ");
const TERMS = [
  ["2024 입춘", 315, [2024, 2, 4], "2024-02-04 17:27"],
  ["2025 입춘", 315, [2025, 2, 3], "2025-02-03 23:10"],
  ["2026 입춘", 315, [2026, 2, 4], "2026-02-04 05:02"],
  ["2027 입춘", 315, [2027, 2, 4], "2027-02-04 10:46"],
  ["2024 동지", 270, [2024, 12, 21], "2024-12-21 18:20"],
  ["2025 춘분", 0, [2025, 3, 20], "2025-03-20 18:01"],
  ["2023 하지", 90, [2023, 6, 21], "2023-06-21 23:57"],
];
for (const [name, lon, [y, m, d], want] of TERMS) {
  const ms = S.solarTermTime(lon, Date.UTC(y, m - 1, d));
  const diff = Math.abs(ms - Date.parse(`${want.replace(" ", "T")}:00+09:00`)) / 60_000;
  const ok = diff <= 1.5;
  if (!ok) fail++;
  console.log(`${ok ? "✅" : "❌"} ${name} ${kst(ms)} (공개 ${want}, 차이 ${diff.toFixed(1)}분)`);
}

// ---- 사주 기둥 [시, 일, 월, 년] ----
const pillars = (b) => S.sajuPillars(S.calcSaju(b)).map((p) => (p.pillar ? S.pillarName(p.pillar) : "--"));
check("2000-01-01 12:00 (기묘년 병자월 무오일 무오시)", pillars({ y: 2000, m: 1, d: 1, hh: 12, mi: 0 }), ["무오", "무오", "병자", "기묘"]);
check("2027-02-04 11:00 입춘 뒤 → 정미년 임인월", pillars({ y: 2027, m: 2, d: 4, hh: 11, mi: 0 }).slice(2), ["임인", "정미"]);
check("2027-02-04 10:00 입춘 전 → 병오년 신축월", pillars({ y: 2027, m: 2, d: 4, hh: 10, mi: 0 }).slice(2), ["신축", "병오"]);
check("시간 모름 → 시주 없음", pillars({ y: 2027, m: 1, d: 15, hh: null, mi: null })[0], "--");
check("1990-05-15 14:30 (경오년 신사월 경진일 계미시)", pillars({ y: 1990, m: 5, d: 15, hh: 14, mi: 30 }), ["계미", "경진", "신사", "경오"]);
check(
  "23:40 출생은 다음 날 00:30 과 같은 일주·시주 (통자시)",
  pillars({ y: 2026, m: 12, d: 4, hh: 23, mi: 40 }),
  pillars({ y: 2026, m: 12, d: 5, hh: 0, mi: 30 }),
);
check("01:20 자시 / 01:40 축시", [pillars({ y: 2026, m: 12, d: 5, hh: 1, mi: 20 })[0], pillars({ y: 2026, m: 12, d: 5, hh: 1, mi: 40 })[0]], ["임자", "계축"]);

// ---- 시간대 이력 ----
check("1988-07-01 12:00 서머타임 → 02:00Z", new Date(S.seoulWallToUtc(1988, 7, 1, 12, 0)).toISOString(), "1988-07-01T02:00:00.000Z");
check("1975-07-01 12:00 → 03:00Z", new Date(S.seoulWallToUtc(1975, 7, 1, 12, 0)).toISOString(), "1975-07-01T03:00:00.000Z");
const dst = S.calcSaju({ y: 1988, m: 7, d: 2, hh: 0, mi: 20 });
check("1988-07-02 00:20 서머타임 → 전날 해시, 자시 넘김 표시 없음", [S.pillarName(dst.hour), dst.nightRollover, dst.clockShiftMin], ["신해", false, 60]);
const old = S.calcSaju({ y: 1958, m: 3, d: 1, hh: 23, mi: 10 });
check("1958-03-01 23:10 (UTC+8:30) → 다음 날 자시", [old.nightRollover, old.clockShiftMin], [true, -30]);

// ---- 세운 십성 (2027 丁) ----
check(
  "2027 일간별 십성",
  S.STEM_SLUGS.map((_, i) => S.stemYearScore(i, 2027).god),
  ["상관", "식신", "겁재", "비견", "정인", "편인", "정관", "편관", "정재", "편재"],
);
check(
  "2027 절기 월주",
  Array.from({ length: 12 }, (_, i) => S.pillarName(S.monthPillarOf(2027, i + 1))),
  ["임인", "계묘", "갑진", "을사", "병오", "정미", "무신", "기유", "경술", "신해", "임자", "계축"],
);

// ---- 별자리 트랜짓 ----
const leo = Z.zodiacFortuneScore(2027, "leo");
check("사자자리 목성 하우스 (상반기 1, 하반기 2)", leo.jupiterHouses.map((j) => j.house), [1, 2]);
check("천칭자리 토성 7하우스 오포지션", [Z.zodiacFortuneScore(2027, "libra").saturnHouse, Z.zodiacFortuneScore(2027, "libra").saturnAspect], [7, "오포지션(180°)"]);

// ---- 음력 ----
const ymd = (x) => (x ? `${x.y}-${String(x.m).padStart(2, "0")}-${String(x.d).padStart(2, "0")}` : "null");
for (const [y, want] of [
  [1990, "1990-01-27"], [2000, "2000-02-05"], [2010, "2010-02-14"], [2017, "2017-01-28"], [2020, "2020-01-25"],
  [2023, "2023-01-22"], [2024, "2024-02-10"], [2025, "2025-01-29"], [2026, "2026-02-17"], [2027, "2027-02-07"],
]) check(`${y} 설날`, ymd(L.lunarToSolar(y, 1, 1)), want);
check("2024 추석", ymd(L.lunarToSolar(2024, 8, 15)), "2024-09-17");
check("2025 추석", ymd(L.lunarToSolar(2025, 8, 15)), "2025-10-06");
check("윤달 2012·2017·2020·2023·2025", [2012, 2017, 2020, 2023, 2025].map(L.leapMonthOf), [3, 5, 4, 2, 6]);
check("2023 윤2월 1일", ymd(L.lunarToSolar(2023, 2, 1, true)), "2023-03-22");
check("윤달 없는 달의 윤달은 null", L.lunarToSolar(2024, 2, 1, true), null);

let roundTrip = 0;
for (let t = Date.UTC(1929, 2, 1); t < Date.UTC(2050, 10, 1); t += 86_400_000) {
  const dt = new Date(t);
  const s = { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  const l = L.solarToLunar(s);
  if (ymd(l && L.lunarToSolar(l.y, l.m, l.d, l.leap)) !== ymd(s)) roundTrip++;
}
check("양력→음력→양력 왕복 실패 (1929~2050 매일)", roundTrip, 0);

// 달 황경: Meeus 47장 주요 24항 (약 0.1°, 합삭 시각 오차 10분 안팎)
const RAD = Math.PI / 180;
function moonLon(ms) {
  const T = ((ms - Date.UTC(2000, 0, 1, 12)) / 86_400_000 + 69 / 86400) / 36525;
  const Lp = 218.3164477 + 481267.88123421 * T;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T;
  const F = 93.272095 + 483202.0175233 * T;
  const s = (a) => Math.sin(a * RAD);
  const t =
    6.288774 * s(Mp) + 1.274027 * s(2 * D - Mp) + 0.658314 * s(2 * D) + 0.213618 * s(2 * Mp) -
    0.185116 * s(M) - 0.114332 * s(2 * F) + 0.058793 * s(2 * D - 2 * Mp) + 0.057066 * s(2 * D - M - Mp) +
    0.053322 * s(2 * D + Mp) + 0.045758 * s(2 * D - M) - 0.040923 * s(M - Mp) - 0.03472 * s(D) -
    0.030383 * s(M + Mp) + 0.015327 * s(2 * D - 2 * F) - 0.012528 * s(Mp + 2 * F) + 0.01098 * s(Mp - 2 * F) +
    0.010675 * s(4 * D - Mp) + 0.010034 * s(3 * Mp) + 0.008548 * s(4 * D - 2 * Mp) - 0.007888 * s(2 * D + M - Mp) -
    0.006766 * s(2 * D + M) - 0.005163 * s(D - Mp) + 0.004987 * s(D + M) + 0.004036 * s(2 * D - M + Mp);
  return (((Lp + t - 0.00478 * s(125.04 - 1934.136 * T)) % 360) + 360) % 360;
}
function newMoonNear(ms) {
  let t = ms;
  for (let i = 0; i < 30; i++) {
    const e = ((moonLon(t) - S.sunLongitude(t) + 540) % 360) - 180;
    t -= (e / 12.19) * 86_400_000;
    if (Math.abs(e) < 1e-5) break;
  }
  return t;
}
let months = 0;
const offDays = [];
for (let y = 1930; y <= 2050; y++) {
  const lm = L.leapMonthOf(y);
  for (let m = 1; m <= 12; m++) {
    for (const leap of m === lm ? [false, true] : [false]) {
      const s = L.lunarToSolar(y, m, 1, leap);
      const nm = newMoonNear(Date.UTC(s.y, s.m - 1, s.d, 3));
      // 1954-03-21 ~ 1961-08-09 한국 표준시는 UTC+8:30
      const off = nm >= Date.UTC(1954, 2, 20, 15) && nm < Date.UTC(1961, 7, 9, 15) ? 8.5 : 9;
      const local = new Date(nm + off * 3_600_000);
      months++;
      if (ymd({ y: local.getUTCFullYear(), m: local.getUTCMonth() + 1, d: local.getUTCDate() }) !== ymd(s)) offDays.push(`${y}.${leap ? "윤" : ""}${m}`);
    }
  }
}
check(`음력 초하루 = 합삭 날짜 (${months}개월)`, offDays, []);

// ---- 출생연도 납음 ----
check(
  "납음 1984·1990·2027·1988·2000·1999·2024·1966·1970",
  [1984, 1990, 2027, 1988, 2000, 1999, 2024, 1966, 1970].map((y) => B.nayinOf(y).name),
  ["해중금", "노방토", "천하수", "대림목", "백랍금", "성두토", "복등화", "천하수", "차천금"],
);
const b90 = B.bornYearInfo(1990, 2027);
check("1990년생 2027: 경오년 흰 말띠 백말띠 만37 정관", [b90.ganji, b90.colorTti, b90.colorTtiHanja, b90.age, b90.stemGod], ["경오년", "흰 말띠", "백말띠", 37, "정관"]);

console.log(fail ? `\n❌ ${fail}건 실패` : "\n✅ 전부 통과");
process.exit(fail ? 1 : 0);
