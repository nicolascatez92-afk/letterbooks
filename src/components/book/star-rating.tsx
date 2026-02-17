"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

const sizeMap = {
  sm: "h-3.5 w-3.5",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

export function StarRating({
  rating,
  maxStars = 5,
  size = "md",
  showValue = false,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState(0);
  const displayRating = interactive && hoverValue > 0 ? hoverValue : rating;
  const stars = [];

  function handleClick(starIndex: number, isHalf: boolean) {
    if (!interactive || !onChange) return;
    const value = isHalf ? starIndex + 0.5 : starIndex + 1;
    onChange(value === rating ? 0 : value);
  }

  function handleHover(starIndex: number, isHalf: boolean) {
    if (!interactive) return;
    setHoverValue(isHalf ? starIndex + 0.5 : starIndex + 1);
  }

  for (let i = 0; i < maxStars; i++) {
    const filled = displayRating >= i + 1;
    const halfFilled = !filled && displayRating >= i + 0.5;

    stars.push(
      <span
        key={i}
        className={cn("relative inline-block", interactive && "cursor-pointer")}
      >
        {/* Background star (empty) */}
        <Star
          className={cn(sizeMap[size], "text-muted-foreground/30")}
          strokeWidth={1.5}
        />
        {/* Filled overlay */}
        {(filled || halfFilled) && (
          <span
            className="absolute inset-0 overflow-hidden"
            style={{ width: halfFilled ? "50%" : "100%" }}
          >
            <Star
              className={cn(
                sizeMap[size],
                interactive && hoverValue > 0
                  ? "fill-star/70 text-star/70"
                  : "fill-star text-star"
              )}
              strokeWidth={1.5}
            />
          </span>
        )}
        {/* Click/hover areas for interactive mode */}
        {interactive && (
          <>
            <span
              className="absolute inset-y-0 left-0 w-1/2"
              onClick={() => handleClick(i, true)}
              onMouseEnter={() => handleHover(i, true)}
            />
            <span
              className="absolute inset-y-0 right-0 w-1/2"
              onClick={() => handleClick(i, false)}
              onMouseEnter={() => handleHover(i, false)}
            />
          </>
        )}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-0.5"
      onMouseLeave={() => interactive && setHoverValue(0)}
    >
      {stars}
      {showValue && rating > 0 && (
        <span className="ml-1 text-sm text-muted-foreground">{rating.toFixed(1)}</span>
      )}
    </span>
  );
}
