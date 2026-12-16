# Model Tiers — TokenTrim

## Tier Definitions
- Frontier: highest quality, used for hard reasoning/code/agentic tasks.
- Mid: good enough for most chat, summarization, RAG/Q&A.
- Small: cheapest that works for classification/extraction and simple chat.

## Tiers (per task type)
| Model | Provider | Tier | Source / Judgment |
|---|---|---|---|
| gpt-4o | OpenAI | Frontier | OpenAI model docs & pricing (2026) |
| gpt-4o-mini | OpenAI | Mid | OpenAI docs — cheaper, lower latency |
| claude-sonnet-5.5 | Anthropic | Frontier | Anthropic model docs (2026) |
| claude-haiku-5.5 | Anthropic | Mid | Anthropic docs — fast/cheap tier |
| gemini-2.5-pro | Google | Frontier | Google Gemini docs (2026) |
| gemini-2.5-flash | Google | Mid | Google Gemini docs — flash tier |
| mistral-large-4 | Mistral | Frontier | Mistral pricing/docs (2026) |
| mistral-small-4 | Mistral | Mid | Mistral docs |
| deepseek-v4-pro | DeepSeek | Frontier | DeepSeek pricing (2026) |
| deepseek-flash | DeepSeek | Mid | DeepSeek pricing |
| llama-3.3-70b-versatile | Groq | Mid | Groq model list (open-weight) |
| llama-3.1-8b-instant | Groq | Small | Groq model list (open-weight) |

## Judgment Notes
- Tier placement is a quality judgment per task type.
- Where official benchmarks were unavailable, provider docs + pricing tier used as proxy.
- All prices traced in PRICING_SOURCES.md with official URLs and check dates.
