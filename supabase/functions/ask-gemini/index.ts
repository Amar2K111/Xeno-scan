import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...cors },
  });
}

function parseDataUrl(value: string): { mimeType: string; data: string } | null {
  const match = value.match(/^data:(.+?);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

function parseJsonFromText(rawText: string): Record<string, unknown> | null {
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!cleaned) return null;

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function normalizeGeminiModelName(rawModel?: string): string {
  const fallback = "gemini-2.0-flash";
  if (!rawModel) return fallback;

  const trimmed = rawModel.trim();
  if (!trimmed) return fallback;

  // Accept common formats:
  // - models/gemini-2.0-flash
  // - google/gemini-2.0-flash-001
  // - gemini-2.0-flash
  const withoutModelsPrefix = trimmed.replace(/^models\//i, "");
  const slashParts = withoutModelsPrefix.split("/");
  const candidate = slashParts[slashParts.length - 1]?.trim() || "";

  return candidate || fallback;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const geminiApiKey = Deno.env.get("GEMINI_API_KEY")?.trim();
  if (!geminiApiKey) {
    return json({ error: "Missing GEMINI_API_KEY secret" }, 500);
  }

  let body: {
    prompt?: string;
    images?: string[];
    model?: string;
    site_name?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const prompt = body.prompt?.trim();
  if (!prompt) {
    return json({ error: "Missing prompt" }, 400);
  }

  const model = normalizeGeminiModelName(
    body.model?.trim() || Deno.env.get("GEMINI_MODEL")?.trim() || "gemini-2.0-flash",
  );
  const images = Array.isArray(body.images) ? body.images.filter(Boolean) : [];

  const parts: Array<Record<string, unknown>> = [{ text: prompt }];
  for (const image of images) {
    const parsed = parseDataUrl(image);
    if (parsed) {
      parts.push({
        inline_data: {
          mime_type: parsed.mimeType,
          data: parsed.data,
        },
      });
    }
  }

  const hasVision = parts.some((p) => "inline_data" in (p as Record<string, unknown>));

  /** Forcing JSON MIME on multimodal calls often returns HTTP 400 from Gemini; parse JSON from text instead. */
  const generationConfig: Record<string, unknown> = {
    temperature: 0.2,
    ...(hasVision
      ? {}
      : { responseMimeType: "application/json" }),
  };

  let geminiRes: Response;
  try {
    geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig,
        }),
      },
    );
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    return json({ error: "Failed to reach Gemini API", reason }, 502);
  }

  const rawText = await geminiRes.text();
  if (!geminiRes.ok) {
    let reason = rawText;
    try {
      const parsed = JSON.parse(rawText);
      reason = parsed?.error?.message || reason;
    } catch {
      // Keep raw reason.
    }
    return json(
      {
        error: `Gemini API error (${geminiRes.status})`,
        reason: typeof reason === "string" ? reason.slice(0, 1000) : "Unknown error",
      },
      geminiRes.status,
    );
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawText);
  } catch {
    return json({ error: "Gemini response is not valid JSON", raw: rawText.slice(0, 1000) }, 502);
  }

  const candidateText =
    (payload?.candidates as Array<Record<string, unknown>> | undefined)?.[0]
      ?.content &&
    ((payload.candidates as Array<Record<string, unknown>>)[0].content as Record<string, unknown>)
      ?.parts &&
    (((payload.candidates as Array<Record<string, unknown>>)[0].content as Record<string, unknown>)
      .parts as Array<Record<string, unknown>>)?.[0]?.text;

  if (typeof candidateText !== "string" || !candidateText.trim()) {
    return json({ error: "Gemini returned empty content", raw: payload }, 502);
  }

  const parsedResult = parseJsonFromText(candidateText);
  if (!parsedResult) {
    return json(
      {
        error: "Gemini response did not contain valid JSON",
        raw: candidateText.slice(0, 2000),
      },
      502,
    );
  }

  return json(parsedResult);
});
