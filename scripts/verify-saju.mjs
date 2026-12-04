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
 * 하나라도 틀리면 exit 1.
 */
import * as S from "../src/lib/saju.ts";
import * as Z from "../src/lib/zodiac-fortune.ts";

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

console.log(fail ? `\n❌ ${fail}건 실패` : "\n✅ 전부 통과");
process.exit(fail ? 1 : 0);
