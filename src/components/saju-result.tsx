// 사주 계산 결과. 훅이 없어 계산기(클라이언트)와 공유 페이지(서버) 양쪽에서 쓴다.
// 본문 JSON 을 import 하지 않는다 — 점수는 규칙에서, 일간 풀이는 일간별 페이지 링크로 넘긴다.
import Link from "next/link";
import {
  BRANCHES,
  BRANCHES_HANJA,
  BRANCH_ELEMENT,
  ELEMENT_CLASS,
  ELEMENT_COLOR,
  ELEMENT_HANJA,
  SAJU_YEAR,
  STEMS,
  STEMS_HANJA,
  STEM_ELEMENT,
  STEM_IMAGE,
  TEN_GOD_DESC,
  branchTenGod,
  branchTti,
  calcSaju,
  elementCounts,
  pillarHanja,
  pillarName,
  sajuPillars,
  sajuScoreEmoji,
  sajuScoreLabel,
  sajuStemPath,
  sajuYear,
  stemMonthScore,
  stemName,
  stemYinYang,
  strength,
  tenGod,
  type BirthInput,
} from "@/lib/saju";
import { fortunePath } from "@/lib/fortune";
import { ttiInfo, ttiName } from "@/lib/tti";
import { zodiacOf } from "@/lib/zodiac-rules";
import { zodiacInfo, zodiacName } from "@/lib/zodiac";
import { zodiacFortunePath } from "@/lib/zodiac-fortune";
import { solarToLunar } from "@/lib/lunar";

const pad = (n: number) => String(n).padStart(2, "0");

export function birthLabel(b: BirthInput): string {
  return `${b.y}.${b.m}.${b.d}${b.hh === null ? " (시간 모름)" : ` ${pad(b.hh)}:${pad(b.mi!)}`}`;
}

function Char({ hanja, ko, element, god }: { hanja: string; ko: string; element: keyof typeof ELEMENT_CLASS; god: string }) {
  return (
    <span className={`flex flex-col items-center rounded-xl py-1.5 ${ELEMENT_CLASS[element]}`}>
      <span className="text-[10px] font-bold opacity-70">{god}</span>
      <span className="text-2xl font-extrabold leading-tight">{hanja}</span>
      <span className="text-[11px] font-bold">
        {ko}
        {element}
      </span>
    </span>
  );
}

