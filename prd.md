# Letterbooks - Product Requirements Document

## Overview

**Letterbooks** is a Letterboxd-style social platform for book lovers. Users can discover books, log their reading with diary-style entries, rate and review, create curated lists, and follow other readers to see what they're reading.

**Tagline:** _Track books you've read. Tell your friends what's good._

---

## Tech Stack

| Layer          | Technology                   |
| -------------- | ---------------------------- |
| Framework      | Next.js 14+ (App Router)     |
| Language       | TypeScript                   |
| Styling        | Tailwind CSS                 |
| UI Components  | shadcn/ui                    |
| Auth           | NextAuth.js (Google, GitHub, email) |
| Database       | Supabase (PostgreSQL)        |
| ORM            | Prisma                       |
| Book Data      | Google Books API             |
| Deployment     | Vercel                       |
| Image Storage  | Supabase Storage             |

---

## Design Direction

- **Dark theme** inspired by Letterboxd's cinematic aesthetic
- Deep blacks/dark grays as base, with accent colors (amber/warm tones to evoke a cozy reading vibe)
- Book covers as the primary visual element (large, prominent cover art)
- Clean typography — serif font for book titles, sans-serif for UI
- Subtle animations and transitions for a polished feel

---

## Core Features

### 1. Authentication & Profiles

**Auth flows:**
- Sign up / Sign in via Google, GitHub, or email/password (NextAuth.js)
- Onboarding: pick a username, avatar, favorite genres

**User profile page:**
- Avatar, display name, bio, location (optional)
- Stats: books read, books this year, average rating, total reviews
- Favorite books (pinned, up to 4)
- Recent diary entries
- Lists created
- Followers / Following counts

---

### 2. Book Catalog & Discovery

**Book data source:** Google Books API

- Search books by title, author, ISBN
- Book detail page:
  - Cover image, title, author(s), publisher, publish date
  - Description / synopsis
  - Genre tags
  - Page count
  - Average community rating (from Letterbooks users)
  - Rating distribution histogram
  - Recent reviews from the community
  - "Log this book" / "Add to list" / "Add to watchlist" CTAs

**Genre browsing:**
- Browse by genre (Fiction, Sci-Fi, Fantasy, Non-Fiction, Romance, Thriller, etc.)
- Genre pages with: popular books, highest rated, recently reviewed
- Author pages: all books by an author, sorted by rating or date

**Discovery features:**
- Popular books (most logged this week/month/all-time)
- Highest rated books (minimum threshold of ratings)
- Recently reviewed (fresh activity feed of reviews)
- "New releases" section

---

### 3. Book Logging (Diary-Style)

Inspired by Letterboxd's diary system — users can log each reading of a book as a separate diary entry.

**Diary entry fields:**
- Book (linked to Google Books data)
- Date started (optional)
- Date finished
- Rating: 0.5 to 5 stars (half-star increments)
- Review text (optional, supports markdown)
- Tags (user-defined, e.g. "cozy", "page-turner", "DNF")
- Contains spoilers toggle
- Re-read flag (mark if this is a re-read)

**Reading status tracking:**
- Want to Read (watchlist/backlog)
- Currently Reading
- Read (at least one diary entry)

**Diary page:**
- Calendar/timeline view of all diary entries
- Filterable by year, rating, genre
- Stats view: books per month chart, genre breakdown, rating distribution

---

### 4. Ratings & Reviews

**Rating system:**
- 0.5 to 5 stars in half-star increments
- Star display with hover interaction (like Letterboxd)
- Quick-rate from book cards without opening a full log

**Reviews:**
- Written as part of a diary entry
- Markdown support for formatting
- Spoiler toggle — blurs review text until user clicks to reveal
- Like/heart reviews from other users
- Sort reviews: popular, recent, highest rated, lowest rated, friends

**Review page:**
- Full review with user info, rating, date
- Comments section below (threaded replies)

---

### 5. Lists & Collections

**User-created lists:**
- Title, description, cover image (auto-generated from first 4 book covers)
- Ordered or unordered
- Public or private
- Add/remove books, drag to reorder
- Tags on lists for discoverability

**Examples:** "Best Sci-Fi of 2024", "Books That Made Me Cry", "Summer Reading List"

**Community lists:**
- Browse popular lists
- Like/save lists from other users
- Search lists by title or tag

---

### 6. Social Features

**Follow system:**
- Follow/unfollow other users
- Followers/following lists on profile
- Private accounts (approval-based follows) — future consideration

**Activity feed (Home page):**
- Chronological feed of activity from followed users:
  - Rated a book
  - Reviewed a book
  - Added a book to a list
  - Created a new list
  - Logged a diary entry
- Filter feed: all activity, reviews only, ratings only, lists only

**Interactions:**
- Like diary entries, reviews, and lists
- Comment on reviews
- Share books/reviews/lists (copy link)

---

### 7. Search

**Global search:**
- Search books (powered by Google Books API)
- Search users
- Search lists
- Unified search bar with categorized results dropdown

---

## Database Schema (High-Level)

