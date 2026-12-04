/**
 * 사이트 공통 상수·타입.
 *
 * mbti.ts 는 types/pairs.json(약 880KB)을 import 하므로, 버티컬(띠 궁합 등)이나
 * 클라이언트 컴포넌트가 SITE_URL 하나 때문에 그 데이터를 끌고 들어오지 않도록 분리했다.
 * 기존 import 경로(@/lib/mbti)는 mbti.ts 가 다시 내보내므로 그대로 동작한다.
 */
export const SITE_URL = "https://score.drawyourmind.com";
export const SITE_NAME = "몇점이야?";
export const SITE_DESCRIPTION =
  "MBTI·나이·혈액형으로 보는 AI 궁합 점수 테스트에 띠·별자리·이름·생일 궁합, 오늘의 운세, 무료 사주와 신년운세까지 모은 무료 궁합·운세 모음. 회원가입 없이 바로 보고 결과도 공유해.";

export interface Faq {
  q: string;
  a: string;
}
