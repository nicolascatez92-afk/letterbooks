"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { StarRating } from "@/components/book/star-rating";

interface BookCardProps {
  id: string;
  title: string;
  authors: string[];
  coverUrl?: string | null;
  rating?: number;
  ratingCount?: number;
}

export function BookCard({
  id,
  title,
  authors,
  coverUrl,
  rating,
  ratingCount,
}: BookCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link href={`/books/${id}`} className="group flex flex-col gap-2">
      <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-muted">
        {coverUrl && !imgError ? (
          <Image
            src={coverUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 200px"
            className="object-cover transition-transform group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
            {title}
          </div>
        )}
      </div>
      <div className="space-y-1">
        <h3 className="line-clamp-2 text-sm font-medium leading-tight group-hover:text-primary">
          {title}
        </h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">
          {authors.join(", ") || "Unknown author"}
        </p>
        {rating !== undefined && rating > 0 && (
          <div className="flex items-center gap-1">
            <StarRating rating={rating} size="sm" />
            {ratingCount !== undefined && (
              <span className="text-xs text-muted-foreground">({ratingCount})</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
