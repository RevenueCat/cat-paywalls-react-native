import { decodeArticle, decodeArticles } from '../article';

const freeEntry = {
  title: 'Cat Titles',
  content: 'Cat Content',
  description: 'Cat description',
  author: 'Cat Author',
  date: 'Cat Date',
  cover: 'Cat Cover',
};

describe('decodeArticle', () => {
  it('defaults premium to false when the key is absent', () => {
    expect(decodeArticle(freeEntry).premium).toBe(false);
  });

  it('decodes premium: true', () => {
    expect(decodeArticle({ ...freeEntry, premium: true }).premium).toBe(true);
  });

  it('treats a non-boolean premium value as free', () => {
    expect(decodeArticle({ ...freeEntry, premium: 'true' }).premium).toBe(false);
  });

  it('keeps every field and ignores unknown keys', () => {
    expect(decodeArticle({ ...freeEntry, extra: 1 })).toEqual({ ...freeEntry, premium: false });
  });

  it('names the missing field', () => {
    const { author: _author, ...withoutAuthor } = freeEntry;
    expect(() => decodeArticle(withoutAuthor)).toThrow('Article field "author" must be a string');
  });
});

describe('decodeArticles', () => {
  it('decodes a feed in order', () => {
    const articles = decodeArticles([freeEntry, { ...freeEntry, title: 'Second', premium: true }]);
    expect(articles.map((a) => [a.title, a.premium])).toEqual([
      ['Cat Titles', false],
      ['Second', true],
    ]);
  });

  it('rejects a payload that is not an array', () => {
    expect(() => decodeArticles({ articles: [] })).toThrow('JSON array');
  });
});
