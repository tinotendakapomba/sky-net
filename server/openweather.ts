// The proxy logic, written once as a plain function: Request in, Response out.
// It does the same job as server/weather.js (the Express version you run on your laptop):
// check the city, add the secret key, ask OpenWeather, pass the real status back.

export type Kind = "weather" | "forecast";

export async function relay(kind: Kind, request: Request): Promise<Response> {
  const city = (new URL(request.url).searchParams.get("city") ?? "").trim();
  if (!city) {
    return Response.json({ message: "City is required" }, { status: 400 });
  }

  // The key lives in the host's settings (an environment variable), never in the code
  const key = process.env.OPENWEATHER_KEY;
  if (!key) {
    return Response.json({ message: "Server is missing OPENWEATHER_KEY" }, { status: 500 });
  }

  try {
    const url =
      `https://api.openweathermap.org/data/2.5/${kind}` +
      `?q=${encodeURIComponent(city)}&units=metric&appid=${key}`;
    const response = await fetch(url);
    const data: unknown = await response.json();
    // Pass OpenWeather's real status on, so the page can tell success from failure
    return Response.json(data, { status: response.status });
  } catch {
    return Response.json({ message: "Weather service unreachable" }, { status: 502 });
  }
}
