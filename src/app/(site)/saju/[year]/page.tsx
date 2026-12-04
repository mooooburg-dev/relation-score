import { notFound, redirect } from "next/navigation";
import { SAJU_PATH } from "@/lib/saju";
import { isSajuYear } from "@/lib/saju-content";

// 일간별 목록은 /saju 에 있다. 해마다 바뀔 수 있어 임시(307) 리다이렉트. 없는 해는 404
export default async function SajuYearRoot({ params }: { params: Promise<{ year: string }> }) {
  if (!isSajuYear(Number((await params).year))) notFound();
  redirect(SAJU_PATH);
}
