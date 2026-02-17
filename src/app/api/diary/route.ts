import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { bookId, rating, reviewText, hasSpoilers, dateStarted, dateFinished, isReread, tags } = body;

    if (!bookId) {
      return NextResponse.json({ error: "bookId is required" }, { status: 400 });
    }

    // Validate rating
    if (rating !== undefined && rating !== null) {
      if (rating < 0.5 || rating > 5 || (rating * 2) % 1 !== 0) {
        return NextResponse.json({ error: "Rating must be 0.5-5 in half-star increments" }, { status: 400 });
      }
    }

    const entry = await prisma.diaryEntry.create({
      data: {
        userId: session.user.id,
        bookId,
        rating: rating ?? null,
        reviewText: reviewText ?? null,
        hasSpoilers: hasSpoilers ?? false,
        dateStarted: dateStarted ? new Date(dateStarted) : null,
        dateFinished: dateFinished ? new Date(dateFinished) : null,
        isReread: isReread ?? false,
        tags: tags ?? [],
      },
      include: { book: true },
    });

    // Auto-set reading status to READ
    await prisma.readingStatus.upsert({
      where: { userId_bookId: { userId: session.user.id, bookId } },
      update: { status: "READ" },
      create: { userId: session.user.id, bookId, status: "READ" },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (err) {
    console.error("Diary create error:", err);
    return NextResponse.json({ error: "Failed to create diary entry" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20", 10), 50);
  const offset = parseInt(searchParams.get("offset") ?? "0", 10);

  try {
    const [entries, total] = await Promise.all([
      prisma.diaryEntry.findMany({
        where: { userId: session.user.id },
        include: { book: true },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      }),
      prisma.diaryEntry.count({ where: { userId: session.user.id } }),
    ]);

    return NextResponse.json({ entries, total, limit, offset });
  } catch (err) {
    console.error("Diary list error:", err);
    return NextResponse.json({ error: "Failed to fetch diary" }, { status: 500 });
  }
}
