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
import { AppState } from 'react-native';

import {
  EMPTY_READING_RECORD,
  localDateString,
  recordRead as applyRead,
  todayReadCount,
  type ReadingRecord,
} from './readingTracker';
import { loadReadingRecord, saveReadingRecord } from './storage';

type ReadingTrackerState = {
  todayReadCount: number;
  /** Records a read for today and resolves with today's new count. */
  recordRead: (title: string) => Promise<number>;
};

const ReadingTrackerContext = createContext<ReadingTrackerState | null>(null);

export function ReadingTrackerProvider({ children }: { children: ReactNode }) {
  const [record, setRecord] = useState<ReadingRecord>(EMPTY_READING_RECORD);
  const [today, setToday] = useState(localDateString);
  const [initialLoad] = useState(() =>
    loadReadingRecord().catch((error: unknown) => {
      console.warn('Failed to load the reading record', error);
      return EMPTY_READING_RECORD;
    }),
  );
  // Serializes reads against the persisted record so two quick taps cannot drop a title. The chain
  // never rejects, so one failed write cannot reset today's count.
  const pending = useRef(initialLoad);

  useEffect(() => {
    void initialLoad.then(setRecord);
  }, [initialLoad]);

  // The quota resets lazily by date. Re-read the date when the app comes back to the foreground,
  // or a reader blocked yesterday would stay blocked until a cold start.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(localDateString());
    });
    return () => subscription.remove();
  }, []);

  const recordRead = useCallback((title: string) => {
    const date = localDateString();
    const next = pending.current.then(async (current) => {
      const updated = applyRead(current, title, date);
      if (updated === current) return current;
      try {
        await saveReadingRecord(updated);
      } catch (error) {
        // Keep counting in memory: dropping the read would hand out a free article.
        console.warn(`Failed to save the read of "${title}"`, error);
      }
      return updated;
    });
    pending.current = next;
    return next.then((updated) => {
      setRecord(updated);
      setToday(date);
      return todayReadCount(updated, date);
    });
  }, []);

  const value = useMemo(
    () => ({ todayReadCount: todayReadCount(record, today), recordRead }),
    [record, today, recordRead],
  );
  return <ReadingTrackerContext.Provider value={value}>{children}</ReadingTrackerContext.Provider>;
}

export function useReadingTracker(): ReadingTrackerState {
  const state = useContext(ReadingTrackerContext);
  if (!state) throw new Error('useReadingTracker must be used inside <ReadingTrackerProvider>');
  return state;
}
