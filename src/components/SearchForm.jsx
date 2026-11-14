import { useState } from "react";

export default function SearchForm({ onSearch, disabled }) {
  const [city, setCity] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (city.trim()) onSearch(city.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2" role="search">
      <label htmlFor="city" className="sr-only">City name</label>
      <input
        id="city"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Try Harare, London, Tokyo..."
        className="flex-1 p-3 rounded border border-stone-400 bg-white text-stone-900 dark:bg-stone-800 dark:text-stone-50 dark:border-stone-600"
      />
      <button
        disabled={disabled}
        className="px-5 py-3 rounded bg-sky-800 text-white hover:bg-sky-900 disabled:opacity-60"
      >
        Search
      </button>
    </form>
  );
}
