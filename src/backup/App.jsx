import { useState } from "react";
import "./App.css";

const QUICK_CITIES = ["London", "Tokyo", "New York", "Sydney"];

// Decide the background "sky" from the weather data
function skyOf(w) {
  const { main, icon } = w.weather[0];
  if (main === "Clear") return icon.endsWith("n") ? "clear-night" : "clear-day";
  if (main === "Clouds") return "clouds";
  if (main === "Rain" || main === "Drizzle") return "rain";
  if (main === "Thunderstorm") return "storm";
  if (main === "Snow") return "snow";
  return "mist";
}

// Sunrise/sunset in the searched city's own local time
function localTime(unix, offset) {
  return new Date((unix + offset) * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

// Ask the server for JSON. Throws an error with a clear message if it fails.
async function getJson(path) {
  const res = await fetch(path);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Can't reach the server. Is it running?");
  return data;
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load(name) {
    setLoading(true);
    setError("");
    try {
      const q = encodeURIComponent(name);
      const [now, next] = await Promise.all([
        getJson(`/api/weather?city=${q}`),
        getJson(`/api/forecast?city=${q}`),
      ]);
      setWeather(now);
      // The forecast has a reading every 3 hours. Keep one per day (midday).
      setForecast(next.list.filter((item) => item.dt_txt.includes("12:00:00")));
    } catch (err) {
      setWeather(null);
      setForecast([]);
      setError(err instanceof TypeError ? "Can't reach the server. Is it running?" : err.message);
    } finally {
      setLoading(false);
    }
  }

  function search(e) {
    e.preventDefault();
    load(city);
  }

  function pick(name) {
    setCity(name);
    load(name);
  }

  const sky = weather ? skyOf(weather) : "idle";
  const night = weather ? weather.weather[0].icon.endsWith("n") : false;

  return (
    <div className="app" data-sky={sky} data-night={night}>
      <div className="wrap">
        <header>
          <h1 className="brand">
            <span className="dot" aria-hidden="true" />
            Sky Net
          </h1>
          <p className="tag">Live weather, served by your own server</p>
        </header>

        <form className="search" onSubmit={search} role="search">
          <label htmlFor="city" className="sr">City name</label>
          <input
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search any city..."
            autoComplete="off"
          />
          <button disabled={loading}>{loading ? "Searching..." : "Search"}</button>
        </form>

        <div className="chips">
          {QUICK_CITIES.map((name) => (
            <button key={name} type="button" className="chip" onClick={() => pick(name)} disabled={loading}>
              {name}
            </button>
          ))}
        </div>

        <div aria-live="polite">
          {loading && <div className="card skeleton" aria-label="Loading weather" />}

          {!loading && error && (
            <div className="card error" role="alert">
              <h2>Something went wrong</h2>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && !weather && (
            <div className="card">
              <p className="hint">Search a city, or pick one above, to see the weather.</p>
            </div>
          )}

          {!loading && weather && (
            <section className="card" key={weather.id}>
              <div className="place">
                <h2>{weather.name}, {weather.sys.country}</h2>
                <p className="desc">{weather.weather[0].description}</p>
              </div>

              <div className="now">
                <div>
                  <p className="temp">{Math.round(weather.main.temp)}°</p>
                  <p className="range">
                    H {Math.round(weather.main.temp_max)}° · L {Math.round(weather.main.temp_min)}°
                  </p>
                </div>
                <img
                  className="icon"
                  src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
                  alt=""
                  width="140"
                  height="140"
                />
              </div>

              <dl className="stats">
                <Stat label="Feels like" value={`${Math.round(weather.main.feels_like)}°`} />
                <Stat label="Humidity" value={`${weather.main.humidity}%`} />
                <Stat label="Wind" value={`${weather.wind.speed} m/s`} />
                <Stat label="Pressure" value={`${weather.main.pressure} hPa`} />
                <Stat label="Sunrise" value={localTime(weather.sys.sunrise, weather.timezone)} />
                <Stat label="Sunset" value={localTime(weather.sys.sunset, weather.timezone)} />
              </dl>

              <h3 className="next-title">Next days</h3>
              <ul className="days">
                {forecast.map((d) => (
                  <li key={d.dt}>
                    <span>{new Date(d.dt * 1000).toLocaleDateString([], { weekday: "short" })}</span>
                    <img
                      src={`https://openweathermap.org/img/wn/${d.weather[0].icon}.png`}
                      alt={d.weather[0].description}
                      width="48"
                      height="48"
                    />
                    <strong>{Math.round(d.main.temp)}°</strong>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
