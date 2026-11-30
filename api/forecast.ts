import { relay } from "../server/openweather.js";

// Vercel turns this file into the address /api/forecast.
export function GET(request: Request): Promise<Response> {
  return relay("forecast", request);
}
