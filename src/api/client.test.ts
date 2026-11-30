import { afterEach, describe, it, expect, vi } from "vitest";
import { ApiError, getJson, shouldRetry } from "./client";

// Replace the real fetch with a fake one for the length of one test
// The fake accepts the same arguments as the real fetch, so TypeScript knows what the calls hold
function fakeFetch(impl: (...args: Parameters<typeof fetch>) => Promise<Response>) {
  const fake = vi.fn(impl);
  vi.stubGlobal("fetch", fake);
  return fake;
}

const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getJson", () => {
  it("returns the data when the server says 200", async () => {
    fakeFetch(() => json({ name: "London" }));
    expect(await getJson<{ name: string }>("/api/weather?city=London")).toEqual({ name: "London" });
  });

  it("throws an ApiError with the server's message and status", async () => {
    fakeFetch(() => json({ message: "city not found" }, 404));
    await expect(getJson("/api/weather?city=Zzzzzz")).rejects.toMatchObject({ status: 404, message: "city not found" });
  });

  it("uses a friendly message when the error reply has no message", async () => {
    fakeFetch(() => Promise.resolve(new Response("", { status: 500 })));
    await expect(getJson("/api/weather?city=London")).rejects.toMatchObject({
      status: 500,
      message: "Can't reach the server. Is it running?",
    });
  });

  it("turns a network failure into a 503 ApiError", async () => {
    fakeFetch(() => Promise.reject(new TypeError("Failed to fetch")));
    await expect(getJson("/api/weather?city=London")).rejects.toMatchObject({ status: 503 });
  });

  it("passes a cancellation on untouched", async () => {
    fakeFetch(() => Promise.reject(new DOMException("aborted", "AbortError")));
    await expect(getJson("/api/weather?city=London")).rejects.toMatchObject({ name: "AbortError" });
  });

  it("hands the cancel signal to fetch", async () => {
    const fake = fakeFetch(() => json({}));
    const controller = new AbortController();
    await getJson("/api/weather?city=London", controller.signal);
    const init = fake.mock.calls[0][1]; // the second argument fetch received
    expect(init?.signal).toBe(controller.signal);
  });
});

describe("shouldRetry", () => {
  it("retries a server problem on the first failure", () => {
    expect(shouldRetry(0, new ApiError("down", 502))).toBe(true);
  });

  it("retries a connection problem", () => {
    expect(shouldRetry(1, new ApiError("no connection", 503))).toBe(true);
  });

  it("gives up after two retries", () => {
    expect(shouldRetry(2, new ApiError("down", 502))).toBe(false);
  });

  it("never retries a wrong city", () => {
    expect(shouldRetry(0, new ApiError("city not found", 404))).toBe(false);
  });

  it("never retries an error it does not recognise", () => {
    expect(shouldRetry(0, new Error("something else"))).toBe(false);
  });
});
