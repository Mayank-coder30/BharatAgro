import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { connectToDatabase } from "../../../../lib/db";
import jwt from "jsonwebtoken";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account.provider === "google") {
        try {
          const db = await connectToDatabase();
          // Check if user exists
          let dbUser = await db.collection("users").findOne({ email: user.email });
          
          if (!dbUser) {
            // Create new user with default role BUYER
            await db.collection("users").insertOne({
              name: user.name,
              email: user.email,
              role: 'BUYER',
              authProvider: 'google',
              createdAt: new Date(),
              updatedAt: new Date()
            });
          }
          return true;
        } catch (error) {
          console.error("Error during Google signIn callback:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      // The user object is only passed the first time the token is created
      if (user || token) {
        try {
          const db = await connectToDatabase();
          const dbUser = await db.collection("users").findOne({ email: token.email });
          if (dbUser) {
            token.role = dbUser.role;
            token.id = dbUser._id.toString();
          }
        } catch (error) {
          console.error("Error fetching user role in jwt callback:", error);
        }
      }
      return token;
    }
  },
  jwt: {
    encode: async ({ secret, token, maxAge }) => {
      // Create our custom JWT matching the existing auth_token format
      const customPayload = {
        id: token.id,
        email: token.email,
        role: token.role || 'BUYER',
        name: token.name
      };
      
      // Use the existing JWT_SECRET to sign
      return jwt.sign(
        customPayload,
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '7d' }
      );
    },
    decode: async ({ secret, token }) => {
      if (!token) return null;
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        return {
          id: decoded.id,
          email: decoded.email,
          role: decoded.role,
          name: decoded.name
        };
      } catch (e) {
        return null;
      }
    }
  },
  cookies: {
    sessionToken: {
      name: 'auth_token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production'
      }
    }
  },
  pages: {
    signIn: '/login',
    error: '/login'
  },
  secret: process.env.NEXTAUTH_SECRET || "mayank",
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
