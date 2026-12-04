/**
 * 사주 공유 링크 코드. 생년월일·시각을 URL 에 그대로 남기지 않는다(base64url).
 * "YYYYMMDD|HHMM" 또는 시간을 모르면 "YYYYMMDD|-".
 */
import { decodeShare, encodeShare } from "./name-match";
import { isValidBirthInput, type BirthInput } from "./saju";

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

export function sajuSharePath(b: BirthInput): string {
  const date = `${b.y}${pad(b.m)}${pad(b.d)}`;
  const time = b.hh === null || b.mi === null ? "-" : `${pad(b.hh)}${pad(b.mi)}`;
  return `/saju/r/${encodeShare([date, time])}`;
}

export function decodeSajuShare(code: string, maxYear: number): BirthInput | null {
  const p = decodeShare(code, 2);
  if (!p) return null;
  const d = /^(\d{4})(\d{2})(\d{2})$/.exec(p[0]);
  const t = p[1] === "-" ? null : /^(\d{2})(\d{2})$/.exec(p[1]);
  if (!d || (p[1] !== "-" && !t)) return null;
  const b: BirthInput = {
    y: Number(d[1]),
    m: Number(d[2]),
    d: Number(d[3]),
    hh: t ? Number(t[1]) : null,
    mi: t ? Number(t[2]) : null,
  };
  return isValidBirthInput(b, maxYear) ? b : null;
}
