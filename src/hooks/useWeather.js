import { useQuery } from "@tanstack/react-query";

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Ask the server for JSON. "signal" lets TanStack Query cancel the request.
async function getJson(path, signal) {
  let res;
  try {
    res = await fetch(path, { signal });
  } catch (err) {
    if (err.name === "AbortError") throw err; // cancelled on purpose
    throw new ApiError("Can't reach the server. Is it running?", 503);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message || "Can't reach the server. Is it running?", res.status);
  }
  return data;
}

// The custom hook: give it a city, get back data, loading and error state.
export function useWeather(city) {
  return useQuery({
    queryKey: ["weather", city], // one saved answer per city
    enabled: city.length >= 3, // do not search for 1 or 2 letters
    staleTime: 5 * 60 * 1000, // treat an answer as fresh for 5 minutes
    // Retry only problems that may pass (server or network).
    // A wrong city will not fix itself, so it is not retried.
    retry: (failureCount, error) => error.status >= 500 && failureCount < 2,
    queryFn: async ({ signal }) => {
      const q = encodeURIComponent(city);
      const [now, next] = await Promise.all([
        getJson(`/api/weather?city=${q}`, signal),
        getJson(`/api/forecast?city=${q}`, signal),
      ]);
      // One forecast reading per day (midday)
      return { now, days: next.list.filter((item) => item.dt_txt.includes("12:00:00")) };
    },
  });
}
