import { NextResponse } from "next/server";
import OpenAI from "openai";
import { IntakeResponseSchema } from "../../../lib/ai/schema";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// Simple in-memory rate limit (per IP, 5 requests per hour)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const DAILY_SPEND_CAP = 5; // $5/day
let dailySpend = 0;
let spendResetDate = new Date().toDateString();

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown";
    const now = Date.now();
    const limit = rateLimitMap.get(ip);

    if (limit && now < limit.resetAt && limit.count >= 5) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Try again later." },
        { status: 429 },
      );
    }

    rateLimitMap.set(ip, {
      count: limit && now < limit.resetAt ? limit.count + 1 : 1,
      resetAt: limit && now < limit.resetAt ? limit.resetAt : now + 3600000,
    });

    const today = new Date().toDateString();
    if (today !== spendResetDate) {
      dailySpend = 0;
      spendResetDate = today;
    }
    if (dailySpend >= DAILY_SPEND_CAP) {
      return NextResponse.json(
        { error: "Daily LLM spend cap reached. Try again tomorrow." },
        { status: 429 },
      );
    }

    const { text } = await req.json();
    if (!text || text.length > 1000) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const response = await client.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content:
            "You are a JSON extractor. Extract LLM workload info into a JSON object with key 'lines'. Each line has: model (string), requestsPerMonth (number), avgInputTokens (number), avgOutputTokens (number), taskType (chat, classification, summarization, code-generation, rag-qa, agentic). Return ONLY valid JSON, no markdown.",
        },
        { role: "user", content: text },
      ],
      response_format: { type: "json_object" },
    });

    // Rough cost estimate (very conservative)
    dailySpend += 0.01;

    const rawJson = response.choices[0].message.content;
    const parsed = JSON.parse(rawJson || "{}");
    const validated = IntakeResponseSchema.parse(parsed);

    return NextResponse.json(validated);
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json(
      { error: "Failed to parse input" },
      { status: 500 },
    );
  }
}
