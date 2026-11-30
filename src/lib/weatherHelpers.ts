import type { CurrentWeather, ForecastReading, SkyName, Units } from "../types";

// Small PURE functions the page uses. Pulled out of App so they can be tested.

// Decide the background "sky" from the weather data
export function skyOf(w: CurrentWeather): SkyName {
  const { main, icon } = w.weather[0];
  if (main === "Clear") return icon.endsWith("n") ? "clear-night" : "clear-day";
  if (main === "Clouds") return "clouds";
  if (main === "Rain" || main === "Drizzle") return "rain";
  if (main === "Thunderstorm") return "storm";
  if (main === "Snow") return "snow";
  return "mist";
}

// Sunrise/sunset in the searched city's own local time.
// "locale" is optional; tests pass one so the result does not depend on the computer's settings.
export function localTime(unix: number, offsetSeconds: number, locale?: string): string {
  return new Date((unix + offsetSeconds) * 1000).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

// The server sends Celsius. Convert only when showing Fahrenheit.
export function toDisplayTemp(celsius: number, units: Units): number {
  return Math.round(units === "C" ? celsius : (celsius * 9) / 5 + 32);
}

// Wind arrives in metres per second. Show mph for Fahrenheit users.
export function windText(metresPerSecond: number, units: Units): string {
  return units === "C" ? `${metresPerSecond} m/s` : `${Math.round(metresPerSecond * 2.237)} mph`;
}

// The forecast has a reading every 3 hours. Keep one per day (midday).
export function pickMiddayReadings(list: ForecastReading[]): ForecastReading[] {
  return list.filter((item) => item.dt_txt.includes("12:00:00"));
}
