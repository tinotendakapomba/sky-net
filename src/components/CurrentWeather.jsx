export default function CurrentWeather({ data }) {
  return (
    <section aria-labelledby="current-heading" className="p-6 rounded border border-stone-300 bg-white dark:bg-stone-800 dark:border-stone-600">
      <h2 id="current-heading" className="text-2xl font-bold text-stone-900 dark:text-stone-50">
        {data.name}, {data.sys.country}
      </h2>
      <p className="mt-1 capitalize text-stone-700 dark:text-stone-300">{data.weather[0].description}</p>
      <p className="mt-4 text-6xl font-bold text-stone-900 dark:text-stone-50">{Math.round(data.main.temp)}°C</p>
      <dl className="mt-4 grid grid-cols-3 gap-4 text-stone-800 dark:text-stone-200">
        <div><dt className="text-sm text-stone-600 dark:text-stone-400">Feels like</dt><dd>{Math.round(data.main.feels_like)}°C</dd></div>
        <div><dt className="text-sm text-stone-600 dark:text-stone-400">Humidity</dt><dd>{data.main.humidity}%</dd></div>
        <div><dt className="text-sm text-stone-600 dark:text-stone-400">Wind</dt><dd>{data.wind.speed} m/s</dd></div>
      </dl>
    </section>
  );
}
