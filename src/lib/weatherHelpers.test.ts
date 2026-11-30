import { describe, it, expect } from "vitest";
import { localTime, pickMiddayReadings, skyOf, toDisplayTemp, windText } from "./weatherHelpers";
import type { CurrentWeather, ForecastReading } from "../types";

// A complete weather object, so each test only sets what it cares about
const weatherWith = (main: string, icon: string): CurrentWeather => ({
  id: 1,
  name: "Testville",
  timezone: 0,
  sys: { country: "GB", sunrise: 0, sunset: 0 },
  weather: [{ main, description: "", icon }],
  main: { temp: 0, feels_like: 0, temp_min: 0, temp_max: 0, humidity: 0, pressure: 0 },
  wind: { speed: 0 },
});

describe("skyOf", () => {
  it("picks a day sky for clear weather in the day", () => {
    expect(skyOf(weatherWith("Clear", "01d"))).toBe("clear-day");
  });

  it("picks a night sky for clear weather at night", () => {
    expect(skyOf(weatherWith("Clear", "01n"))).toBe("clear-night");
  });

  it("picks clouds", () => {
    expect(skyOf(weatherWith("Clouds", "04d"))).toBe("clouds");
  });

  it("treats rain and drizzle the same", () => {
    expect(skyOf(weatherWith("Rain", "10d"))).toBe("rain");
    expect(skyOf(weatherWith("Drizzle", "09d"))).toBe("rain");
  });

  it("picks storm and snow", () => {
    expect(skyOf(weatherWith("Thunderstorm", "11d"))).toBe("storm");
    expect(skyOf(weatherWith("Snow", "13d"))).toBe("snow");
  });

  it("falls back to mist for anything else", () => {
    expect(skyOf(weatherWith("Mist", "50d"))).toBe("mist");
    expect(skyOf(weatherWith("Tornado", "50d"))).toBe("mist");
  });
});

describe("localTime", () => {
  // 1700000000 is 22:13:20 UTC on 14 November 2023
  it("shows the time in UTC when the offset is zero", () => {
    expect(localTime(1700000000, 0, "en-GB")).toBe("22:13");
  });

  it("adds the city's offset", () => {
    expect(localTime(1700000000, 3600, "en-GB")).toBe("23:13");
  });

  it("rolls over midnight", () => {
    expect(localTime(1700000000, 7200, "en-GB")).toBe("00:13");
  });
});

describe("toDisplayTemp", () => {
  it("leaves Celsius alone, rounded", () => {
    expect(toDisplayTemp(21.6, "C")).toBe(22);
  });

  it("converts freezing and boiling to Fahrenheit", () => {
    expect(toDisplayTemp(0, "F")).toBe(32);
    expect(toDisplayTemp(100, "F")).toBe(212);
  });

  it("converts and rounds a normal temperature", () => {
    expect(toDisplayTemp(36.6, "F")).toBe(98);
  });

  it("handles the point where both scales agree", () => {
    expect(toDisplayTemp(-40, "F")).toBe(-40);
  });
});

describe("windText", () => {
  it("shows metres per second for Celsius", () => {
    expect(windText(5, "C")).toBe("5 m/s");
  });

  it("shows rounded miles per hour for Fahrenheit", () => {
    expect(windText(10, "F")).toBe("22 mph");
  });
});

describe("pickMiddayReadings", () => {
  const reading = (dt_txt: string): ForecastReading => ({ dt: 0, dt_txt, main: { temp: 10 }, weather: [] });

  it("keeps only the 12:00 reading of each day", () => {
    const list = [
      reading("2026-11-20 09:00:00"),
      reading("2026-11-20 12:00:00"),
      reading("2026-11-20 15:00:00"),
      reading("2026-11-21 12:00:00"),
    ];
    expect(pickMiddayReadings(list).map((r) => r.dt_txt)).toEqual(["2026-11-20 12:00:00", "2026-11-21 12:00:00"]);
  });

  it("returns an empty list for an empty forecast", () => {
    expect(pickMiddayReadings([])).toEqual([]);
  });
});
