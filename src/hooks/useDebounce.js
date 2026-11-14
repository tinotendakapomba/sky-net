import { useEffect, useState } from "react";

// Returns the value only after it has stopped changing for "delay" milliseconds.
export function useDebounce(value, delay = 600) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    // Cleanup: every new keystroke cancels the previous timer
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
