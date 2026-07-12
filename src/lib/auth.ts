import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { MongoClient } from "mongodb";
import connectDB from "@/lib/mongodb";
import { User } from "@/lib/models";

const client = new MongoClient(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/placeholder");
const clientPromise = Promise.resolve(client);


if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
  console.warn("Missing Google OAuth credentials. Auth will not work.");
}

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise, {
    databaseName: "whiteboard-ai",
    collections: {
      Users: "users",
      Accounts: "accounts",
      Sessions: "sessions",
      VerificationTokens: "verification_tokens",
    },
  }),
  session: {
    strategy: "jwt",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string;

        // Ensure user exists in our own User collection (for quick lookups)
        try {
          await connectDB();
          await User.findOneAndUpdate(
            { email: session.user.email },
            {
              name: session.user.name,
              email: session.user.email,
              image: session.user.image,
            },
            { upsert: true, new: true }
          );
        } catch (e) {
          console.error("Failed to sync user:", e);
        }
      }
      return session;
    },
  },
};
