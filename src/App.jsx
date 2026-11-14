import { useEffect, useState } from "react";
import { useDebounce } from "./hooks/useDebounce";
import { useWeather } from "./hooks/useWeather";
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

function Stat({ label, value }) {
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function App() {
  const saved = localStorage.getItem("lastCity") || "";
  const [city, setCity] = useState(saved); // what is typed in the box
  const [activeCity, setActiveCity] = useState(saved); // what we are really looking up
  const [units, setUnits] = useState(() => localStorage.getItem("units") || "C");

  // Search as you type, but only after typing pauses for 600 ms
  const pausedCity = useDebounce(city.trim(), 600);
  useEffect(() => {
    setActiveCity(pausedCity);
  }, [pausedCity]);

  // The custom hook does all the fetching, caching, cancelling and retrying
  const { data, error, isLoading, isError, refetch } = useWeather(activeCity);
  const weather = data?.now;
  const forecast = data?.days ?? [];

  // Remember the last city that worked
  useEffect(() => {
    if (data) localStorage.setItem("lastCity", activeCity);
  }, [data, activeCity]);

  function search(e) {
    e.preventDefault();
    setActiveCity(city.trim()); // pressing Search skips the waiting
  }

  function pick(name) {
    setCity(name);
    setActiveCity(name);
  }

  function changeUnits(u) {
    setUnits(u);
    localStorage.setItem("units", u);
  }

  const sky = weather ? skyOf(weather) : "idle";
  const night = weather ? weather.weather[0].icon.endsWith("n") : false;
  // The server sends Celsius. Convert only when showing Fahrenheit.
  const t = (c) => Math.round(units === "C" ? c : (c * 9) / 5 + 32);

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
          <button disabled={isLoading}>{isLoading ? "Searching..." : "Search"}</button>
        </form>

        <div className="chips">
          {QUICK_CITIES.map((name) => (
            <button key={name} type="button" className="chip" onClick={() => pick(name)}>
              {name}
            </button>
          ))}
          <div className="units" role="group" aria-label="Temperature units">
            <button type="button" className={units === "C" ? "on" : ""} aria-pressed={units === "C"} onClick={() => changeUnits("C")}>
              °C
            </button>
            <button type="button" className={units === "F" ? "on" : ""} aria-pressed={units === "F"} onClick={() => changeUnits("F")}>
              °F
            </button>
          </div>
        </div>

        <div aria-live="polite">
          {isLoading && <div className="card skeleton" aria-label="Loading weather" />}

          {!isLoading && isError && (
            <div className="card error" role="alert">
              <h2>Something went wrong</h2>
              <p>{error.message}</p>
              <button type="button" className="retry" onClick={() => refetch()}>Try again</button>
            </div>
          )}

          {!isLoading && !isError && !weather && (
            <div className="card">
              <p className="hint">Search a city, or pick one above, to see the weather.</p>
            </div>
          )}

          {!isLoading && weather && (
            <section className="card" key={weather.id}>
              <div className="place">
                <h2>{weather.name}, {weather.sys.country}</h2>
                <p className="desc">{weather.weather[0].description}</p>
              </div>

              <div className="now">
                <div>
                  <p className="temp">{t(weather.main.temp)}°</p>
                  <p className="range">
                    H {t(weather.main.temp_max)}° · L {t(weather.main.temp_min)}°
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
                <Stat label="Feels like" value={`${t(weather.main.feels_like)}°`} />
                <Stat label="Humidity" value={`${weather.main.humidity}%`} />
                <Stat
                  label="Wind"
                  value={units === "C" ? `${weather.wind.speed} m/s` : `${Math.round(weather.wind.speed * 2.237)} mph`}
                />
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
                    <strong>{t(d.main.temp)}°</strong>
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
