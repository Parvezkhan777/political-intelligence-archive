import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/auth/signin" },
  providers: [
    CredentialsProvider({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
        });
        if (!user?.passwordHash) return null;
        const ok = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!ok) return null;
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as { id: string }).id;
        token.role = (user as { role: Role }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      // Best-effort login audit.
      try {
        const { recordAudit } = await import("@/lib/audit");
        await recordAudit({ action: "LOGIN", entityType: "User", entityId: (user as { id?: string }).id, summary: `Signed in: ${user.email}`, userId: (user as { id?: string }).id });
      } catch {
        /* ignore */
      }
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export function auth() {
  return getServerSession(authOptions);
}

/** Role hierarchy: ADMIN > EDITOR > VIEWER. */
const RANK: Record<Role, number> = { ADMIN: 3, EDITOR: 2, VIEWER: 1 };

export function hasRole(userRole: Role | undefined | null, required: Role): boolean {
  if (!userRole) return false;
  return RANK[userRole] >= RANK[required];
}

/** Returns the session if the user meets the required role, else null. */
export async function requireRole(required: Role) {
  const session = await auth();
  if (!session?.user || !hasRole(session.user.role, required)) return null;
  return session;
}

export const isAdmin = (role: Role | undefined | null) => role === "ADMIN";
