import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { BooksContent } from "./books-content";

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <BooksContent />
    </Suspense>
  );
}
