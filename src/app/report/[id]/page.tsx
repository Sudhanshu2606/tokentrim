import { supabase } from "../../../lib/db/supabase";
import { notFound } from "next/navigation";

export const instant = false;

export const metadata = {
  title: "TokenTrim Report",
  description: "See how much you can save on your LLM bill.",
};

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return notFound();

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-blue-600 p-6 text-center">
          <h1 className="text-2xl font-extrabold text-white mb-1">
            TokenTrim Report
          </h1>
          <p className="text-blue-100 text-xs">
            Shared LLM cost optimization report
          </p>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex justify-between">
            <span className="text-sm text-gray-500">Model</span>
            <span className="text-sm font-bold text-gray-800">
              {data.model} ({data.provider})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-500">Requests/month</span>
            <span className="text-sm font-bold text-gray-800">
              {data.requests_per_month}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-500">Current Cost</span>
            <span className="text-sm font-bold text-gray-800">
              ${Number(data.current_cost).toFixed(2)}/mo
            </span>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-xs text-blue-600 font-semibold mb-1">
              Recommended Switch
            </p>
            <p className="text-sm text-gray-800">
              Move to{" "}
              <span className="font-bold text-blue-800">
                {data.recommended_model}
              </span>
            </p>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-center">
            <p className="text-green-100 font-semibold mb-1 text-sm uppercase">
              Potential Annual Savings
            </p>
            <p className="text-3xl font-extrabold text-white">
              ${(Number(data.monthly_savings) * 12).toFixed(2)}
            </p>
            <p className="text-green-100 text-sm">
              (${Number(data.monthly_savings).toFixed(2)} every month)
            </p>
          </div>
          <div className="text-center pt-4">
            <a href="/" className="text-blue-600 text-sm underline">
              Calculate your own savings →
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
