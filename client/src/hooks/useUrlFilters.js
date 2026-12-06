import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

export default function useUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const updateFilters = useCallback(
    (updates) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          Object.entries(updates).forEach(([key, value]) => {
            if (!value || value === "ALL") next.delete(key);
            else next.set(key, value);
          });
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return { searchParams, updateFilters };
}
