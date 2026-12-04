/**
 * 출생연도별 신년운세 규칙 — "1990년생 2027년 운세" 같은 검색에 답한다.
 *
 * 띠 운세(fortune.ts)는 같은 띠 여섯 해가 모두 같은 점수다. 출생연도 페이지는 그 위에
 * 출생연도만의 두 가지를 더한다.
 *  - 년간 십성: 그 해(2027 丁)의 천간이 내 출생연도 천간에게 어떤 십성인지 (같은 말띠라도 경오·임오가 다르다)
 *  - 납음오행: 60갑자를 두 해씩 묶은 30가지 납음(1990 경오 = 노방토)과 그 해 납음(2027 정미 = 천하수)의 상생·상극
 * 보정은 합쳐서 −5~+6 이다. 띠 총운을 뒤집지 않고 "같은 띠 안에서의 차이"를 보여 주는 정도로 둔다.
 *
 * tti-rules·saju 외에는 import 하지 않는다(서버·스크립트 공용).
 */
import { ttiOf, TTI_LIST, type Element, type Tti } from "./tti-rules";
import { STEMS, STEM_ELEMENT, BRANCHES, tenGod, type TenGod } from "./saju";

/** 60갑자 두 해씩 30 납음. index = floor(갑자번호 / 2) */
const NAYIN: [string, string, Element][] = [
  ["해중금", "海中金", "금"], ["노중화", "爐中火", "화"], ["대림목", "大林木", "목"], ["노방토", "路傍土", "토"],
  ["검봉금", "劍鋒金", "금"], ["산두화", "山頭火", "화"], ["간하수", "澗下水", "수"], ["성두토", "城頭土", "토"],
  ["백랍금", "白蠟金", "금"], ["양류목", "楊柳木", "목"], ["천중수", "泉中水", "수"], ["옥상토", "屋上土", "토"],
  ["벽력화", "霹靂火", "화"], ["송백목", "松柏木", "목"], ["장류수", "長流水", "수"], ["사중금", "沙中金", "금"],
  ["산하화", "山下火", "화"], ["평지목", "平地木", "목"], ["벽상토", "壁上土", "토"], ["금박금", "金箔金", "금"],
  ["복등화", "覆燈火", "화"], ["천하수", "天河水", "수"], ["대역토", "大驛土", "토"], ["차천금", "釵釧金", "금"],
  ["상자목", "桑柘木", "목"], ["대계수", "大溪水", "수"], ["사중토", "沙中土", "토"], ["천상화", "天上火", "화"],
  ["석류목", "石榴木", "목"], ["대해수", "大海水", "수"],
];

/** 받침 유무로 조사 고르기 — 괄호 속 오행 글자 기준 ("(수)가", "(금)이") */
function j(el: Element, withBatchim: string, without: string): string {
  const code = el.charCodeAt(0) - 0xac00;
  return code % 28 !== 0 ? withBatchim : without;
}

const GENERATES: Record<Element, Element> = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
const CONTROLS: Record<Element, Element> = { 목: "토", 토: "수", 수: "화", 화: "금", 금: "목" };

/** 출생연도 페이지를 여는 범위 (fortune-2027.json births 와 같다) */
export const BORN_MIN = 1948;
export const BORN_MAX = 2020;

export function isBornYear(y: number): boolean {
  return Number.isInteger(y) && y >= BORN_MIN && y <= BORN_MAX;
}

function gapjaIndex(year: number): number {
  return (((year - 4) % 60) + 60) % 60;
}

export interface Nayin {
  name: string;
  hanja: string;
  element: Element;
}
export function nayinOf(year: number): Nayin {
  const [name, hanja, element] = NAYIN[Math.floor(gapjaIndex(year) / 2)];
  return { name, hanja, element };
}

/** 천간 색 (띠 이름 앞에 붙는 관용 표현) */
const STEM_COLOR_NAME = ["청", "청", "적", "적", "황", "황", "백", "백", "흑", "흑"];
const STEM_COLOR_KO = ["푸른", "푸른", "붉은", "붉은", "황금", "황금", "흰", "흰", "검은", "검은"];

/** 생애 단계 — 그 해 만 나이(생일 지난 뒤) 기준 */
export function lifeStage(age: number): string {
  if (age < 8) return "유아·초등 입학 전후";
  if (age < 14) return "초등학생";
  if (age < 17) return "중학생";
  if (age < 20) return "고등학생·수험생";
  if (age < 25) return "대학생·사회 첫발";
  if (age < 30) return "20대 후반, 커리어 시작";
  if (age < 35) return "30대 초반, 결혼·커리어 정착";
  if (age < 40) return "30대 후반, 커리어 중반";
  if (age < 45) return "40대 초반, 일과 가정의 무게";
  if (age < 50) return "40대 후반, 중년의 전환점";
  if (age < 55) return "50대 초반, 다음 10년 준비";
  if (age < 60) return "50대 후반, 은퇴 준비";
  if (age < 65) return "60대 초반, 새 출발";
  if (age < 70) return "60대 후반, 여유와 건강";
  return "70대 이상, 건강과 가족";
}

export interface BornFactor {
  name: string;
  delta: number;
  desc: string;
}

