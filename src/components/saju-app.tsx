"use client";

import { useEffect, useState } from "react";
import { SAJU_YEAR, calcSaju, isValidBirthInput, sajuYear, stemName, type BirthInput } from "@/lib/saju";
import { sajuSharePath } from "@/lib/saju-share";
import { leapMonthOf, lunarMonthDays, lunarToSolar, solarToLunar } from "@/lib/lunar";
import { addHistory, getProfile, saveProfile, track } from "@/lib/visitor";
import { SajuResult } from "@/components/saju-result";
import ShareButton from "@/components/share-button";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

interface Input {
  y: string;
  m: string;
  d: string;
  hh: string;
  mi: string;
}

function toBirth(v: Input): BirthInput {
  const known = v.hh !== "";
  return {
    y: Number(v.y),
    m: Number(v.m),
    d: Number(v.d),
    hh: known ? Number(v.hh) : null,
    mi: known ? Number(v.mi || 0) : null,
  };
}

/**
 * 무료 사주 계산기. 만세력 계산은 브라우저에서 끝나고 생년월일시는 서버로 가지 않는다.
 * maxYear 는 서버에서 받는다(브라우저 시계로 옵션을 만들면 hydration 이 어긋날 수 있다).
 */
export default function SajuApp({ maxYear }: { maxYear: number }) {
  const [v, setV] = useState<Input>({ y: "", m: "", d: "", hh: "", mi: "" });
  // 음력 생일이면 KASI 음력표로 양력을 구한 뒤 같은 만세력 계산을 한다
  const [lunar, setLunar] = useState(false);
  const [leap, setLeap] = useState(false);
  const [shown, setShown] = useState<BirthInput | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  // 저장해 둔 내 생일이 있으면 미리 채운다 (localStorage — 마운트 후에만 읽는다)
  useEffect(() => {
    const p = getProfile();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 저장소 값으로 한 번 채우는 초기화
    if (p) setV((x) => ({ ...x, y: String(p.y), m: String(p.m), d: String(p.d) }));
  }, []);

  const years: number[] = [];
  for (let y = maxYear; y >= 1930; y--) years.push(y);

  /** 양력↔음력을 바꾸면 이미 고른 날짜도 같은 날로 바꿔 준다 (저장된 양력 생일을 음력으로 잘못 읽지 않게) */
  function switchCalendar(toLunar: boolean) {
    if (toLunar === lunar) return;
    const y = Number(v.y);
    const m = Number(v.m);
    const d = Number(v.d);
    if (y && m && d) {
      if (toLunar) {
        const l = solarToLunar({ y, m, d });
        if (l) {
          setV({ ...v, y: String(l.y), m: String(l.m), d: String(l.d) });
          setLeap(l.leap);
        }
      } else {
        const sd = lunarToSolar(y, m, d, leap);
        if (sd) setV({ ...v, y: String(sd.y), m: String(sd.m), d: String(sd.d) });
      }
    }
    if (!toLunar) setLeap(false);
    setLunar(toLunar);
  }

  /** 음력 입력을 양력으로. 안 되는 이유가 있으면 문구를 돌려준다 */
  function fromLunar(b: BirthInput): BirthInput | string {
    if (!b.y || !b.m || !b.d) return "음력 생년월일을 정확히 골라줘";
    const lm = leapMonthOf(b.y);
    if (leap && lm !== b.m) {
      return `음력 ${b.y}년 ${b.m}월에는 윤달이 없어${lm ? ` (그해 윤달은 ${lm}월)` : " (그해는 윤달이 없는 해)"}`;
    }
    const len = lunarMonthDays(b.y, b.m, leap);
    if (b.d > len) return `음력 ${b.y}년 ${leap ? "윤" : ""}${b.m}월은 ${len}일까지야`;
    const s = lunarToSolar(b.y, b.m, b.d, leap);
    return s ? { ...b, ...s } : "음력 날짜를 바꿀 수 없어 (1929~2050년만 돼)";
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const raw = toBirth(v);
    const b = lunar ? fromLunar(raw) : raw;
    if (typeof b === "string") {
      setError(b);
      setShown(null);
      return;
    }
    if (!isValidBirthInput(b, maxYear)) {
      setError(lunar ? "양력으로 바꾸면 아직 오지 않은 날짜야" : "생년월일을 정확히 골라줘 (없는 날짜는 안 돼)");
      setShown(null);
      return;
    }
    setError("");
    setShown(b);
    setSaved(false);
    const s = calcSaju(b);
    const r = sajuYear(s, SAJU_YEAR);
    track("saju_calc", { hour_known: b.hh === null ? 0 : 1, stem: s.day.stem, lunar: lunar ? 1 : 0 });
    addHistory({
      kind: "saju",
      label: `${SAJU_YEAR} 신년 사주 ${r.score}점 (${stemName(s.day.stem)} · ${b.y}.${b.m}.${b.d})`,
      path: sajuSharePath(b),
    });
  }

  const cls =
    "min-w-0 flex-1 rounded-xl border-2 border-foreground/10 bg-white px-2 py-2 text-sm font-semibold";

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <fieldset className="flex flex-col gap-2 rounded-2xl border-2 border-foreground/10 bg-background p-3">
          <legend className="sr-only">생년월일</legend>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-foreground/60">생년월일</span>
            <div role="radiogroup" aria-label="양력·음력" className="flex rounded-xl bg-white p-0.5 text-xs font-bold">
              {[
                { value: false, label: "양력" },
                { value: true, label: "음력" },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  role="radio"
                  aria-checked={lunar === o.value}
                  onClick={() => switchCalendar(o.value)}
                  className={`min-h-11 rounded-lg px-4 ${lunar === o.value ? "bg-primary text-white" : "text-foreground/50"}`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select aria-label="출생연도" value={v.y} onChange={(e) => setV({ ...v, y: e.target.value })} className={cls}>
              <option value="">년</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <select aria-label="태어난 월" value={v.m} onChange={(e) => setV({ ...v, m: e.target.value })} className={cls}>
              <option value="">월</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}월
                </option>
              ))}
            </select>
            <select aria-label="태어난 일" value={v.d} onChange={(e) => setV({ ...v, d: e.target.value })} className={cls}>
              <option value="">일</option>
              {(lunar ? DAYS.slice(0, 30) : DAYS).map((d) => (
                <option key={d} value={d}>
                  {d}일
                </option>
              ))}
            </select>
          </div>
          {lunar && (
            <label className="flex min-h-11 items-center gap-1.5 text-xs font-semibold text-foreground/70">
              <input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} className="accent-primary" />
              윤달생이야
            </label>
          )}
          <span className="mt-1 text-xs font-extrabold text-foreground/60">태어난 시간 (선택)</span>
          <div className="flex items-center gap-2">
            <select aria-label="태어난 시" value={v.hh} onChange={(e) => setV({ ...v, hh: e.target.value })} className={cls}>
              <option value="">시간 모름</option>
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {h}시
                </option>
              ))}
            </select>
            <select
              aria-label="태어난 분"
              value={v.mi}
              disabled={v.hh === ""}
              onChange={(e) => setV({ ...v, mi: e.target.value })}
              className={`${cls} disabled:opacity-40`}
            >
              <option value="">분</option>
              {MINUTES.map((m) => (
                <option key={m} value={m}>
                  {String(m).padStart(2, "0")}분
                </option>
              ))}
            </select>
          </div>
          <p className="text-[11px] leading-relaxed text-foreground/45">
            음력은 한국천문연구원 음력표로 양력으로 바꿔서 계산해. 서머타임(1987·88년 등) 시기 출생 시각도 자동으로 보정해.
          </p>
        </fieldset>
        {error && <p className="text-xs font-semibold text-red-500">{error}</p>}
        <button
          type="submit"
          className="rounded-2xl bg-primary py-3.5 text-base font-bold text-white shadow-md transition active:scale-[0.98]"
        >
          내 사주·{SAJU_YEAR} 신년운세 보기 🧧
        </button>
      </form>

      {shown && (
        <div className="flex flex-col gap-3 rounded-3xl border-2 border-primary/20 bg-white p-4">
          <SajuResult birth={shown} />
          <ShareButton path={sajuSharePath(shown)} title={`내 ${SAJU_YEAR} 신년 사주`} where="saju" />
          <button
            type="button"
            onClick={() => {
              saveProfile({ y: shown.y, m: shown.m, d: shown.d });
              setSaved(true);
            }}
            className="rounded-2xl border-2 border-primary py-3 text-sm font-bold text-primary"
          >
            {saved ? "저장했어! 오늘의 운세에서 매일 볼 수 있어 ✅" : "내 생일 저장하고 매일 오늘의 운세 보기 ☀️"}
          </button>
        </div>
      )}
    </div>
  );
}
