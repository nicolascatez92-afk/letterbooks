"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { StarRating } from "@/components/book/star-rating";
import { LogDialog } from "@/components/diary/log-dialog";
import { BookOpen, Plus, Eye, Loader2, Check, BookMarked } from "lucide-react";

interface BookDetail {
  id: string;
  googleBooksId: string;
  title: string;
  authors: string[];
  coverUrl: string | null;
  description: string | null;
  genres: string[];
  pageCount: number | null;
  publishDate: string | null;
  publisher: string | null;
  isbn13: string | null;
  stats: {
    logCount: number;
    avgRating: number;
    ratingCount: number;
  };
}

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [book, setBook] = useState<BookDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [readingStatus, setReadingStatus] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/books/${id}/status`);
      if (res.ok) {
        const data = await res.json();
        setReadingStatus(data.status);
      }
    } catch {
      // silently fail — user may not be logged in
    }
  }, [id]);

  useEffect(() => {
    async function fetchBook() {
      try {
        const res = await fetch(`/api/books/${id}`);
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setBook(data);
      } catch {
        setError("Failed to load book details.");
      }
      setLoading(false);
    }
    fetchBook();
    fetchStatus();
  }, [id, fetchStatus]);

  async function handleStatusToggle(status: string) {
    setStatusLoading(true);
    try {
      const newStatus = readingStatus === status ? null : status;
      const res = await fetch(`/api/books/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setReadingStatus(data.status);
      }
    } catch {
      // ignore
    }
    setStatusLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="py-32 text-center text-muted-foreground">{error || "Book not found."}</div>
    );
  }

  return (
    <div className="py-8">
      <div className="flex flex-col gap-8 md:flex-row">
        {/* Cover */}
        <div className="flex-shrink-0">
          <div className="relative mx-auto aspect-[2/3] w-[240px] overflow-hidden rounded-lg bg-muted shadow-lg md:w-[280px]">
            {book.coverUrl && !imgError ? (
              <Image
                src={book.coverUrl}
                alt={book.title}
                fill
                sizes="280px"
                className="object-cover"
                priority
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="flex h-full items-center justify-center p-4 text-center text-muted-foreground">
                {book.title}
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="flex-1 space-y-4">
          <div>
            <h1 className="font-serif text-3xl font-bold leading-tight lg:text-4xl">
              {book.title}
            </h1>
            <p className="mt-1 text-lg text-muted-foreground">
              {book.authors.join(", ") || "Unknown author"}
            </p>
          </div>

          {/* Community rating */}
          {book.stats.ratingCount > 0 ? (
            <div className="flex items-center gap-3">
              <StarRating rating={book.stats.avgRating} size="lg" />
              <span className="text-lg font-medium">
                {book.stats.avgRating.toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground">
                ({book.stats.ratingCount} {book.stats.ratingCount === 1 ? "rating" : "ratings"})
              </span>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No ratings yet</p>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            <LogDialog
              bookId={book.id}
              bookTitle={book.title}
              onSuccess={fetchStatus}
              trigger={
                <Button>
                  <BookOpen className="mr-2 h-4 w-4" />
                  Log This Book
                </Button>
              }
            />
            <Button
              variant={readingStatus === "WANT_TO_READ" ? "default" : "secondary"}
              onClick={() => handleStatusToggle("WANT_TO_READ")}
              disabled={statusLoading}
            >
              {readingStatus === "WANT_TO_READ" ? (
                <Check className="mr-2 h-4 w-4" />
              ) : (
                <Eye className="mr-2 h-4 w-4" />
              )}
              Want to Read
            </Button>
            <Button
              variant={readingStatus === "READING" ? "default" : "secondary"}
              onClick={() => handleStatusToggle("READING")}
              disabled={statusLoading}
            >
              {readingStatus === "READING" ? (
                <Check className="mr-2 h-4 w-4" />
              ) : (
                <BookMarked className="mr-2 h-4 w-4" />
              )}
              Reading
            </Button>
            <Button variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Add to List
            </Button>
          </div>

          {/* Reading status indicator */}
          {readingStatus === "READ" && (
            <p className="text-sm font-medium text-primary">
              <Check className="mr-1 inline h-4 w-4" />
              You&apos;ve read this book
            </p>
          )}

          <Separator />

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            {book.publishDate && (
              <div>
                <span className="text-muted-foreground">Published</span>
                <p className="font-medium">{book.publishDate}</p>
              </div>
            )}
            {book.publisher && (
              <div>
                <span className="text-muted-foreground">Publisher</span>
                <p className="font-medium">{book.publisher}</p>
              </div>
            )}
            {book.pageCount && (
              <div>
                <span className="text-muted-foreground">Pages</span>
                <p className="font-medium">{book.pageCount}</p>
              </div>
            )}
            {book.isbn13 && (
              <div>
                <span className="text-muted-foreground">ISBN</span>
                <p className="font-medium">{book.isbn13}</p>
              </div>
            )}
          </div>

          {/* Genres */}
          {book.genres.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {book.genres.map((genre) => (
                <Badge key={genre} variant="secondary">
                  {genre}
                </Badge>
              ))}
            </div>
          )}

          {/* Description */}
          {book.description && (
            <div>
              <h2 className="mb-2 text-lg font-semibold">Description</h2>
              <p className="leading-relaxed text-muted-foreground whitespace-pre-line">
                {book.description.replace(/<[^>]*>/g, "")}
              </p>
            </div>
          )}

          {/* Stats */}
          {book.stats.logCount > 0 && (
            <p className="text-sm text-muted-foreground">
              Logged {book.stats.logCount} {book.stats.logCount === 1 ? "time" : "times"} on Letterbooks
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
