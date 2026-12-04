/**
 * 사이트 메뉴 — 상단 헤더 칩과 홈 서비스 카드가 함께 쓰는 단일 목록.
 * 시즌 메뉴(신년운세·사주)는 맨 앞에 둔다. 시즌이 바뀌면 순서만 바꾼다.
 * 클라이언트(헤더)도 import 하므로 JSON·서버 모듈을 import 하지 말 것. saju.ts(천문 표)도 번들이 커지니 경로를 직접 쓴다.
 */
import { LATEST_FORTUNE_YEAR, fortuneIndexPath } from "./fortune";
import { ZODIAC_INDEX_PATH } from "./zodiac";
import { TTI_INDEX_PATH } from "./tti";

export type NavGroup = "운세" | "궁합" | "커플·선물";

export interface NavItem {
  href: string;
  /** 헤더 칩에 쓰는 짧은 이름 */
  label: string;
  emoji: string;
  group: NavGroup;
  /** 홈 카드 한 줄 설명 */
  desc: string;
  /** 이 메뉴에 속하는 경로 */
  match: (path: string) => boolean;
}

const starts = (...prefixes: string[]) => (p: string) => prefixes.some((x) => p === x || p.startsWith(`${x}/`));

export const NAV: NavItem[] = [
  {
    href: "/saju",
    label: "신년 사주",
    emoji: "🧧",
    group: "운세",
    desc: `${LATEST_FORTUNE_YEAR} 신년 사주 · 무료 만세력`,
    match: starts("/saju"),
  },
  {
    href: fortuneIndexPath(LATEST_FORTUNE_YEAR),
    label: `${LATEST_FORTUNE_YEAR} 운세`,
    emoji: "🐑",
    group: "운세",
    desc: "띠별·별자리 신년운세",
    match: starts("/fortune"),
  },
  {
    href: "/today",
    label: "오늘의 운세",
    emoji: "☀️",
    group: "운세",
    desc: "띠·별자리 매일 운세",
    match: starts("/today"),
  },
  {
    // MBTI 테스트는 홈 아래쪽에 있다. 홈은 포털이라 어떤 칩도 활성으로 두지 않는다
    href: "/#mbti-test",
    label: "MBTI 궁합",
    emoji: "🔮",
    group: "궁합",
    desc: "AI가 매기는 궁합 점수",
    match: starts("/mbti", "/pair", "/r"),
  },
  {
    href: TTI_INDEX_PATH,
    label: "띠 궁합",
    emoji: "🐭",
    group: "궁합",
    desc: "12띠 궁합표",
    match: starts(TTI_INDEX_PATH),
  },
  {
    href: ZODIAC_INDEX_PATH,
    label: "별자리 궁합",
    emoji: "♈",
    group: "궁합",
    desc: "12별자리 궁합표",
    match: starts(ZODIAC_INDEX_PATH),
  },
  {
    href: "/name",
    label: "이름 궁합",
    emoji: "💘",
    group: "궁합",
    desc: "획수로 보는 퍼센트",
    match: starts("/name"),
  },
  {
    href: "/birthday",
    label: "생일 궁합",
    emoji: "🎂",
    group: "궁합",
    desc: "띠 + 별자리 한 번에",
    match: starts("/birthday"),
  },
  {
    href: "/anniversary",
    label: "기념일",
    emoji: "💑",
    group: "커플·선물",
    desc: "100일·1주년 D-day",
    match: starts("/anniversary"),
  },
  {
    href: "/gift",
    label: "선물 추천",
    emoji: "🎁",
    group: "커플·선물",
    desc: "MBTI·시즌별 선물",
    match: starts("/gift", "/event"),
  },
];

export const NAV_GROUPS: NavGroup[] = ["운세", "궁합", "커플·선물"];
