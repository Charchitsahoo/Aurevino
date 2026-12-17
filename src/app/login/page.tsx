import { redirect } from "next/navigation";
import { googleEnabled } from "@/auth";
import { getCurrentUser } from "@/lib/admin";
import { safeRedirect } from "@/lib/validation";
import { LoginClient } from "./LoginClient";

export const metadata = { title: "Sign in · Aurevino" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; mode?: string }>;
}) {
  const sp = await searchParams;
  const callbackUrl = safeRedirect(sp.callbackUrl, "/account");

  // Only bounce away if the account really exists. A leftover token for a deleted
  // account must show the form, otherwise /account and /login redirect forever.
  if (await getCurrentUser()) redirect(callbackUrl);

  return (
    <LoginClient
      googleEnabled={googleEnabled}
      callbackUrl={callbackUrl}
      initialMode={sp.mode === "signup" ? "signup" : "signin"}
    />
  );
}