export interface BornYearInfo {
  birthYear: number;
  year: number;
  tti: Tti;
  /** "경오년" */
  ganji: string;
  stem: number;
  /** "흰 말띠" */
  colorTti: string;
  /** "백말띠" — 관용 표현 */
  colorTtiHanja: string;
  /** 그 해 생일이 지난 뒤 만 나이 */
  age: number;
  stage: string;
  nayin: Nayin;
  yearNayin: Nayin;
  stemGod: TenGod;
  factors: BornFactor[];
  /** 띠 점수에 더하는 보정 합 (±6 안쪽) */
  adjust: number;
}

const GOD_ADJ: Record<TenGod, number> = {
  정인: 3, 편인: 1, 비견: 1, 겁재: -2, 식신: 3, 상관: -1, 정재: 3, 편재: 2, 정관: 2, 편관: -2,
};
const GOD_DESC: Record<TenGod, string> = {
  비견: "그 해의 기운이 나와 같은 결이라 독립심과 경쟁심이 함께 커져.",
  겁재: "나와 닮은 기운이 몰려와 경쟁과 지출이 늘기 쉬워. 동업·보증은 신중하게.",
  식신: "내가 만들어 내는 기운이 열려 재능과 여유가 자연스럽게 결과로 이어져.",
  상관: "표현하고 싶은 마음이 커지는 해라, 말이 기회도 되고 마찰도 될 수 있어.",
  편재: "활동 무대가 넓어지고 돈이 크게 오가는 해야.",
  정재: "성실하게 쌓은 만큼 재물이 착실히 모이는 해야.",
  편관: "바깥에서 오는 압박과 도전이 커져. 버티면 한 단계 단단해져.",
  정관: "자리와 이름이 반듯하게 서는 해야. 규칙을 지킬수록 인정받아.",
  편인: "공부와 전문성을 쌓기 좋은 해. 직관이 날카로워져.",
  정인: "도와주는 사람과 배움이 들어오는 해. 문서·자격 운이 좋아.",
};

export function bornYearInfo(birthYear: number, year: number): BornYearInfo {
  const g = gapjaIndex(birthYear);
  const stem = g % 10;
  const branch = g % 12;
  const tti = ttiOf(birthYear);
  const animal = TTI_LIST[branch].ko;
  const yStem = gapjaIndex(year) % 10;
  const stemGod = tenGod(stem, yStem);
  const nayin = nayinOf(birthYear);
  const yearNayin = nayinOf(year);

  const factors: BornFactor[] = [];
  const godAdj = GOD_ADJ[stemGod];
  factors.push({
    name: `년간 ${STEMS[stem]}${STEM_ELEMENT[stem]} × ${year}년 ${STEMS[yStem]}${STEM_ELEMENT[yStem]} = ${stemGod}`,
    delta: godAdj,
    desc: GOD_DESC[stemGod],
  });

  // 납음: 그 해 납음이 내 납음을 살리면 +3, 같으면 +2, 내가 그 해를 누르면(재) +1, 내가 살려 주면 −1, 그 해가 나를 누르면 −3
  const me = nayin.element;
  const it = yearNayin.element;
  let nAdj = 0;
  let nDesc = "";
  if (GENERATES[it] === me) {
    nAdj = 3;
    nDesc = `그 해의 ${yearNayin.name}(${it})${j(it, "이", "가")} 내 ${nayin.name}(${me})${j(me, "을", "를")} 살려 주는 상생이라 힘을 받기 쉬워.`;
  } else if (it === me) {
    nAdj = 2;
    nDesc = `그 해와 같은 ${me}의 납음이라 흐름을 타기 쉬워.`;
  } else if (CONTROLS[me] === it) {
    nAdj = 1;
    nDesc = `내 ${nayin.name}(${me})${j(me, "이", "가")} 그 해의 ${yearNayin.name}(${it})${j(it, "을", "를")} 다스리는 관계라 주도권을 잡기 좋아.`;
  } else if (GENERATES[me] === it) {
    nAdj = -1;
    nDesc = `내 기운(${me})이 그 해(${it})를 살려 주는 쪽이라 베푸는 만큼 힘이 빠질 수 있어.`;
  } else {
    nAdj = -3;
    nDesc = `그 해의 ${yearNayin.name}(${it})${j(it, "이", "가")} 내 ${nayin.name}(${me})${j(me, "을", "를")} 누르는 상극이라 무리하면 지치기 쉬워.`;
  }
  factors.push({ name: `납음 ${nayin.name} × ${yearNayin.name}`, delta: nAdj, desc: nDesc });

  return {
    birthYear,
    year,
    tti,
    ganji: `${STEMS[stem]}${BRANCHES[branch]}년`,
    stem,
    colorTti: `${STEM_COLOR_KO[stem]} ${animal}띠`,
    colorTtiHanja: `${STEM_COLOR_NAME[stem]}${animal === "호랑이" ? "호" : animal}띠`,
    age: year - birthYear,
    stage: lifeStage(year - birthYear),
    nayin,
    yearNayin,
    stemGod,
    factors,
    adjust: godAdj + nAdj,
  };
}

export function bornScore(ttiScore: number, info: BornYearInfo): number {
  return Math.max(40, Math.min(96, ttiScore + info.adjust));
}

export function bornYearPath(year: number, birthYear: number): string {
  return `/fortune/${year}/born/${birthYear}`;
}
export function bornIndexPath(year: number): string {
  return `/fortune/${year}/born`;
}
