import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabase } from "@/lib/db/supabase";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, report } = body;

    // 1. Report save karo
    const { data, error } = await supabase
      .from("reports")
      .insert([report])
      .select()
      .single();

    if (error) throw error;

    // 2. Email bhejo (agar email diya hai aur key hai)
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
        // Email fail ho toh bhi report save rahe — graceful fallback
      }
    }

    return NextResponse.json({ id: data.id });
  } catch (error: any) {
    console.error("Report save error:", error);
    return NextResponse.json(
      { error: "Failed to save report" },
      { status: 500 },
    );
  }
}
