const GOOGLE_BOOKS_API = "https://www.googleapis.com/books/v1";

export interface GoogleBookVolume {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    industryIdentifiers?: Array<{ type: string; identifier: string }>;
    pageCount?: number;
    categories?: string[];
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
}

interface GoogleBooksResponse {
  totalItems: number;
  items?: GoogleBookVolume[];
}

export async function searchBooks(
  query: string,
  maxResults = 20,
  startIndex = 0
): Promise<GoogleBooksResponse> {
  const params = new URLSearchParams({
    q: query,
    maxResults: maxResults.toString(),
    startIndex: startIndex.toString(),
  });

  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  if (apiKey) {
    params.set("key", apiKey);
  }

  const res = await fetch(`${GOOGLE_BOOKS_API}/volumes?${params}`);
  if (!res.ok) {
    throw new Error(`Google Books API error: ${res.status}`);
  }

  return res.json();
}

export async function getBookById(
  volumeId: string
): Promise<GoogleBookVolume> {
  const params = new URLSearchParams();
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  if (apiKey) {
    params.set("key", apiKey);
  }

  const res = await fetch(
    `${GOOGLE_BOOKS_API}/volumes/${volumeId}?${params}`
  );
  if (!res.ok) {
    throw new Error(`Google Books API error: ${res.status}`);
  }

  return res.json();
}

export function getHighResCoverUrl(volumeId: string): string {
  return `https://books.google.com/books/content?id=${volumeId}&printsec=frontcover&img=1&zoom=1&source=gbs_api`;
}
