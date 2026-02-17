"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BookCard } from "@/components/book/book-card";
import { Search, Loader2 } from "lucide-react";

interface BookResult {
  googleBooksId: string;
  title: string;
  authors: string[];
  coverUrl: string | null;
  genres: string[];
}

const GENRES = [
  "Fiction",
  "Science Fiction",
  "Fantasy",
  "Romance",
  "Thriller",
  "Mystery",
  "Non-Fiction",
  "Biography",
  "History",
  "Science",
  "Philosophy",
  "Poetry",
];

export function BooksContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [books, setBooks] = useState<BookResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`/api/books/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setBooks(data.books ?? []);
    } catch {
      setBooks([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (initialQuery) {
      doSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/books?q=${encodeURIComponent(query)}`);
    doSearch(query);
  }

  function handleGenreClick(genre: string) {
    setQuery(genre);
    router.push(`/books?q=${encodeURIComponent(genre)}`);
    doSearch(genre);
  }

  return (
    <div className="py-8">
      <h1 className="mb-6 font-serif text-3xl font-bold">Browse Books</h1>

      {/* Search bar */}
      <form onSubmit={handleSubmit} className="mb-8 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by title, author, or ISBN..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
        </Button>
      </form>

      {/* Genre chips */}
      <div className="mb-8 flex flex-wrap gap-2">
        {GENRES.map((genre) => (
          <button
            key={genre}
            onClick={() => handleGenreClick(genre)}
            className="rounded-full border border-border bg-secondary px-3 py-1 text-sm text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {!loading && books.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {books.map((book) => (
            <BookCard
              key={book.googleBooksId}
              id={book.googleBooksId}
              title={book.title}
              authors={book.authors}
              coverUrl={book.coverUrl}
            />
          ))}
        </div>
      )}

      {!loading && searched && books.length === 0 && (
        <div className="py-20 text-center text-muted-foreground">
          No books found. Try a different search term.
        </div>
      )}

      {!loading && !searched && (
        <div className="py-20 text-center text-muted-foreground">
          Search for a book or pick a genre above to get started.
        </div>
      )}
    </div>
  );
}
