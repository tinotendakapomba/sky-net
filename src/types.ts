// The shapes of the data OpenWeather sends back. We list only the fields the app uses.

export interface WeatherCondition {
  main: string; // "Clear", "Clouds", "Rain" ...
  description: string; // "light rain"
  icon: string; // "10d" (the letter d or n means day or night)
}

export interface CurrentWeather {
  id: number;
  name: string;
  timezone: number; // seconds away from UTC
  sys: { country: string; sunrise: number; sunset: number };
  weather: WeatherCondition[];
  main: { temp: number; feels_like: number; temp_min: number; temp_max: number; humidity: number; pressure: number };
  wind: { speed: number };
}

// One forecast reading (the API sends one every 3 hours)
export interface ForecastReading {
  dt: number;
  dt_txt: string; // "2026-11-20 12:00:00"
  main: { temp: number };
  weather: WeatherCondition[];
}

export interface ForecastResponse {
  list: ForecastReading[];
}

// What the useWeather hook gives the page
export interface WeatherData {
  now: CurrentWeather;
  days: ForecastReading[];
}

export type Units = "C" | "F";

export type SkyName = "clear-day" | "clear-night" | "clouds" | "rain" | "storm" | "snow" | "mist";
