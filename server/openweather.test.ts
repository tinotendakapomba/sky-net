import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { relay } from "./openweather";

const ask = (path: string) => new Request(`https://example.com${path}`);

// Replace the real fetch with a fake one, so no test touches the internet
// The fake accepts the same arguments as the real fetch, so TypeScript knows what the calls hold
function fakeFetch(impl: (...args: Parameters<typeof fetch>) => Promise<Response>) {
  const fake = vi.fn(impl);
  vi.stubGlobal("fetch", fake);
  return fake;
}

beforeEach(() => {
  vi.stubEnv("OPENWEATHER_KEY", "test-key");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("relay", () => {
  it("refuses a request with no city (400)", async () => {
    const res = await relay("weather", ask("/api/weather"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ message: "City is required" });
  });

  it("refuses a city that is only spaces (400)", async () => {
    const res = await relay("weather", ask("/api/weather?city=%20%20"));
    expect(res.status).toBe(400);
  });

  it("says so when the key is missing (500)", async () => {
    vi.stubEnv("OPENWEATHER_KEY", "");
    const res = await relay("weather", ask("/api/weather?city=London"));
    expect(res.status).toBe(500);
  });

  it("passes the data and a 200 on success", async () => {
    fakeFetch(() => Promise.resolve(Response.json({ name: "London" })));
    const res = await relay("weather", ask("/api/weather?city=London"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ name: "London" });
  });

  it("passes OpenWeather's real status on, such as 404", async () => {
    fakeFetch(() => Promise.resolve(Response.json({ message: "city not found" }, { status: 404 })));
    const res = await relay("weather", ask("/api/weather?city=Zzzzzz"));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ message: "city not found" });
  });

  it("answers 502 when OpenWeather cannot be reached", async () => {
    fakeFetch(() => Promise.reject(new TypeError("network down")));
    const res = await relay("weather", ask("/api/weather?city=London"));
    expect(res.status).toBe(502);
  });

  it("sends the key and a safely encoded, trimmed city", async () => {
    const fake = fakeFetch(() => Promise.resolve(Response.json({})));
    await relay("weather", ask("/api/weather?city=%20New%20York%20"));
    const url = String(fake.mock.calls[0][0]);
    expect(url).toContain("q=New%20York&");
    expect(url).toContain("appid=test-key");
  });

  it("uses the forecast address for the forecast", async () => {
    const fake = fakeFetch(() => Promise.resolve(Response.json({})));
    await relay("forecast", ask("/api/forecast?city=London"));
    expect(String(fake.mock.calls[0][0])).toContain("/data/2.5/forecast?");
  });
});
