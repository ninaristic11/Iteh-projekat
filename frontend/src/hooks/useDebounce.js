import { useEffect, useState } from 'react';

// Vraća vrednost tek kad korisnik prestane da kuca (npr. pretraga ne šalje zahtev na svako slovo).
//   const debouncedSearch = useDebounce(search, 300);
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
