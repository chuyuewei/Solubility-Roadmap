import { useEffect, useState } from "react";

import type { Dispatch, SetStateAction } from "react";

const PREFIX = "solubility-roadmap:";

export function usePreference<T>(
  key: string,
  initialValue: T,
): [T, Dispatch<SetStateAction<T>>] {
  const storageKey = `${PREFIX}${key}`;

  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }

    try {
      const stored = window.localStorage.getItem(storageKey);

      if (stored === null) {
        return initialValue;
      }

      const parsed: unknown = JSON.parse(stored);

      if (typeof parsed !== typeof initialValue) {
        return initialValue;
      }

      return parsed as T;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Storage may be unavailable in private browsing.
      // The preference remains available in memory.
    }
  }, [storageKey, value]);

  return [value, setValue];
}
