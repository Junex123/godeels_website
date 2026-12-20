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

type SavedListingsContextType = {
  savedIds: string[];
  toggleSaved: (id: string) => void;
  isSaved: (id: string) => boolean;
};

const SavedListingsContext = createContext<SavedListingsContextType | undefined>(
  undefined
);

export function SavedListingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const hasLoaded = useRef(false);

  useEffect(() => {
    const stored = localStorage.getItem("home-in-saved-listings");
    if (stored) {
      // One-time hydration from localStorage on mount — client-only data that
      // can't be read during SSR, so a lazy useState initializer would cause
      // a hydration mismatch. This intentionally costs one extra render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSavedIds(JSON.parse(stored));
    }
    hasLoaded.current = true;
  }, []);

  useEffect(() => {
    if (!hasLoaded.current) return;
    localStorage.setItem("home-in-saved-listings", JSON.stringify(savedIds));
  }, [savedIds]);

  const toggleSaved = useCallback((id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds]
  );

  const value = useMemo(
    () => ({
      savedIds,
      toggleSaved,
      isSaved,
    }),
    [savedIds, toggleSaved, isSaved]
  );

  return (
    <SavedListingsContext.Provider value={value}>
      {children}
    </SavedListingsContext.Provider>
  );
}

export function useSavedListings() {
  const context = useContext(SavedListingsContext);

  if (!context) {
    throw new Error("useSavedListings must be used within SavedListingsProvider");
  }

  return context;
}
