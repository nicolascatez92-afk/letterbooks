"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { StarRating } from "@/components/book/star-rating";
import { Loader2, CalendarDays } from "lucide-react";

interface DiaryEntry {
  id: string;
  rating: number | null;
  reviewText: string | null;
  dateFinished: string | null;
  dateStarted: string | null;
  isReread: boolean;
  hasSpoilers: boolean;
  tags: string[];
  createdAt: string;
  book: {
    id: string;
    googleBooksId: string;
    title: string;
    authors: string[];
    coverUrl: string | null;
  };
}

export default function DiaryPage() {
  const { username } = useParams<{ username: string }>();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDiary() {
      try {
        const res = await fetch(`/api/users/${username}/diary`);
        if (!res.ok) throw new Error("Failed to load");
        const data = await res.json();
        setEntries(data.entries ?? []);
      } catch {
        setError("Failed to load diary.");
      }
      setLoading(false);
    }
    fetchDiary();
  }, [username]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-32 text-center text-muted-foreground">{error}</div>
    );
  }

  return (
    <div className="py-8">
      <h1 className="mb-6 font-serif text-3xl font-bold">
        @{username}&apos;s Diary
      </h1>

      {entries.length === 0 ? (
        <p className="text-muted-foreground">No diary entries yet.</p>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex gap-4 rounded-lg border border-border bg-card p-4"
            >
              {/* Cover */}
              <Link href={`/books/${entry.book.googleBooksId}`} className="flex-shrink-0">
                <div className="relative h-[120px] w-[80px] overflow-hidden rounded bg-muted">
                  {entry.book.coverUrl ? (
                    <Image
                      src={entry.book.coverUrl}
                      alt={entry.book.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-1 text-center text-xs text-muted-foreground">
                      {entry.book.title}
                    </div>
                  )}
                </div>
              </Link>

              {/* Details */}
              <div className="flex-1 space-y-1">
                <Link
                  href={`/books/${entry.book.googleBooksId}`}
                  className="font-serif text-lg font-semibold hover:text-primary"
                >
                  {entry.book.title}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {entry.book.authors.join(", ")}
                </p>
                {entry.rating && (
                  <StarRating rating={entry.rating} size="sm" showValue />
                )}
                {entry.dateFinished && (
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarDays className="h-3 w-3" />
                    Finished {new Date(entry.dateFinished).toLocaleDateString()}
                  </p>
                )}
                {entry.reviewText && (
                  <p className="mt-2 text-sm leading-relaxed">
                    {entry.hasSpoilers ? (
                      <span className="italic text-muted-foreground">
                        This review contains spoilers.
                      </span>
                    ) : (
                      entry.reviewText
                    )}
                  </p>
                )}
                {entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {entry.isReread && (
                  <span className="text-xs text-muted-foreground">Re-read</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
