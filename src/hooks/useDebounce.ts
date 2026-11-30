import { useEffect, useState } from "react";

// Returns the value only after it has stopped changing for "delay" milliseconds.
// <T> means it works for any kind of value: text, numbers ...
export function useDebounce<T>(value: T, delay = 600): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    // Cleanup: every new keystroke cancels the previous timer
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