export function SajuResult({ birth }: { birth: BirthInput }) {
  const s = calcSaju(birth);
  const me = s.day.stem;
  const lunarDate = solarToLunar(birth);
  const year = sajuYear(s, SAJU_YEAR);
  const counts = elementCounts(s);
  const max = Math.max(...counts.map((c) => c.count), 1);
  const missing = counts.filter((c) => c.count === 0).map((c) => c.element);
  const weakest = [...counts].sort((a, b) => a.count - b.count)[0].element;
  const st = strength(s);
  const tti = branchTti(s.year.branch);
  const zodiac = zodiacOf(birth.m, birth.d);
  const months = Array.from({ length: 12 }, (_, i) => ({ m: i + 1, ...stemMonthScore(me, SAJU_YEAR, i + 1) }));
  const best = [...months].sort((a, b) => b.score - a.score || a.m - b.m).slice(0, 3).sort((a, b) => a.m - b.m);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-xs font-bold text-foreground/50">
        양력 {birthLabel(birth)}
        {lunarDate && ` · 음력 ${lunarDate.y}.${lunarDate.leap ? "윤" : ""}${lunarDate.m}.${lunarDate.d}`}
      </p>

      {/* 사주팔자 표 */}
      <div>
        <h3 className="mb-2 text-sm font-extrabold">내 사주팔자 (四柱八字)</h3>
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {sajuPillars(s).map(({ label, pillar }) => (
            <div key={label} className="flex min-w-0 flex-col gap-1.5">
              <span className="text-[11px] font-bold text-foreground/50">{label}</span>
              {pillar ? (
                <>
                  <Char
                    hanja={STEMS_HANJA[pillar.stem]}
                    ko={STEMS[pillar.stem]}
                    element={STEM_ELEMENT[pillar.stem]}
                    god={label === "일주" ? "나(일간)" : tenGod(me, pillar.stem)}
                  />
                  <Char
                    hanja={BRANCHES_HANJA[pillar.branch]}
                    ko={BRANCHES[pillar.branch]}
                    element={BRANCH_ELEMENT[pillar.branch]}
                    god={branchTenGod(me, pillar.branch)}
                  />
                  <span className="text-[11px] text-foreground/50">{pillarName(pillar)}</span>
                </>
              ) : (
                <span className="flex flex-1 items-center justify-center rounded-xl bg-background py-6 text-xs text-foreground/40">
                  시간
                  <br />
                  모름
                </span>
              )}
            </div>
          ))}
        </div>
        <ul className="mt-2 flex flex-col gap-1 text-[11px] leading-relaxed text-foreground/50">
          {s.nearJeol && (
            <li>
              ⚠️ {s.nearJeol} 절입 시각과 아주 가까워. 만세력마다 몇 분 차이로 {s.nearJeol === "입춘" ? "년주·" : ""}월주가 달라질 수 있어.
            </li>
          )}
          {s.clockShiftMin > 0 && (
            <li>🕐 서머타임 시행 기간 출생이라 시계를 {s.clockShiftMin}분 늦춰 표준시로 계산했어.</li>
          )}
          {s.clockShiftMin < 0 && (
            <li>🕐 그 시절 표준시(UTC+8:30) 기준 시각이라 지금 시계와 {-s.clockShiftMin}분 차이를 반영했어.</li>
          )}
          {s.nightRollover && <li>🌙 자시(子時)가 시작된 뒤(지금 시계로 밤 11시 30분 무렵 이후) 태어나 다음 날 일주로 봤어.</li>}
          {birth.hh === null && <li>⏰ 태어난 시간을 모르면 시주 없이 여섯 글자로 봐. 일간·신년운은 그대로 볼 수 있어.</li>}
        </ul>
      </div>

      {/* 일간 */}
      <Link
        href={sajuStemPath(SAJU_YEAR, me)}
        className="flex items-center gap-3 rounded-2xl border-2 border-foreground/10 bg-background p-3 transition hover:border-primary/50"
      >
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl font-extrabold ${ELEMENT_CLASS[STEM_ELEMENT[me]]}`}>
          {STEMS_HANJA[me]}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs font-bold text-foreground/50">나를 뜻하는 글자 · 일간</span>
          <span className="text-sm font-extrabold">
            {stemName(me)} ({STEMS_HANJA[me]}
            {ELEMENT_HANJA[STEM_ELEMENT[me]]}) · {stemYinYang(me)}의 {STEM_ELEMENT[me]}
          </span>
          <span className="text-xs text-foreground/60">{STEM_IMAGE[me]} 같은 사람</span>
        </span>
        <span className="shrink-0 text-xs font-bold text-primary">풀이 →</span>
      </Link>

      {/* 오행 */}
      <div className="rounded-2xl bg-background p-3">
        <h3 className="mb-2 text-sm font-extrabold">오행 분포</h3>
        <ul className="flex flex-col gap-1.5">
          {counts.map((c) => (
            <li key={c.element} className="flex items-center gap-2 text-xs">
              <span className={`w-12 shrink-0 rounded-md py-0.5 text-center font-bold ${ELEMENT_CLASS[c.element]}`}>
                {c.element}({ELEMENT_HANJA[c.element]})
              </span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-primary/10">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(c.count / max) * 100}%` }} />
              </span>
              <span className="w-6 shrink-0 text-right font-bold">{c.count}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs leading-relaxed text-foreground/70">
          {missing.length
            ? `${missing.join("·")} 기운이 비어 있어. `
            : `다섯 기운이 모두 들어 있어 균형이 좋은 편이야. `}
          {st.kind === "신강"
            ? "일간을 돕는 글자가 많은 신강(身强) 사주라 밀고 나가는 힘이 세."
            : st.kind === "신약"
              ? "일간을 돕는 글자가 적은 신약(身弱) 사주라 사람·배움의 도움을 받을 때 힘이 나."
              : "일간을 돕는 힘과 쓰는 힘이 비슷한 중화(中和)에 가까워."}{" "}
          부족한 {weakest}의 기운은 <b>{ELEMENT_COLOR[weakest]}</b> 계열 색으로 채워 봐.
        </p>
        <p className="mt-1 text-[11px] text-foreground/40">
          신강·신약은 월지(계절)를 두 배로 센 간이 판정이야. 지장간·조후까지 보는 전문 감명과는 다를 수 있어.
        </p>
      </div>

      {/* 2027 신년 사주 */}
      <div className="rounded-2xl border-2 border-primary/20 p-4">
        <h3 className="text-center text-sm font-extrabold">
          {SAJU_YEAR} 신년 사주 · {pillarName(year.pillar)}년({pillarHanja(year.pillar)})
        </h3>
        <div className="mt-2 flex flex-col items-center gap-1">
          <span className="text-6xl font-extrabold leading-none text-primary">
            {year.score}
            <span className="ml-1 text-base text-foreground/50">/ 100</span>
          </span>
          <span className="text-sm font-bold">
            {sajuScoreEmoji(year.score)} {sajuScoreLabel(year.score)}
          </span>
        </div>
        <p className="mt-3 rounded-xl bg-primary/5 px-3 py-2 text-xs leading-relaxed">
          <b className="text-primary">{year.god}운의 해</b> · {TEN_GOD_DESC[year.god]}
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {year.factors.map((f) => (
            <li key={f.name} className="flex gap-2">
              <span
                className={`mt-0.5 w-9 shrink-0 rounded-md py-0.5 text-center text-[11px] font-extrabold ${
                  f.delta > 0 ? "bg-primary/10 text-primary" : "bg-foreground/5 text-foreground/50"
                }`}
              >
                {f.delta > 0 ? `+${f.delta}` : f.delta}
              </span>
              <span className="flex flex-col">
                <span className="text-xs font-bold">{f.name}</span>
                <span className="text-xs leading-relaxed text-foreground/65">{f.desc}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs font-bold">{SAJU_YEAR}년 월별 흐름 (절기 월)</p>
        <ol className="mt-1.5 grid grid-cols-6 gap-1 text-center">
          {months.map((x) => (
            <li key={x.m} className={`rounded-lg py-1 ${best.some((b) => b.m === x.m) ? "bg-primary/15" : "bg-background"}`}>
              <span className="block text-[10px] font-bold text-foreground/50">{x.m}월</span>
              <span className="block text-xs font-extrabold text-primary">{x.score}</span>
            </li>
          ))}
        </ol>
        <p className="mt-1.5 text-[11px] text-foreground/50">
          좋은 달: {best.map((b) => `${b.m}월`).join("·")} — 1월은 입춘(2/4) 무렵부터 한 달이야.
        </p>
        <Link
          href={sajuStemPath(SAJU_YEAR, me)}
          className="mt-3 block rounded-xl bg-primary py-3 text-center text-sm font-bold text-white"
        >
          {stemName(me)} 일간 {SAJU_YEAR}년 운세 자세히 보기 →
        </Link>
      </div>

      {/* 다른 방식 */}
      <div className="grid grid-cols-2 gap-2 text-center">
        <Link href={fortunePath(SAJU_YEAR, tti)} className="rounded-2xl bg-background p-3 hover:text-primary">
          <span className="block text-2xl" aria-hidden>
            {ttiInfo(tti).emoji}
          </span>
          <span className="block text-xs font-extrabold">
            {SAJU_YEAR} {ttiName(tti)} 운세
          </span>
          <span className="block text-[10px] text-foreground/50">년주 기준 내 띠</span>
        </Link>
        <Link href={zodiacFortunePath(SAJU_YEAR, zodiac)} className="rounded-2xl bg-background p-3 hover:text-primary">
          <span className="block text-2xl" aria-hidden>
            {zodiacInfo(zodiac).symbol}
          </span>
          <span className="block text-xs font-extrabold">
            {SAJU_YEAR} {zodiacName(zodiac)} 운세
          </span>
          <span className="block text-[10px] text-foreground/50">생일 기준 내 별자리</span>
        </Link>
      </div>
    </div>
  );
}
