import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { Article } from '../model/article';
import { fetchArticles } from '../network/articlesService';
import { errorMessage } from './purchases';

export type ArticlesState =
  | { status: 'loading' }
  | { status: 'success'; articles: Article[] }
  | { status: 'error'; message: string };

type ArticlesContextValue = { state: ArticlesState; reload: () => void };

const ArticlesContext = createContext<ArticlesContextValue | null>(null);

export function ArticlesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ArticlesState>({ status: 'loading' });

  const load = useCallback(() => {
    fetchArticles().then(
      (articles) => setState({ status: 'success', articles }),
      (error) => setState({ status: 'error', message: errorMessage(error) }),
    );
  }, []);

  useEffect(load, [load]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    load();
  }, [load]);

  const value = useMemo(() => ({ state, reload }), [state, reload]);
  return <ArticlesContext.Provider value={value}>{children}</ArticlesContext.Provider>;
}

export function useArticles(): ArticlesContextValue {
  const value = useContext(ArticlesContext);
  if (!value) throw new Error('useArticles must be used inside <ArticlesProvider>');
  return value;
}
