import { ImageResponse } from "next/og";
import { supabase } from "@/lib/db/supabase";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OGImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data } = await supabase
    .from("reports")
    .select("*")
    .eq("id", id)
    .single();
  const savings = data ? Number(data.monthly_savings) * 12 : 0;

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: "linear-gradient(135deg, #0f172a, #1e293b)",
        color: "white",
        fontSize: 60,
        fontWeight: "bold",
      }}
    >
      <div style={{ fontSize: 40, color: "#60a5fa" }}>TokenTrim</div>
      <div style={{ marginTop: 20 }}>Potential Savings:</div>
      <div style={{ fontSize: 120, color: "#34d399", marginTop: 10 }}>
        ${savings.toFixed(0)}/year
      </div>
    </div>,
    { ...size },
  );
}
