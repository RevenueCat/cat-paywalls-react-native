import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { loadBookmarks, saveBookmarks } from './storage';

type BookmarksState = {
  bookmarkedTitles: ReadonlySet<string>;
  isBookmarked: (title: string) => boolean;
  toggleBookmark: (title: string) => Promise<void>;
};

const BookmarksContext = createContext<BookmarksState | null>(null);

export function toggleTitle(titles: readonly string[], title: string): string[] {
  return titles.includes(title) ? titles.filter((t) => t !== title) : [...titles, title];
}

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const [titles, setTitles] = useState<string[]>([]);
  const [initialLoad] = useState(() =>
    loadBookmarks().catch((error: unknown) => {
      console.warn('Failed to load bookmarks', error);
      return [] as string[];
    }),
  );
  // Serializes toggles against the persisted list. The chain never rejects, so one failed write
  // cannot make the next toggle start from an empty list.
  const pending = useRef(initialLoad);

  useEffect(() => {
    void initialLoad.then(setTitles);
  }, [initialLoad]);

  const toggleBookmark = useCallback((title: string) => {
    const next = pending.current.then(async (current) => {
      const updated = toggleTitle(current, title);
      try {
        await saveBookmarks(updated);
        return updated;
      } catch (error) {
        console.warn(`Failed to save the bookmark for "${title}"`, error);
        return current;
      }
    });
    pending.current = next;
    return next.then(setTitles);
  }, []);

  const value = useMemo(() => {
    const bookmarkedTitles = new Set(titles);
    return {
      bookmarkedTitles,
      isBookmarked: (title: string) => bookmarkedTitles.has(title),
      toggleBookmark,
    };
  }, [titles, toggleBookmark]);
  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

export function useBookmarks(): BookmarksState {
  const state = useContext(BookmarksContext);
  if (!state) throw new Error('useBookmarks must be used inside <BookmarksProvider>');
  return state;
}