```
users
  id, email, username, display_name, avatar_url, bio, location, created_at

books (cached from Google Books API)
  id, google_books_id, title, authors, cover_url, description, genres, page_count, publish_date

diary_entries
  id, user_id, book_id, rating, review_text, has_spoilers, date_started,
  date_finished, is_reread, tags, created_at

reading_status
  id, user_id, book_id, status (want_to_read | reading | read)

lists
  id, user_id, title, description, is_public, is_ordered, tags, created_at

list_items
  id, list_id, book_id, position, added_at

follows
  id, follower_id, following_id, created_at

likes
  id, user_id, likeable_type (diary_entry | review | list), likeable_id, created_at

comments
  id, user_id, diary_entry_id, parent_comment_id, body, created_at

activity_feed
  id, user_id, action_type, target_type, target_id, created_at
```

---

## Pages & Routes

| Route                        | Description                              |
| ---------------------------- | ---------------------------------------- |
| `/`                          | Home feed (logged in) or landing page    |
| `/auth/signin`               | Sign in page                             |
| `/auth/signup`               | Sign up page                             |
| `/books`                     | Browse all books, genre filters          |
| `/books/[id]`                | Book detail page                         |
| `/books/genre/[genre]`       | Genre page                               |
| `/search`                    | Search results page                      |
| `/[username]`                | User profile                             |
| `/[username]/diary`          | User's diary entries                     |
| `/[username]/reviews`        | User's reviews                           |
| `/[username]/lists`          | User's lists                             |
| `/[username]/watchlist`      | User's "want to read" books              |
| `/[username]/stats`          | User's reading stats                     |
| `/lists`                     | Browse popular lists                     |
| `/lists/[id]`                | List detail page                         |
| `/review/[id]`               | Full review page with comments           |
| `/settings`                  | Account settings                         |

---

## MVP Scope (Phase 1)

The MVP focuses on the core loop: **discover, log, rate, review, follow**.

### Must-have for launch:
- [x] Auth (Google + email)
- [ ] Book search & detail pages (Google Books API)
- [ ] Genre browsing
- [ ] Diary-style logging with rating + optional review
- [ ] Reading status (want to read / reading / read)
- [ ] User profiles with stats
- [ ] Follow system + activity feed
- [ ] Lists (create, edit, browse)
- [ ] Like reviews and diary entries
- [ ] Comments on reviews
- [ ] Global search (books + users + lists)
- [ ] Dark theme UI
- [ ] Responsive design (mobile-friendly web)

### Deferred to Phase 2:
- Notifications system (new follower, likes, comments)
- Reading challenges / goals (e.g., "Read 52 books in 2026")
- Advanced stats (reading pace, genre diversity, etc.)
- Book recommendations (based on reading history)
- Import from Goodreads (CSV)
- Private accounts
- Blocking/muting users
- Admin panel for content moderation
- Email digests (weekly reading roundup)
- PWA support (offline, install prompt)

---

## Non-Functional Requirements

- **Performance:** Pages load in < 2s. Book search results in < 1s.
- **SEO:** Book pages, user profiles, and lists are server-rendered for SEO.
- **Accessibility:** WCAG 2.1 AA compliance. Keyboard navigation, screen reader support.
- **Security:** Rate limiting on API routes. Input sanitization. CSRF protection via NextAuth.
- **Scalability:** Supabase handles scaling for MVP. Cache Google Books API responses in DB to reduce API calls.

---

## Project Structure

```
letterbooks/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/             # Auth pages (signin, signup)
│   │   ├── (main)/             # Main layout (feed, books, lists)
│   │   ├── [username]/         # User profile routes
│   │   ├── books/              # Book catalog routes
│   │   ├── lists/              # List routes
│   │   ├── api/                # API routes
│   │   └── layout.tsx          # Root layout
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── book/               # Book cards, covers, rating input
│   │   ├── diary/              # Diary entry form, timeline
│   │   ├── feed/               # Activity feed components
│   │   ├── layout/             # Header, sidebar, footer
│   │   ├── lists/              # List cards, list builder
│   │   ├── profile/            # Profile header, stats
│   │   └── review/             # Review cards, comment thread
│   ├── lib/
│   │   ├── supabase.ts         # Supabase client
│   │   ├── prisma.ts           # Prisma client
│   │   ├── google-books.ts     # Google Books API wrapper
│   │   ├── auth.ts             # NextAuth config
│   │   └── utils.ts            # Shared utilities
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # TypeScript type definitions
│   └── styles/                 # Global styles, theme
├── prisma/
│   └── schema.prisma           # Database schema
├── public/                     # Static assets
├── .env.local                  # Environment variables
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Implementation Order

1. **Project setup** — Next.js, Tailwind, shadcn/ui, Prisma, Supabase
2. **Auth** — NextAuth.js with Google + email providers
3. **Database schema** — Prisma models, migrations, Supabase setup
4. **Book search & detail pages** — Google Books API integration, caching
5. **Diary logging** — Log form, rating input, diary list view
6. **Reading status** — Want to read / reading / read toggles
7. **User profiles** — Profile page, stats, diary, reviews tabs
8. **Reviews & comments** — Review display, comment threads, likes
9. **Lists** — Create/edit lists, browse lists, list detail page
10. **Social** — Follow system, activity feed, home page
11. **Genre browsing & discovery** — Genre pages, popular/trending sections
12. **Search** — Global search across books, users, lists
13. **Polish** — Responsive design, animations, loading states, error handling
14. **Deploy** — Vercel deployment, environment config, domain setup
