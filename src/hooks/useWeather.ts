import { useQuery } from "@tanstack/react-query";
import { getJson, shouldRetry } from "../api/client";
import { pickMiddayReadings } from "../lib/weatherHelpers";
import type { CurrentWeather, ForecastResponse, WeatherData } from "../types";

// The custom hook: give it a city, get back data, loading and error state.
export function useWeather(city: string) {
  return useQuery<WeatherData>({
    queryKey: ["weather", city], // one saved answer per city
    enabled: city.length >= 3, // do not search for 1 or 2 letters
    staleTime: 5 * 60 * 1000, // treat an answer as fresh for 5 minutes
    retry: shouldRetry,
    queryFn: async ({ signal }) => {
      const q = encodeURIComponent(city);
      const [now, next] = await Promise.all([
        getJson<CurrentWeather>(`/api/weather?city=${q}`, signal),
        getJson<ForecastResponse>(`/api/forecast?city=${q}`, signal),
      ]);
      return { now, days: pickMiddayReadings(next.list) };
    },
  });
}
