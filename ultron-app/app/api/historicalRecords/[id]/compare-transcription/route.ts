import { NextResponse } from "next/server";
import { API_URL } from "@/app/lib/api";
import { backendError } from "@/app/api/backendError";
import { postJson, requestFailed } from "@/app/api/backendRequest";

type Ctx = RouteContext<"/api/historicalRecords/[id]/compare-transcription">;

/**
 * Lets the selected LLM transcribe the source image
 */
export async function POST(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const { provider } = await request.json();
  if (typeof provider !== "string" || !provider.trim()) {
    return NextResponse.json(
      { error: "No provider selected." },
      { status: 400 },
    );
  }

  try {
    // not fetch: Node's fetch gives up after 5 minutes, a model can take longer
    const res = await postJson(
      `${API_URL}/historical_records/${encodeURIComponent(id)}/compare-transcription`,
      { provider },
      { signal: request.signal },
    );
    if (!res.ok) {
      return backendError(res, "The transcription is currently unavailable.");
    }
    return NextResponse.json(await res.json());
  } catch (error) {
    return requestFailed(error, "The transcription");
  }
}
