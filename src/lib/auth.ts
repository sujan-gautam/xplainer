import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import connectDB from "@/lib/mongodb";
import { User } from "@/lib/models";

const hasMongo = !!process.env.MONGO_URI;

/**
 * We intentionally do NOT use the MongoDBAdapter here.
 * The adapter requires a pre-connected MongoClient and conflicts with
 * CredentialsProvider. Instead we use pure JWT sessions and manually
 * sync user data to MongoDB inside the session callback.
 */
export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET || "fallback-secret-change-in-production",
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),

    // Guest / simulated login — works without Google OAuth setup
    CredentialsProvider({
      id: "google-simulated",
      name: "Guest Login",
      credentials: {
        email: { type: "text" },
        name: { type: "text" },
        image: { type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null;
        return {
          id: `guest-${credentials.email}`,
          name: credentials.name || "Guest User",
          email: credentials.email,
          image: credentials.image ?? null,
        };
      },
    }),
  ],

  pages: {
    signIn: "/",
    error: "/",
  },

  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
      }
      if (account) {
        token.provider = account.provider;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as Record<string, unknown>).id = token.id;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.image = token.picture as string;

        // Sync user to MongoDB (best-effort, non-blocking)
        if (hasMongo && session.user.email) {
          connectDB()
            .then((db) =>
              User.findOneAndUpdate(
                { email: session.user!.email },
                {
                  name: session.user!.name,
                  email: session.user!.email,
                  image: session.user!.image,
                },
                { upsert: true, returnDocument: "after" }
              )
            )
            .catch((e) => console.error("[auth] Failed to sync user:", e));
        }
      }
      return session;
    },
  },
};
