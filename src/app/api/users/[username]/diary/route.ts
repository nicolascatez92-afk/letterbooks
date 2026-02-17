import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20", 10), 50);
  const offset = parseInt(searchParams.get("offset") ?? "0", 10);

  try {
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const [entries, total] = await Promise.all([
      prisma.diaryEntry.findMany({
        where: { userId: user.id },
        include: {
          book: {
            select: {
              id: true,
              googleBooksId: true,
              title: true,
              authors: true,
              coverUrl: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      }),
      prisma.diaryEntry.count({ where: { userId: user.id } }),
    ]);

    return NextResponse.json({ entries, total, limit, offset });
  } catch (err) {
    console.error("User diary error:", err);
    return NextResponse.json(
      { error: "Failed to load diary" },
      { status: 500 }
    );
  }
}
