import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getSupabase } from "@/lib/db/supabase";

export async function POST(req: Request) {
  try {
    const supabase = getSupabase();
    const resend = new Resend(process.env.RESEND_API_KEY);

    const body = await req.json();
    const { email, report } = body;

    const { data, error } = await supabase
      .from("reports")
      .insert([report])
      .select()
      .single();

    if (error) throw error;

    if (email && process.env.RESEND_API_KEY) {
      try {
        await resend.emails.send({
          from: "TokenTrim <onboarding@resend.dev>",
          to: email,
          subject: "Your TokenTrim LLM savings report",
          html: `
            <div style="font-family: sans-serif; max-width: 500px;">
              <h2>Your TokenTrim Report</h2>
              <p>You can save <strong>$${(report.monthly_savings * 12).toFixed(2)}/year</strong> on your LLM bill by switching to <strong>${report.recommended_model}</strong>.</p>
              <p><a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/report/${data.id}">View your full report →</a></p>
              <p style="color:#888;font-size:12px;">TokenTrim by Meterline</p>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error("Email failed (report still saved):", emailErr);
      }
    }

    return NextResponse.json({ id: data.id });
  } catch (error: any) {
    console.error("Report save error:", error);
    return NextResponse.json({ error: "Failed to save report" }, { status: 500 });
  }
}
