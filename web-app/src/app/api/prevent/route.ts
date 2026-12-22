import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatTurn = {
  role: "user" | "assistant";
  text: string;
};

function isCoordinates(value: unknown): value is { latitude: number; longitude: number } {
  if (!value || typeof value !== "object") return false;
  const coordinates = value as Record<string, unknown>;
  return (
    typeof coordinates.latitude === "number" &&
    Number.isFinite(coordinates.latitude) &&
    coordinates.latitude >= -90 &&
    coordinates.latitude <= 90 &&
    typeof coordinates.longitude === "number" &&
    Number.isFinite(coordinates.longitude) &&
    coordinates.longitude >= -180 &&
    coordinates.longitude <= 180
  );
}

function isChatTurn(value: unknown): value is ChatTurn {
  if (!value || typeof value !== "object") return false;
  const turn = value as Record<string, unknown>;
  return (
    (turn.role === "user" || turn.role === "assistant") &&
    typeof turn.text === "string" &&
    turn.text.trim().length > 0 &&
    turn.text.length <= 2000
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Gemini is not configured. Add GEMINI_API_KEY to web-app/.env.local and restart the app." },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  if (
    typeof input.crop !== "string" ||
    input.crop.trim().length === 0 ||
    input.crop.length > 200 ||
    !isCoordinates(input.coordinates) ||
    !Array.isArray(input.history) ||
    input.history.length === 0 ||
    input.history.length > 12 ||
    !input.history.every(isChatTurn)
  ) {
    return NextResponse.json(
      { error: "Provide a crop, valid field coordinates, and a chat message." },
      { status: 400 },
    );
  }

  const { latitude, longitude } = input.coordinates;
  const crop = input.crop.trim();
  const history = input.history as ChatTurn[];
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const systemInstruction = `You are a careful crop prevention assistant. The farmer's crop is: ${crop}.
The selected field coordinates are latitude ${latitude.toFixed(6)}, longitude ${longitude.toFixed(6)}.
Give practical preventive guidance for diseases and other common crop problems that may be relevant to this broad region. Explain that coordinates alone do not establish the exact local climate, elevation, season, or current disease pressure; do not claim live weather or outbreak data. If needed, state what local detail the farmer should confirm.
Prioritize cultural, sanitation, water, spacing, seed/variety, scouting, and soil practices. Mention pesticide or fungicide use only as a cautious last resort: advise diagnosis first, local label approval, protective equipment, and local agricultural guidance. Never invent a disease diagnosis or guaranteed cure. Use clear, concise language and organize the first response into likely risks and prevention steps. For follow-up questions, answer in the context of this crop and location.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: history.map((turn) => ({
            role: turn.role === "assistant" ? "model" : "user",
            parts: [{ text: turn.text }],
          })),
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 1200,
            thinkingConfig: { thinkingLevel: "low" },
          },
        }),
        signal: AbortSignal.timeout(60_000),
      },
    );

    if (!response.ok) {
      const errorBody = (await response.json().catch(() => null)) as
        | { error?: { code?: number; status?: string; message?: string } }
        | null;
      const detail = errorBody?.error?.message?.trim().slice(0, 400);
      console.error("Gemini prevention request failed", {
        httpStatus: response.status,
        errorCode: errorBody?.error?.code,
        errorStatus: errorBody?.error?.status,
        message: detail,
      });

      let message = `Gemini request failed (${response.status}).`;
      if (response.status === 401 || response.status === 403) {
        message = `Gemini denied this request (${response.status}). Check that this key is active and that its AI Studio project can use the Gemini API.${detail ? ` Details: ${detail}` : ""}`;
      } else if (response.status === 404) {
        message = `Gemini could not find the configured model “${model}”. Check GEMINI_MODEL in web-app/.env.local.${detail ? ` Details: ${detail}` : ""}`;
      } else if (response.status === 429) {
        message = `Gemini rejected the request because of a quota or rate limit. Check this model’s limits in Google AI Studio.${detail ? ` Details: ${detail}` : ""}`;
      } else if (response.status === 503) {
        message = "Gemini is temporarily overloaded. Wait a little and try again.";
      } else if (detail) {
        message = `Gemini request failed (${response.status}): ${detail}`;
      }

      return NextResponse.json(
        { error: message, providerStatus: response.status },
        { status: 502 },
      );
    }

    const result = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const reply = result.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();

    if (!reply) {
      return NextResponse.json(
        { error: "Gemini returned an empty response. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Gemini prevention request could not be completed", error);
    const timedOut =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    return NextResponse.json(
      {
        error: timedOut
          ? "Gemini took too long to respond. Try again in a moment."
          : "Could not reach Gemini. Check your connection and try again.",
      },
      { status: 502 },
    );
  }
}
