import { relay } from "../server/openweather.js";

// Vercel turns this file into the address /api/weather. A function named GET answers GET requests.
export function GET(request: Request): Promise<Response> {
  return relay("weather", request);
}
