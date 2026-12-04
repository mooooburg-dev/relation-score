import { ImageResponse } from "next/og";
import { loadKoreanFont } from "@/lib/og";

/**
 * 신년운세(사주·별자리) OG 이미지 공통 카드. 기존 띠별 운세 OG 와 같은 보라 그라데이션.
 * 텍스트는 가운데 560px 안에 둔다 (네이버 캐러셀 정사각형 크롭 대응).
 */
export const OG_SIZE = { width: 1200, height: 630 };

export async function ogScoreCard({
  icon,
  sub,
  title,
  score,
  label,
}: {
  icon: string;
  sub: string;
  title: string;
  /** 없으면 점수 대신 label 을 크게 쓴다 (인덱스 페이지) */
  score?: number;
  label: string;
}): Promise<ImageResponse> {
  const footer = "몇점이야? · score.drawyourmind.com";
  const fontData = await loadKoreanFont(`${icon}${sub}${title}${score ?? ""}점${label}${footer}`);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #7F77DD 0%, #5b54b8 100%)",
          fontFamily: fontData ? "NotoKR" : "sans-serif",
          color: "white",
          padding: 60,
        }}
      >
        <div style={{ display: "flex", fontSize: 90, lineHeight: 1 }}>{icon}</div>
        <div style={{ display: "flex", fontSize: 32, opacity: 0.85, marginTop: 12 }}>{sub}</div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 800, lineHeight: 1.15 }}>{title}</div>
        {score !== undefined && (
          <div style={{ display: "flex", alignItems: "flex-end", marginTop: 8, fontSize: 130, fontWeight: 800, lineHeight: 1 }}>
            {score}
            <span style={{ fontSize: 46, marginLeft: 12, marginBottom: 14, opacity: 0.8 }}>점</span>
          </div>
        )}
        <div style={{ display: "flex", fontSize: score === undefined ? 46 : 38, marginTop: 16, opacity: 0.95 }}>{label}</div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 28, opacity: 0.7 }}>{footer}</div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: fontData ? [{ name: "NotoKR", data: fontData, weight: 800, style: "normal" }] : [],
    },
  );
}
