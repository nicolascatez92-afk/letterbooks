"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { BookCard } from "@/components/book/book-card";
import { StarRating } from "@/components/book/star-rating";
import { Loader2, CalendarDays } from "lucide-react";
import Link from "next/link";

interface ProfileData {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: string;
  stats: {
    booksRead: number;
    diaryEntries: number;
    listsCount: number;
    following: number;
    followers: number;
  };
  recentEntries: Array<{
    id: string;
    rating: number | null;
    dateFinished: string | null;
    createdAt: string;
    book: {
      id: string;
      googleBooksId: string;
      title: string;
      authors: string[];
      coverUrl: string | null;
    };
  }>;
}

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch(`/api/users/${username}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setProfile(data);
      } catch {
        setError("User not found.");
      }
      setLoading(false);
    }
    fetchProfile();
  }, [username]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="py-32 text-center text-muted-foreground">
        {error || "User not found."}
      </div>
    );
  }

  return (
    <div className="py-8">
      {/* Profile header */}
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-6">
        <Avatar className="h-24 w-24">
          <AvatarImage src={profile.avatarUrl ?? undefined} alt={profile.displayName ?? profile.username} />
          <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
            {(profile.displayName ?? profile.username)[0].toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 text-center sm:text-left">
          <h1 className="font-serif text-2xl font-bold">
            {profile.displayName ?? profile.username}
          </h1>
          <p className="text-muted-foreground">@{profile.username}</p>
          {profile.bio && (
            <p className="mt-2 max-w-lg text-sm">{profile.bio}</p>
          )}
          <div className="mt-3 flex justify-center gap-6 text-sm sm:justify-start">
            <span><strong>{profile.stats.booksRead}</strong> books</span>
            <span><strong>{profile.stats.diaryEntries}</strong> entries</span>
            <span><strong>{profile.stats.listsCount}</strong> lists</span>
            <span><strong>{profile.stats.followers}</strong> followers</span>
            <span><strong>{profile.stats.following}</strong> following</span>
          </div>
        </div>
      </div>

      {/* Recent diary entries */}
      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Recent Activity</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/${username}/diary`}>View Diary</Link>
          </Button>
        </div>

        {profile.recentEntries.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {profile.recentEntries.map((entry) => (
              <div key={entry.id} className="space-y-1">
                <BookCard
                  id={entry.book.googleBooksId}
                  title={entry.book.title}
                  authors={entry.book.authors}
                  coverUrl={entry.book.coverUrl}
                  rating={entry.rating ?? undefined}
                />
                {entry.rating && (
                  <StarRating rating={entry.rating} size="sm" />
                )}
                {entry.dateFinished && (
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarDays className="h-3 w-3" />
                    {new Date(entry.dateFinished).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-muted-foreground">No activity yet.</p>
        )}
      </div>
    </div>
  );
}
