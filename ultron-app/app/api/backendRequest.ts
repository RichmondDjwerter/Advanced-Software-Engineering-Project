import { request as httpRequest } from "node:http";
import { NextResponse } from "next/server";

/**
 * How long a proxy waits for an answer that involves a model. Node's fetch gives
 * up after 5 minutes, which turned a slow model into a misleading 502.
 */
export const MODEL_TIMEOUT_MS = 11 * 60 * 1000;

export class BackendTimeoutError extends Error {
  name = "BackendTimeoutError";
}

/** POST JSON to the backend with node:http, so that the timeout is ours */
export function postJson(
  url: string,
  body: unknown,
  {
    timeoutMs = MODEL_TIMEOUT_MS,
    signal,
  }: { timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const req = httpRequest(
      url,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
        },
        signal,
        // fires when the connection is idle this long, e.g. while the model works
        timeout: timeoutMs,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("error", reject);
        res.on("end", () =>
          resolve(
            new Response(new Uint8Array(Buffer.concat(chunks)), {
              status: res.statusCode ?? 502,
              headers: {
                "Content-Type": res.headers["content-type"] ?? "text/plain",
              },
            }),
          ),
        );
      },
    );
    req.on("timeout", () =>
      req.destroy(new BackendTimeoutError("The backend did not answer.")),
    );
    req.on("error", reject);
    req.end(payload);
  });
}

/** Turns a failed postJson into the response for the browser */
export function requestFailed(error: unknown, what: string) {
  if (error instanceof BackendTimeoutError) {
    return NextResponse.json(
      { error: `${what} took longer than 11 minutes. Please try again later.` },
      { status: 504 },
    );
  }
  if (error instanceof Error && error.name === "AbortError") {
    // the user cancelled, nobody reads this answer
    return new NextResponse(null, { status: 499 });
  }
  return NextResponse.json(
    { error: "Could not reach the backend." },
    { status: 502 },
  );
}
