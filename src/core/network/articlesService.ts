import { decodeArticles, type Article } from '../model/article';

export const ARTICLES_URL =
  'https://gist.githubusercontent.com/skydoves/f3836488f8d4f1bf3e3c239759d92c0d/raw/1376ef30281e9c9c0322c88281ea09d572b892a4/articles.json';

export async function fetchArticles(fetchImpl: typeof fetch = fetch): Promise<Article[]> {
  const response = await fetchImpl(ARTICLES_URL);
  if (!response.ok) {
    throw new Error(`Couldn't load articles (HTTP ${response.status})`);
  }
  return decodeArticles(await response.json());
}
