import { buildAssistantPrompt } from "@/lib/assistant-prompt";
import { parseReply } from "@/lib/chat-cards";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const FALLBACK_MODEL =
  process.env.GEMINI_FALLBACK_MODEL || "gemini-flash-lite-latest";
const MAX_MESSAGES = 20;
const MAX_CHARS = 1500;

type Turn = { role: "user" | "model"; parts: { text: string }[] };

function parseMessages(value: unknown): Turn[] {
  if (!Array.isArray(value)) return [];
  const turns = value.slice(-MAX_MESSAGES).flatMap((m): Turn[] => {
    if (typeof m?.text !== "string" || !m.text.trim()) return [];
    if (m.role !== "user" && m.role !== "bot") return [];
    return [
      {
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text.trim().slice(0, MAX_CHARS) }],
      },
    ];
  });
  // Gemini attend une conversation qui commence par le client.
  const first = turns.findIndex((t) => t.role === "user");
  return first === -1 ? [] : turns.slice(first);
}

async function askGemini(key: string, payload: string): Promise<string | null> {
  for (const model of [MODEL, FALLBACK_MODEL]) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: payload,
          signal: AbortSignal.timeout(20_000),
        }
      );
      if (!res.ok) {
        console.error("Gemini", model, res.status, (await res.text()).slice(0, 300));
        continue;
      }
      const data: {
        candidates?: {
          content?: { parts?: { text?: string; thought?: boolean }[] };
        }[];
      } = await res.json();
      const text = data.candidates?.[0]?.content?.parts
        ?.filter((p) => !p.thought)
        .map((p) => p.text ?? "")
        .join("")
        .trim();
      if (text) return text;
    } catch (error) {
      console.error("Gemini", model, error);
    }
  }
  return null;
}

/** En cas d'erreur, le chat affiche ses réponses préparées. */
export async function POST(req: Request) {
  if (!rateLimit(clientIp(req), 40, 10 * 60_000)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return Response.json({ error: "not_configured" }, { status: 503 });

  const body = await req.json().catch(() => null);
  const contents = parseMessages(body?.messages);
  if (contents.at(-1)?.role !== "user") {
    return Response.json({ error: "invalid_messages" }, { status: 400 });
  }

  const page =
    typeof body.page === "string" && /^\/[\w/-]{0,80}$/.test(body.page)
      ? body.page
      : "/";
  const country = (req.headers.get("x-vercel-ip-country") ?? "").toUpperCase();

  const raw = await askGemini(
    key,
    JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildAssistantPrompt(country, page) }],
      },
      contents,
      // Large : les modèles « thinking » consomment des tokens avant de répondre.
      generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
    })
  );
  if (!raw) return Response.json({ error: "unavailable" }, { status: 502 });

  const { reply, cards } = parseReply(raw);
  return Response.json({ reply: reply || "Voici ce qu'il vous faut :", cards });
}
