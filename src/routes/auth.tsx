import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import heroImg from "@/assets/photo-walk.jpg";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — My Neighborhood" },
      { name: "description", content: "Join My Neighborhood: find something worth doing, and people who want to do it too." },
      { property: "og:title", content: "Join My Neighborhood" },
      { property: "og:description", content: "Find something worth doing. Find people who want to do it too." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { session } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (session) return <Navigate to="/" />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name }, emailRedirectTo: window.location.origin },
      });
      if (error) setError(error.message);
      else if (!data.session) setNotice("Check your email to confirm your account, then sign in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
    }
    setBusy(false);
  }

  const input = "w-full rounded-md border bg-card px-4 py-3 text-base outline-none focus:border-cobalt";

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden md:block">
        <img src={heroImg} alt="Friends on a photography walk on Lagos Island" className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <main className="flex flex-col justify-center px-6 py-12 md:px-16">
        <p className="eyebrow text-muted-foreground">My Neighborhood · Lagos</p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">
          Find something worth doing.
          <br />
          <span className="text-cobalt">Find people who want to do it too.</span>
        </h1>

        <form onSubmit={submit} className="mt-10 max-w-sm space-y-3">
          {mode === "signup" && (
            <label className="block">
              <span className="mb-1.5 block text-sm">First name</span>
              <input required value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="given-name" />
            </label>
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm">Email</span>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm">Password</span>
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={input}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
            />
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="text-sm text-cobalt">{notice}</p>}
          <button
            disabled={busy}
            className="w-full rounded-md bg-foreground px-5 py-3.5 text-sm font-medium text-background disabled:opacity-60"
          >
            {busy ? "One moment…" : mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>
        <button
          onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
          className="mt-5 self-start text-sm text-muted-foreground hover:text-foreground"
        >
          {mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
        </button>
      </main>
    </div>
  );
}
