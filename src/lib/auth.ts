import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { Adapter, AdapterUser } from "next-auth/adapters";

function CustomPrismaAdapter(): Adapter {
  const base = PrismaAdapter(prisma) as Adapter;

  return {
    ...base,
    async createUser(user: Omit<AdapterUser, "id">) {
      // Generate a unique username from the email prefix
      const emailPrefix = (user.email ?? "user").split("@")[0]
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "");

      let username = emailPrefix || "user";
      let suffix = 0;

      // Ensure uniqueness
      while (true) {
        const candidate = suffix === 0 ? username : `${username}${suffix}`;
        const existing = await prisma.user.findUnique({
          where: { username: candidate },
        });
        if (!existing) {
          username = candidate;
          break;
        }
        suffix++;
      }

      const created = await prisma.user.create({
        data: {
          email: user.email,
          username,
          displayName: user.name ?? username,
          avatarUrl: user.image,
        },
      });

      return {
        id: created.id,
        email: created.email,
        name: created.displayName,
        image: created.avatarUrl,
        emailVerified: null,
      };
    },
  };
}

export const authOptions: NextAuthOptions = {
  adapter: CustomPrismaAdapter(),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.displayName ?? user.username,
          image: user.avatarUrl,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      if (token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { username: true, avatarUrl: true },
        });
        if (dbUser) {
          token.username = dbUser.username;
          token.picture = dbUser.avatarUrl;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.username = token.username as string;
      }
      return session;
    },
  },
};
