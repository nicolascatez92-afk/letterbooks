import { NextRequest, NextResponse } from "next/server";
import { searchBooks, getHighResCoverUrl } from "@/lib/google-books";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");
  const page = parseInt(searchParams.get("page") ?? "0", 10);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20", 10), 40);

  if (!query || query.trim().length === 0) {
    return NextResponse.json(
      { error: "Search query is required" },
      { status: 400 }
    );
  }

  try {
    const results = await searchBooks(query, limit, page * limit);

    const books = (results.items ?? []).map((item) => ({
      googleBooksId: item.id,
      title: item.volumeInfo.title,
      authors: item.volumeInfo.authors ?? [],
      coverUrl: getHighResCoverUrl(item.id),
      description: item.volumeInfo.description ?? null,
      genres: item.volumeInfo.categories ?? [],
      pageCount: item.volumeInfo.pageCount ?? null,
      publishDate: item.volumeInfo.publishedDate ?? null,
      publisher: item.volumeInfo.publisher ?? null,
    }));

    return NextResponse.json({
      books,
      totalItems: results.totalItems,
      page,
      limit,
    });
  } catch (err) {
    console.error("Book search error:", err);
    return NextResponse.json(
      { error: "Failed to search books" },
      { status: 500 }
    );
  }
}
