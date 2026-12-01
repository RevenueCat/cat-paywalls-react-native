export type Article = {
  /** Identity: bookmarks, read tracking and list keys all key off the title. */
  title: string;
  content: string;
  description: string;
  author: string;
  date: string;
  cover: string;
  premium: boolean;
};

/**
 * Decodes one feed entry. `premium` is absent from the payload for free articles, so it must
 * default to false.
 */
export function decodeArticle(json: unknown): Article {
  if (typeof json !== 'object' || json === null) {
    throw new Error(`Expected an article object, got ${JSON.stringify(json)}`);
  }
  const entry = json as Record<string, unknown>;
  return {
    title: requireString(entry, 'title'),
    content: requireString(entry, 'content'),
    description: requireString(entry, 'description'),
    author: requireString(entry, 'author'),
    date: requireString(entry, 'date'),
    cover: requireString(entry, 'cover'),
    premium: entry.premium === true,
  };
}

export function decodeArticles(json: unknown): Article[] {
  if (!Array.isArray(json)) {
    throw new Error('Expected the articles feed to be a JSON array');
  }
  return json.map(decodeArticle);
}

function requireString(entry: Record<string, unknown>, key: string): string {
  const value = entry[key];
  if (typeof value !== 'string') {
    throw new Error(`Article field "${key}" must be a string`);
  }
  return value;
}
