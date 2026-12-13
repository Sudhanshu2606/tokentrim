import { NextResponse } from "next/server";
import OpenAI from "openai";
import { IntakeResponseSchema } from "../../../lib/ai/schema";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!text || text.length > 1000) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const response = await client.chat.completions.create({
      model: "openai/gpt-oss-20b", // Naya free model
      messages: [
        {
          role: "system",
          content:
            "You are a JSON extractor. Extract LLM workload info into a JSON object with key 'lines'. Each line has: model (string), requestsPerMonth (number), avgInputTokens (number), avgOutputTokens (number), taskType (chat, classification, summarization, code-generation, rag-qa, agentic). Return ONLY valid JSON, no markdown.",
        },
        {
          role: "user",
          content: text,
        },
      ],
      response_format: { type: "json_object" },
    });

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
