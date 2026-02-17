"use client";

import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function ListsPage() {
  return (
    <div className="py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold">Lists</h1>
        <Button asChild>
          <Link href="/books">Browse Books</Link>
        </Button>
      </div>
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <BookOpen className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="mb-2 text-xl font-semibold">Lists coming soon</h2>
        <p className="max-w-sm text-muted-foreground">
          Create and share curated book lists with the community. This feature
          is currently being built.
        </p>
      </div>
    </div>
  );
}
