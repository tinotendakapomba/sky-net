export default function Forecast({ days }) {
  return (
    <section aria-labelledby="forecast-heading">
      <h2 id="forecast-heading" className="mb-3 text-xl font-bold text-stone-900 dark:text-stone-50">5-day forecast</h2>
      <ul className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {days.map((d) => (
          <li key={d.day} className="p-3 text-center rounded border border-stone-300 bg-white dark:bg-stone-800 dark:border-stone-600">
            <p className="font-semibold text-stone-900 dark:text-stone-50">{d.day}</p>
            <p className="text-2xl text-stone-900 dark:text-stone-50">{Math.round(d.temp)}°</p>
            <p className="text-sm text-stone-600 dark:text-stone-400">{d.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
