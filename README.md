# Sky Net

A weather app with a React front end and a small Node server that keeps the API key secret.
Search any city and see the current weather, a 5-day forecast and a background that changes with the weather.

![Sky Net on desktop](docs/desktop.png)
![Sky Net on a phone](docs/mobile.png)

## Features

- Current conditions and a 5-day forecast
- Search as you type, with a 600 ms pause (debounce) so one word sends one request
- Celsius and Fahrenheit toggle, and the last city and unit are remembered
- Loading placeholder, clear error messages and a "Try again" button
- Cached answers (switching back to a recent city is instant)
- Old requests are cancelled, so a slow answer can never replace a newer one
- Automatic retries for server or network problems (a wrong city is not retried)
- The OpenWeather API key stays on the server and never reaches the browser

## How it works

```
Browser (React)  ->  Your server (Node + Express)  ->  OpenWeather
   /api/weather        adds the secret key
   /api/forecast       passes the real status code back
```

| Part | Where | Job |
|---|---|---|
| Page | `src/App.jsx` | Draws the screen from the data |
| Data hook | `src/hooks/useWeather.js` | Fetching, caching, cancelling and retrying with TanStack Query |
| Debounce hook | `src/hooks/useDebounce.js` | Waits for typing to pause |
| Server | `server/weather.js` | Proxy routes `GET /api/weather?city=` and `GET /api/forecast?city=` |

## Tech

React, Vite, TanStack Query, Node.js, Express, OpenWeather API.

## Run it locally

You need Node 20.6 or newer and a free OpenWeather API key.

```bash
npm install
```

Create a file named `.env` in the project root (it is ignored by Git):

```
OPENWEATHER_KEY=your_key_here
```

Start the server and the page in two terminals:

```bash
npm run server   # node --env-file=.env server/weather.js
npm run dev
```

Open the address that `npm run dev` prints (usually http://localhost:5173).

## Status codes the server uses

| Code | Meaning |
|---|---|
| 200 | Success |
| 400 | No city given |
| 401 | The API key was rejected |
| 404 | City not found |
| 502 | The weather service could not be reached |

## What I learned

- Why the key lives on a server and how a proxy passes requests through
- How a custom hook separates fetching from drawing the screen
- Why TanStack Query caches per city, and why only some errors should be retried
- How debounce and AbortController stop old answers overwriting new ones

## Next steps

TypeScript, automated tests (Vitest and React Testing Library), a live deployment, and favourite cities.
