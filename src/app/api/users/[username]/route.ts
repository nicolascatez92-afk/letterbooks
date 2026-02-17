import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  try {
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        createdAt: true,
        _count: {
          select: {
            diaryEntries: true,
            lists: true,
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Count unique books read (READ status)
    const booksRead = await prisma.readingStatus.count({
      where: { userId: user.id, status: "READ" },
    });

    // Get recent diary entries
    const recentEntries = await prisma.diaryEntry.findMany({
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
      take: 10,
    });

    return NextResponse.json({
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      createdAt: user.createdAt,
      stats: {
        booksRead,
        diaryEntries: user._count.diaryEntries,
        listsCount: user._count.lists,
        followers: user._count.followers,
        following: user._count.following,
      },
      recentEntries,
    });
  } catch (err) {
    console.error("Profile error:", err);
    return NextResponse.json(
      { error: "Failed to load profile" },
      { status: 500 }
    );
  }
}
