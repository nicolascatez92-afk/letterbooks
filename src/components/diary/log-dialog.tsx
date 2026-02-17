"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/book/star-rating";
import { Loader2 } from "lucide-react";

interface LogDialogProps {
  bookId: string;
  bookTitle: string;
  trigger: React.ReactNode;
  onSuccess?: () => void;
}

export function LogDialog({ bookId, bookTitle, trigger, onSuccess }: LogDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [dateFinished, setDateFinished] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [dateStarted, setDateStarted] = useState("");
  const [hasSpoilers, setHasSpoilers] = useState(false);
  const [isReread, setIsReread] = useState(false);
  const [tags, setTags] = useState("");
  const [error, setError] = useState("");

  function resetForm() {
    setRating(0);
    setReviewText("");
    setDateFinished(new Date().toISOString().split("T")[0]);
    setDateStarted("");
    setHasSpoilers(false);
    setIsReread(false);
    setTags("");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/diary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId,
          rating: rating > 0 ? rating : null,
          reviewText: reviewText.trim() || null,
          dateFinished: dateFinished || null,
          dateStarted: dateStarted || null,
          hasSpoilers,
          isReread,
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to log entry");
        setLoading(false);
        return;
      }

      setOpen(false);
      resetForm();
      onSuccess?.();
      router.refresh();
    } catch {
      setError("Something went wrong");
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { setOpen(isOpen); if (!isOpen) resetForm(); }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            Log &ldquo;{bookTitle}&rdquo;
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          {/* Rating */}
          <div>
            <label className="mb-2 block text-sm font-medium">Rating</label>
            <StarRating
              rating={rating}
              size="lg"
              interactive
              onChange={setRating}
            />
            {rating > 0 && (
              <span className="ml-2 text-sm text-muted-foreground">
                {rating} / 5
              </span>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Date Started
              </label>
              <Input
                type="date"
                value={dateStarted}
                onChange={(e) => setDateStarted(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Date Finished
              </label>
              <Input
                type="date"
                value={dateFinished}
                onChange={(e) => setDateFinished(e.target.value)}
              />
            </div>
          </div>

          {/* Review */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Review (optional)
            </label>
            <Textarea
              placeholder="What did you think?"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={4}
            />
          </div>

          {/* Tags */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Tags (comma separated)
            </label>
            <Input
              placeholder="e.g. cozy, page-turner, sci-fi"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          {/* Checkboxes */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={hasSpoilers}
                onChange={(e) => setHasSpoilers(e.target.checked)}
                className="rounded border-border"
              />
              Contains spoilers
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isReread}
                onChange={(e) => setIsReread(e.target.checked)}
                className="rounded border-border"
              />
              Re-read
            </label>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Save Entry
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
