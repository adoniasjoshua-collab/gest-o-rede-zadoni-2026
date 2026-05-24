import { useEffect, useState } from "react";

const STORAGE_KEY = "zadoni:isAdmin";

export function useIsAdmin() {
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(isAdmin));
    } catch {
      // ignore
    }
  }, [isAdmin]);

  return {
    isAdmin,
    setIsAdmin,
    toggle: () => setIsAdmin((v) => !v),
  } as const;
}
