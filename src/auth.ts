import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { redirect } from "next/navigation";

export const isDevelopment = process.env.NODE_ENV === "development";

/** ADMIN_EMAILS is a comma-separated list. When it is missing, nobody gets in. */
function isAdminEmail(email: string | null | undefined) {
  const allowed = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return !!email && allowed.includes(email.toLowerCase());
}

const providers: NextAuthConfig["providers"] = [
  Google({ authorization: { params: { prompt: "select_account" } } }),
];

// Google doesn't accept admin.localhost as a sign-in address, so local
// development signs in with just an allowed email. Builds never include this.
if (isDevelopment) {
  providers.push(
    Credentials({
      id: "development",
      credentials: { email: {} },
      authorize: ({ email }) =>
        typeof email === "string" && isAdminEmail(email) ? { id: email, email } : null,
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  pages: { signIn: "/sign-in", error: "/sign-in" },
  callbacks: {
    signIn({ user, account, profile }) {
      if (account?.provider === "google" && profile?.email_verified !== true) return false;
      return isAdminEmail(user.email);
    },
  },
});

/**
 * Call this first in every admin page, action and export. It checks the list
 * again each time, so removing an address takes effect right away.
 */
export async function requireAdmin() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email || !isAdminEmail(email)) redirect("/sign-in");
  return { email };
}
