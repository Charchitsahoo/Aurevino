"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Cup } from "@/components/Cup";

type Mode = "signin" | "signup";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

function Field({
  label,
  type = "text",
  value,
  onChange,
  autoComplete,
  hint,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  hint?: string;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-latte">{label}</span>
      <div className="relative">
        <input
          type={isPassword && show ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required
          className="w-full rounded-2xl border border-cream/15 bg-roast px-4 py-3.5 outline-none transition-colors placeholder:text-latte/50 focus:border-caramel focus:bg-bean/40"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-latte hover:text-cream"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {hint && <span className="mt-1.5 block text-xs text-latte">{hint}</span>}
    </label>
  );
}

export function LoginClient({
  googleEnabled,
  callbackUrl,
  initialMode,
}: {
  googleEnabled: boolean;
  callbackUrl: string;
  initialMode: Mode;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  const fail = (msg: string) => {
    setError(msg);
    setShake((n) => n + 1);
    setBusy(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    if (mode === "signup") {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return fail(data.error ?? "Could not create your account.");
      }
    }

    const result = await signIn("credentials", { email, password, redirect: false });
    if (!result || result.error) {
      return fail(
        mode === "signin"
          ? "Incorrect email or password, or too many attempts. Try again shortly."
          : "Account created, but sign-in failed. Please sign in.",
      );
    }
    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* brand panel */}
      <div className="relative hidden overflow-hidden bg-roast lg:block">
        <div className="absolute -left-20 top-1/4 h-[460px] w-[460px] rounded-full bg-caramel/20 blur-[120px]" />
        <div className="absolute -bottom-20 right-0 h-[380px] w-[380px] rounded-full bg-[#7a3b1d]/30 blur-[110px]" />
        <div className="relative flex h-full flex-col justify-center px-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="float mx-auto w-72"
          >
            <Cup />
          </motion.div>
          <motion.blockquote
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="mt-12 text-center"
          >
            <p className="font-display text-3xl leading-snug">
              Good coffee is a <span className="text-gradient">conversation</span>
              <br />
              with the place it grew.
            </p>
            <p className="mt-4 text-sm text-latte">
              Save your addresses, track orders and reorder your favourites.
            </p>
          </motion.blockquote>
        </div>
      </div>

      {/* form panel */}
      <div className="flex items-center justify-center px-6 pb-12 pt-32 lg:pt-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <h1 className="font-display text-4xl">
            {mode === "signin" ? "Welcome back" : "Join Aurevino"}
          </h1>
          <p className="mt-2 text-latte">
            {mode === "signin"
              ? "Sign in to see your orders and checkout faster."
              : "Create an account to save addresses and track orders."}
          </p>

          {/* mode tabs */}
          <div className="relative mt-8 grid grid-cols-2 rounded-full border border-cream/15 p-1" role="tablist">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={`relative z-10 rounded-full py-2.5 text-sm font-medium transition-colors ${
                  mode === m ? "text-espresso" : "text-latte hover:text-cream"
                }`}
              >
                {mode === m && (
                  <motion.span
                    layoutId="auth-tab"
                    className="absolute inset-0 -z-10 rounded-full bg-caramel"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          {googleEnabled && (
            <>
              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl })}
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-cream py-3.5 text-sm font-semibold text-espresso transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <GoogleIcon /> Continue with Google
              </button>
              <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-widest text-latte">
                <span className="h-px flex-1 bg-cream/10" /> or with email
                <span className="h-px flex-1 bg-cream/10" />
              </div>
            </>
          )}

          <motion.form
            key={shake}
            animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
            transition={{ duration: 0.4 }}
            onSubmit={submit}
            className={`space-y-5 ${googleEnabled ? "" : "mt-6"}`}
            noValidate={false}
          >
            <AnimatePresence initial={false}>
              {mode === "signup" && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <Field label="Full name" value={name} onChange={setName} autoComplete="name" />
                </motion.div>
              )}
            </AnimatePresence>
            <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
            <Field
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              hint={mode === "signup" ? "At least 8 characters, with a letter and a number." : undefined}
            />

            <AnimatePresence>
              {error && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2 rounded-2xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-200"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-caramel py-3.5 font-semibold text-espresso transition-colors hover:bg-crema disabled:opacity-60"
            >
              {busy && <Loader2 size={18} className="animate-spin" />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </motion.form>

          {!googleEnabled && (
            <p className="mt-6 text-center text-xs text-latte">
              Google sign-in appears here once your Google keys are added to <code>.env.local</code>.
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
