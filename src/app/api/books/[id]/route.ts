import { NextRequest, NextResponse } from "next/server";
import { getBookById, getHighResCoverUrl } from "@/lib/google-books";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    // Check if book is already cached in our DB
    let book = await prisma.book.findUnique({
      where: { googleBooksId: id },
    });

    if (!book) {
      // Fetch from Google Books API and cache
      const volume = await getBookById(id);
      const isbn10 = volume.volumeInfo.industryIdentifiers?.find(
        (i) => i.type === "ISBN_10"
      )?.identifier;
      const isbn13 = volume.volumeInfo.industryIdentifiers?.find(
        (i) => i.type === "ISBN_13"
      )?.identifier;

      book = await prisma.book.create({
        data: {
          googleBooksId: volume.id,
          title: volume.volumeInfo.title,
          authors: volume.volumeInfo.authors ?? [],
          coverUrl: getHighResCoverUrl(volume.id),
          description: volume.volumeInfo.description ?? null,
          genres: volume.volumeInfo.categories ?? [],
          pageCount: volume.volumeInfo.pageCount ?? null,
          publishDate: volume.volumeInfo.publishedDate ?? null,
          publisher: volume.volumeInfo.publisher ?? null,
          isbn10: isbn10 ?? null,
          isbn13: isbn13 ?? null,
        },
      });
    }

    // Get community stats
    const [diaryEntries, ratingStats] = await Promise.all([
      prisma.diaryEntry.count({ where: { bookId: book.id } }),
      prisma.diaryEntry.aggregate({
        where: { bookId: book.id, rating: { not: null } },
        _avg: { rating: true },
        _count: { rating: true },
      }),
    ]);

    return NextResponse.json({
      ...book,
      stats: {
        logCount: diaryEntries,
        avgRating: ratingStats._avg.rating ?? 0,
        ratingCount: ratingStats._count.rating,
      },
    });
  } catch (err) {
    console.error("Book detail error:", err);
    return NextResponse.json(
      { error: "Failed to fetch book" },
      { status: 500 }
    );
  }
}
