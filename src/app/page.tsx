"use client";

import { useState } from "react";
import {
  calculateCurrentCost,
  findBestDowngrade,
  calculateOptimizedCost,
} from "../lib/cost-engine/engine";
import { WorkloadLine } from "../types/workload";

export default function Home() {
  const [aiText, setAiText] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [formData, setFormData] = useState<WorkloadLine>({
    id: "1",
    provider: "openai",
    model: "gpt-4o",
    requestsPerMonth: 10000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixShare: 0.5,
    batchableShare: 0.2,
  });

  const [cost, setCost] = useState<number | null>(null);
  const [recommendedModel, setRecommendedModel] = useState<string | null>(null);
  const [savings, setSavings] = useState<number | null>(null);

  const handleAiIntake = async () => {
    if (!aiText) return;
    setIsAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: aiText }),
      });

      if (!res.ok) throw new Error("AI failed to parse");

      const data = await res.json();

      if (data.lines && data.lines.length > 0) {
        const firstLine = data.lines[0];
        let safeModel = firstLine.model || "gpt-4o";
        if (safeModel === "gpt-4" || safeModel === "gpt-3.5-turbo")
          safeModel = "gpt-4o";

        setFormData({
          ...formData,
          model: safeModel.toLowerCase(),
          requestsPerMonth: firstLine.requestsPerMonth || 10000,
          avgInputTokens: firstLine.avgInputTokens || 1000,
          avgOutputTokens: firstLine.avgOutputTokens || 500,
          taskType: firstLine.taskType || "chat",
        });
      }
    } catch (error) {
      setAiError(
        "AI could not understand that. Please fill the form manually below.",
      );
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleCalculate = () => {
    try {
      const safeFormData = { ...formData, model: formData.model.toLowerCase() };
      const current = calculateCurrentCost(safeFormData);
      setCost(current);
      const bestModel = findBestDowngrade(safeFormData);
      setRecommendedModel(bestModel);
      const { totalCost } = calculateOptimizedCost(safeFormData, bestModel);
      setSavings(current - totalCost);
    } catch (error: any) {
      alert("Error: " + error.message);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 p-6 text-center">
          <h1 className="text-3xl font-extrabold text-white mb-1">TokenTrim</h1>
          <p className="text-blue-100 text-sm">
            Instantly find out how much you can save on your LLM bill.
          </p>
        </div>

        <div className="p-6">
          {/* AI INTAKE SECTION */}
          <div className="mb-8 border border-purple-100 bg-purple-50 rounded-xl p-4">
            <h2 className="text-sm font-bold text-purple-800 mb-2 flex items-center gap-2">
              ✨ Option 1: AI Plain-English Intake
            </h2>
            <textarea
              className="w-full p-3 border border-purple-200 rounded-lg mb-3 text-gray-800 text-sm focus:ring-2 focus:ring-purple-400 focus:outline-none resize-none h-20"
              placeholder="e.g. We run a support bot on GPT-4o, 40k chats a month..."
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
            />

            {aiError && <p className="text-red-500 text-xs mb-2">{aiError}</p>}

            <button
              onClick={handleAiIntake}
              disabled={isAiLoading}
              className="w-full bg-purple-600 text-white text-sm font-semibold py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
            >
              {isAiLoading ? "Thinking..." : "Auto-fill Form"}
            </button>
          </div>

          {/* MANUAL FORM SECTION */}
          <div>
            <h2 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
              📝 Option 2: Manual Form
            </h2>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Model
                </label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={formData.model}
                  onChange={(e) =>
                    setFormData({ ...formData, model: e.target.value })
                  }
                >
                  <option value="gpt-4o">GPT-4o (OpenAI)</option>
                  <option value="gpt-4o-mini">GPT-4o Mini (OpenAI)</option>
                  <option value="claude-sonnet-5.5">
                    Claude Sonnet (Anthropic)
                  </option>
                  <option value="claude-haiku-5.5">
                    Claude Haiku (Anthropic)
                  </option>
                  <option value="gemini-2.5-pro">Gemini Pro (Google)</option>
                  <option value="gemini-2.5-flash">
                    Gemini Flash (Google)
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Requests/month
                </label>
                <input
                  type="number"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={formData.requestsPerMonth}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      requestsPerMonth: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Avg Input Tokens
                </label>
                <input
                  type="number"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="e.g. 1000"
                  value={formData.avgInputTokens}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      avgInputTokens: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Avg Output Tokens
                </label>
                <input
                  type="number"
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm text-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="e.g. 500"
                  value={formData.avgOutputTokens}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      avgOutputTokens: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <button
              onClick={handleCalculate}
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-md"
            >
              Calculate Savings
            </button>
          </div>

          {/* RESULTS SECTION */}
          {cost !== null && savings !== null && recommendedModel && (
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-gray-500">Current Cost</span>
                <span className="text-lg font-bold text-gray-800">
                  ${cost.toFixed(2)}/mo
                </span>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 mb-3 border border-blue-100">
                <p className="text-xs text-blue-600 font-semibold mb-1 uppercase tracking-wide">
                  Recommended Switch
                </p>
                <p className="text-sm text-gray-800">
                  Move to{" "}
                  <span className="font-bold text-blue-800">
                    {recommendedModel}
                  </span>
                </p>
              </div>

              {/* ENHANCED SAVINGS BOX */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 shadow-lg text-center transform transition hover:scale-[1.02]">
                <p className="text-green-100 font-semibold mb-1 text-sm uppercase tracking-wider">
                  Potential Annual Savings
                </p>
                <p className="text-4xl font-extrabold text-white mb-1">
                  ${(savings * 12).toFixed(2)}
                </p>
                <p className="text-green-100 text-sm">
                  (${savings.toFixed(2)} every month)
                </p>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER / TRUST BLOCK */}
        <div className="bg-gray-50 p-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            Prices sourced from official provider pages. Calculations are
            estimates.
          </p>
        </div>
      </div>
    </main>
  );
}
