import NextAuth, { CredentialsSignin, type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export const googleEnabled = !!(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
);

// Sign-in errors the login form can tell apart (the `code` reaches the browser).
class UserNotFound extends CredentialsSignin { code = "user_not_found"; }
class WrongPassword extends CredentialsSignin { code = "wrong_password"; }
class UseGoogle extends CredentialsSignin { code = "use_google"; }
class TooManyAttempts extends CredentialsSignin { code = "rate_limited"; }
class BadInput extends CredentialsSignin { code = "invalid_input"; }

const providers: NextAuthConfig["providers"] = [
  Credentials({
    credentials: { email: {}, password: {} },
    async authorize(raw) {
      const parsed = loginSchema.safeParse(raw);
      if (!parsed.success) throw new BadInput();
      const { email, password } = parsed.data;

      // 8 attempts per email per 15 minutes
      if (!(await rateLimit(`login:${email}`, 8, 15 * 60_000)).ok) throw new TooManyAttempts();

      const [user] = await db.select().from(users).where(eq(users.email, email));
      // Accounts must be created first: an unknown email is told so plainly.
      if (!user) throw new UserNotFound();
      // Created through Google, so there is no password to check.
      if (!user.passwordHash) throw new UseGoogle();
      if (!(await bcrypt.compare(password, user.passwordHash))) throw new WrongPassword();

      return { id: user.id, name: user.name, email: user.email, image: user.image };
    },
  }),
];

if (googleEnabled) {
  providers.push(Google({ allowDangerousEmailAccountLinking: false }));
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 14 },
  pages: { signIn: "/login" },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true;
      const email = profile?.email?.toLowerCase();
      if (!email || profile?.email_verified !== true) return false;

      const [existing] = await db.select().from(users).where(eq(users.email, email));
      if (existing) {
        await db
          .update(users)
          .set({ image: existing.image ?? (profile.picture as string | undefined) ?? null })
          .where(eq(users.id, existing.id));
      } else {
        await db.insert(users).values({
          name: (profile.name as string | undefined) ?? email.split("@")[0],
          email,
          image: (profile.picture as string | undefined) ?? null,
        });
      }
      return true;
    },
    async jwt({ token, user }) {
      // `user` is only present on the sign-in request itself
      if (user?.email) {
        const [row] = await db
          .select()
          .from(users)
          .where(eq(users.email, user.email.toLowerCase()));
        if (row) {
          token.uid = row.id;
          token.role = row.role;
          token.name = row.name;
          token.picture = row.image;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid as string;
        session.user.role = (token.role as string) ?? "customer";
      }
      return session;
    },
  },
});
