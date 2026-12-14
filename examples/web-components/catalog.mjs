// The bookshop's catalog and its one search tool, which the MCP server of server.mjs serves to the chat.


export const BOOKS = [
  { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', mood: ['thoughtful', 'imaginative'], pages: 304 },
  { title: 'Piranesi', author: 'Susanna Clarke', mood: ['dreamy', 'calm', 'mysterious'], pages: 272 },
  { title: 'The Hobbit', author: 'J. R. R. Tolkien', mood: ['cosy', 'adventurous', 'magical'], pages: 310 },
  { title: 'Project Hail Mary', author: 'Andy Weir', mood: ['funny', 'adventurous', 'hopeful'], pages: 496 },
  { title: 'Gilead', author: 'Marilynne Robinson', mood: ['calm', 'thoughtful', 'reflective'], pages: 247 },

  { title: 'The Alchemist', author: 'Paulo Coelho', mood: ['inspiring', 'hopeful', 'reflective'], pages: 208 },
  { title: 'The Little Prince', author: 'Antoine de Saint-Exupery', mood: ['dreamy', 'thoughtful', 'magical'], pages: 96 },
  { title: 'Atomic Habits', author: 'James Clear', mood: ['practical', 'inspiring', 'growth'], pages: 320 },
  { title: 'Educated', author: 'Tara Westover', mood: ['thoughtful', 'emotional', 'inspiring'], pages: 352 },
  { title: 'The Midnight Library', author: 'Matt Haig', mood: ['hopeful', 'thoughtful', 'dreamy'], pages: 304 },
  { title: 'Before the Coffee Gets Cold', author: 'Toshikazu Kawaguchi', mood: ['calm', 'emotional', 'thoughtful'], pages: 213 },
  { title: 'The Seven Husbands of Evelyn Hugo', author: 'Taylor Jenkins Reid', mood: ['romantic', 'dramatic', 'emotional'], pages: 400 },
  { title: 'Where the Crawdads Sing', author: 'Delia Owens', mood: ['mysterious', 'romantic', 'thoughtful'], pages: 368 },
  { title: 'Eleanor Oliphant Is Completely Fine', author: 'Gail Honeyman', mood: ['funny', 'emotional', 'hopeful'], pages: 336 },
  { title: 'The Song of Achilles', author: 'Madeline Miller', mood: ['romantic', 'emotional', 'imaginative'], pages: 416 },
  { title: 'Circe', author: 'Madeline Miller', mood: ['magical', 'imaginative', 'adventurous'], pages: 400 },
  { title: 'The Silent Patient', author: 'Alex Michaelides', mood: ['mysterious', 'suspenseful', 'dark'], pages: 336 },
  { title: 'A Man Called Ove', author: 'Fredrik Backman', mood: ['funny', 'emotional', 'hopeful'], pages: 337 },
  { title: 'The House in the Cerulean Sea', author: 'TJ Klune', mood: ['cosy', 'magical', 'uplifting'], pages: 394 },
  { title: 'The Psychology of Money', author: 'Morgan Housel', mood: ['practical', 'thoughtful', 'inspiring'], pages: 256 },
];


// The catalog's mood words, offered to the model as the only values of `mood`: a word outside them, such as
// cozy for the catalog's cosy, would find no book.
export const MOODS = [...new Set(BOOKS.flatMap((book) => book.mood))].sort();

// A limit above the longest book filters nothing, so the schema stops there.
const LONGEST_BOOK = Math.max(...BOOKS.map((book) => book.pages));

export const SEARCH_BOOKS = 'search_books';

export const BOOK_TOOLS = [
  {
    name: SEARCH_BOOKS,
    description: 'Find books in the catalog by mood and maximum length.',
    inputSchema: {
      type: 'object',
      properties: {
        mood: { type: 'string', enum: MOODS, description: 'The mood the visitor asks for. Leave it out for any mood.' },
        maxPages: {
          type: 'number',
          maximum: LONGEST_BOOK,
          description: 'The most pages a book may have. Leave it out for any length.',
        },
      },
    },
    // readOnlyHint tells an MCP client that the search only reads the catalog, so the client may run it without
    // asking the visitor first.
    annotations: { readOnlyHint: true },
  },
];

// The page limit the model sent. A model may write it as text, such as "300", so a numeric string counts as the
// number it names, and null or no value means any length. Any other value is an error the model reads and corrects,
// since a search without the limit would offer books longer than the visitor asked for.
export function readMaxPages(value) {
  if (value === undefined || value === null) {
    return { maxPages: Infinity };
  }
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof number === 'number' && Number.isFinite(number)) {
    return { maxPages: number };
  }
  return { error: `maxPages must be a number of pages, such as 300, or left out. It was ${JSON.stringify(value)}.` };
}

// The books of the mood and the page limit, or the error the model reads when maxPages is not a number.
export function searchBooks(args) {
  const limit = readMaxPages(args.maxPages);
  if ('error' in limit) {
    return limit;
  }
  const mood = typeof args.mood === 'string' ? args.mood.toLowerCase() : null;
  return { books: BOOKS.filter((book) => (!mood || book.mood.includes(mood)) && book.pages <= limit.maxPages) };
}
