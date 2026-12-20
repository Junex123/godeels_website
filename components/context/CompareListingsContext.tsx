"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type CompareListingsContextType = {
  compareIds: string[];
  toggleCompare: (id: string) => void;
  isCompared: (id: string) => boolean;
};

const CompareListingsContext = createContext<
  CompareListingsContextType | undefined
>(undefined);

export function CompareListingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const hasLoaded = useRef(false);

  useEffect(() => {
    const stored = localStorage.getItem("home-in-compare-listings");
    if (stored) {
      // One-time hydration from localStorage on mount — client-only data that
      // can't be read during SSR, so a lazy useState initializer would cause
      // a hydration mismatch. This intentionally costs one extra render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCompareIds(JSON.parse(stored));
    }
    hasLoaded.current = true;
  }, []);

  useEffect(() => {
    if (!hasLoaded.current) return;
    localStorage.setItem("home-in-compare-listings", JSON.stringify(compareIds));
  }, [compareIds]);

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }

      if (prev.length >= 3) return prev;

      return [...prev, id];
    });
  }, []);

  const isCompared = useCallback(
    (id: string) => compareIds.includes(id),
    [compareIds]
  );

  const value = useMemo(
    () => ({
      compareIds,
      toggleCompare,
      isCompared,
    }),
    [compareIds, toggleCompare, isCompared]
  );

  return (
    <CompareListingsContext.Provider value={value}>
      {children}
    </CompareListingsContext.Provider>
  );
}

export function useCompareListings() {
  const context = useContext(CompareListingsContext);

  if (!context) {
    throw new Error("useCompareListings must be used within provider");
  }

  return context;
}
