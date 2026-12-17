import { redirect } from "next/navigation";
import { auth, googleEnabled } from "@/auth";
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
  const session = await auth();
  if (session?.user) redirect(callbackUrl);

  return (
    <LoginClient
      googleEnabled={googleEnabled}
      callbackUrl={callbackUrl}
      initialMode={sp.mode === "signup" ? "signup" : "signin"}
    />
  );
}
