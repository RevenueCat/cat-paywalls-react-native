import { ARTICLES_URL, fetchArticles } from '../articlesService';

function fakeFetch(status: number, body: unknown): typeof fetch {
  return jest.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  })) as unknown as typeof fetch;
}

it('pins the gist revision that carries the premium flag', () => {
  expect(ARTICLES_URL).toContain('/raw/1376ef30281e9c9c0322c88281ea09d572b892a4/articles.json');
});

it('fetches and decodes the feed', async () => {
  const fetchImpl = fakeFetch(200, [
    {
      title: 'A',
      content: 'c',
      description: 'd',
      author: 'x',
      date: '2026-11-30',
      cover: 'u',
      premium: true,
    },
  ]);
  const articles = await fetchArticles(fetchImpl);
  expect(fetchImpl).toHaveBeenCalledWith(ARTICLES_URL);
  expect(articles).toHaveLength(1);
  expect(articles[0].premium).toBe(true);
});

it('reports the HTTP status on failure', async () => {
  await expect(fetchArticles(fakeFetch(503, null))).rejects.toThrow('HTTP 503');
});
