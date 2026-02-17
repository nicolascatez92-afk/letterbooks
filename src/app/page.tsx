import { Button } from "@/components/ui/button";
import { BookOpen, Star, Users, ListChecks } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero */}
      <section className="flex flex-col items-center gap-6 pb-16 pt-24 text-center">
        <h1 className="max-w-2xl font-serif text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Track books you&apos;ve read.{" "}
          <span className="text-primary">Tell your friends what&apos;s good.</span>
        </h1>
        <p className="max-w-lg text-lg text-muted-foreground">
          Letterbooks is a social platform for book lovers. Keep a diary of
          every book you read. Rate, review, and build lists. Discover what to
          read next.
        </p>
        <div className="flex gap-3">
          <Button size="lg" asChild>
            <Link href="/auth/signup">Get Started — It&apos;s Free</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/books">Browse Books</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="grid w-full max-w-4xl gap-8 pb-24 sm:grid-cols-2 lg:grid-cols-4">
        <FeatureCard
          icon={<BookOpen className="h-8 w-8 text-primary" />}
          title="Log Your Reads"
          description="Keep a diary of every book. Track when you read it, tag it, and mark re-reads."
        />
        <FeatureCard
          icon={<Star className="h-8 w-8 text-primary" />}
          title="Rate & Review"
          description="Rate books from half a star to five. Write reviews and share your thoughts."
        />
        <FeatureCard
          icon={<ListChecks className="h-8 w-8 text-primary" />}
          title="Build Lists"
          description="Create curated lists like &ldquo;Best Sci-Fi&rdquo; or &ldquo;Summer Reading&rdquo; and share them."
        />
        <FeatureCard
          icon={<Users className="h-8 w-8 text-primary" />}
          title="Follow Friends"
          description="See what your friends are reading. Like and comment on their reviews."
        />
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-6 text-center">
      {icon}
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
