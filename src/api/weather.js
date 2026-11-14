// ============================================================
// THE DATA LAYER. React components never know where data comes from.
// Right now this is FAKE (mock) data so the UI works on day one.
// In Stage 4 we replace the insides of these functions with real
// fetch() calls, and nothing else in the app has to change.
// ============================================================

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status; // HTTP status, e.g. 404, 500
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Shaped like OpenWeather's response so the real swap is easy.
const MOCK = {
  harare: { name: "Harare", sys: { country: "ZW" }, main: { temp: 24, feels_like: 23, humidity: 48 }, wind: { speed: 3.2 }, weather: [{ description: "scattered clouds" }] },
  london: { name: "London", sys: { country: "GB" }, main: { temp: 14, feels_like: 12, humidity: 76 }, wind: { speed: 5.1 }, weather: [{ description: "light rain" }] },
  tokyo: { name: "Tokyo", sys: { country: "JP" }, main: { temp: 21, feels_like: 21, humidity: 60 }, wind: { speed: 2.4 }, weather: [{ description: "clear sky" }] },
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

// TODO(Stage 4.2): replace with fetch() to OpenWeather "current weather"
export async function getCurrentWeather(city) {
  await wait(900); // pretend the network is slow
  const key = city.trim().toLowerCase();
  if (key === "boom") throw new ApiError("Weather service is down. Try again.", 500);
  const data = MOCK[key];
  if (!data) throw new ApiError(`No city found called "${city}".`, 404);
  return data;
}

// TODO(Stage 4.2): replace with fetch() to OpenWeather "5 day forecast"
export async function getForecast(city) {
  await wait(600);
  const base = MOCK[city.trim().toLowerCase()]?.main.temp ?? 20;
  return DAYS.map((day, i) => ({ day, temp: base + ((i * 3) % 5) - 2, description: i % 2 ? "cloudy" : "sunny" }));
}
