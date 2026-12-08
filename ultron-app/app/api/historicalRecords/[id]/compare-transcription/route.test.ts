import { beforeEach, describe, expect, it, vi } from "vitest";

import { API_URL } from "@/app/lib/api";
import { BackendTimeoutError, postJson } from "@/app/api/backendRequest";
import { POST } from "./route";

vi.mock("@/app/api/backendRequest", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/app/api/backendRequest")>()),
  postJson: vi.fn(),
}));

const postMock = vi.mocked(postJson);

const ctx = { params: Promise.resolve({ id: "record-1" }) } as never;

const postRequest = (body: unknown) =>
  new Request("http://localhost:3000", {
    method: "POST",
    body: JSON.stringify(body),
  });

describe("compare transcription route", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("forwards the provider and returns the comparison", async () => {
    postMock.mockResolvedValue(Response.json([{ content: "text" }]));

    const response = await POST(postRequest({ provider: "gemini" }), ctx);

    expect(postMock).toHaveBeenCalledWith(
      `${API_URL}/historical_records/record-1/compare-transcription`,
      { provider: "gemini" },
      { signal: expect.any(AbortSignal) },
    );
    expect(await response.json()).toEqual([{ content: "text" }]);
  });

  it("rejects a request without provider", async () => {
    expect((await POST(postRequest({}), ctx)).status).toBe(400);
    expect(postMock).not.toHaveBeenCalled();
  });

  it("passes the reason of the backend on", async () => {
    postMock.mockResolvedValue(
      Response.json({ detail: "Quota exceeded" }, { status: 503 }),
    );

    const response = await POST(postRequest({ provider: "gemini" }), ctx);

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Quota exceeded" });
  });

  it("returns 502 when the backend is down", async () => {
    postMock.mockRejectedValue(new Error("connect ECONNREFUSED"));

    const response = await POST(postRequest({ provider: "gemini" }), ctx);

    expect(response.status).toBe(502);
  });

  it("returns 504 when the model takes too long", async () => {
    postMock.mockRejectedValue(new BackendTimeoutError("timeout"));

    const response = await POST(postRequest({ provider: "gemini" }), ctx);

    expect(response.status).toBe(504);
  });
});
