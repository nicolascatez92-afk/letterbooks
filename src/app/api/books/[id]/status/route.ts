import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ status: null });
  }

  const { id } = await params;

  // Find the book by googleBooksId
  const book = await prisma.book.findUnique({ where: { googleBooksId: id } });
  if (!book) {
    return NextResponse.json({ status: null });
  }

  const readingStatus = await prisma.readingStatus.findUnique({
    where: { userId_bookId: { userId: session.user.id, bookId: book.id } },
  });

  return NextResponse.json({ status: readingStatus?.status ?? null });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { status } = await request.json();

  if (!["WANT_TO_READ", "READING", "READ", null].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  // Find or create the book in our DB
  let book = await prisma.book.findUnique({ where: { googleBooksId: id } });
  if (!book) {
    // Fetch from Google Books and cache
    const { getBookById, getHighResCoverUrl } = await import("@/lib/google-books");
    const volume = await getBookById(id);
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
      },
    });
  }

  if (status === null) {
    // Remove status
    await prisma.readingStatus.deleteMany({
      where: { userId: session.user.id, bookId: book.id },
    });
    return NextResponse.json({ status: null });
  }

  const result = await prisma.readingStatus.upsert({
    where: { userId_bookId: { userId: session.user.id, bookId: book.id } },
    update: { status },
    create: { userId: session.user.id, bookId: book.id, status },
  });

  return NextResponse.json({ status: result.status });
}
