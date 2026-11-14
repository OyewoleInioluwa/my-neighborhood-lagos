import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useCities, useInterests, useMe } from "@/lib/data";
import { LoadingState } from "@/components/states";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Get started — My Neighborhood" },
      { name: "description", content: "Tell us where you are and what you're into." },
      { property: "og:title", content: "Get started — My Neighborhood" },
      { property: "og:description", content: "Tell us where you are and what you're into." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Onboarding,
});

function Onboarding() {
  const { session, loading } = useAuth();
  const me = useMe();
  const cities = useCities();
  const interests = useInterests();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [cityId, setCityId] = useState<string | null>(null);
  const [hood, setHood] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (me.data) {
      setName(me.data.name);
      setCityId(me.data.city_id);
      setHood(me.data.neighborhood);
      setPicked(me.data.interests);
    }
  }, [me.data]);

  if (loading || me.isLoading || cities.isLoading) return <LoadingState full />;
  if (!session) return <Navigate to="/auth" />;

  const city = cities.data?.find((c) => c.id === cityId) ?? cities.data?.[0];
  const editing = !!me.data?.onboarded;

  async function finish() {
    if (!me.data || !city) return;
    setBusy(true);
    setError(null);
    const { error: e1 } = await supabase
      .from("profiles")
      .update({ name: name.trim() || me.data.name, city_id: city.id, neighborhood: hood, onboarded: true })
      .eq("id", me.data.id);
    const ids = (interests.data ?? []).filter((i) => picked.includes(i.name)).map((i) => i.id);
    const { error: e2 } = await supabase.from("profile_interests").delete().eq("profile_id", me.data.id);
    const { error: e3 } = ids.length
      ? await supabase.from("profile_interests").insert(ids.map((interest_id) => ({ profile_id: me.data!.id, interest_id })))
      : { error: null };
    setBusy(false);
    if (e1 || e2 || e3) {
      setError("We couldn't save that. Please try again.");
      return;
    }
    await qc.invalidateQueries();
    if (editing) navigate({ to: "/profile" });
    else setStep(2);
  }

  const chip = (on: boolean) =>
    cn(
      "rounded-full border px-4 py-2.5 text-sm transition-colors",
      on ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40",
    );

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col px-6 py-10">
      <div className="flex gap-1.5" aria-label={`Step ${step + 1} of 3`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn("h-0.5 flex-1 rounded-full transition-colors", i <= step ? "bg-foreground" : "bg-border")} />
        ))}
      </div>

      {step === 0 && (
        <section className="fade-in mt-14 flex-1">
          <p className="eyebrow text-muted-foreground">Step 1</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Where are you?</h1>
          <label className="mt-8 block">
            <span className="mb-1.5 block text-sm">Your first name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border bg-card px-4 py-3 outline-none focus:border-cobalt"
            />
          </label>
          <p className="mt-8 mb-3 text-sm">City</p>
          <div className="flex flex-wrap gap-2">
            {cities.data?.map((c) => (
              <button key={c.id} onClick={() => setCityId(c.id)} aria-pressed={city?.id === c.id} className={chip(city?.id === c.id)}>
                {c.name}
              </button>
            ))}
          </div>
          <p className="mt-8 mb-3 text-sm">Neighborhood</p>
          <div className="flex flex-wrap gap-2">
            {city?.neighborhoods.map((n) => (
              <button key={n.name} onClick={() => setHood(n.name)} aria-pressed={hood === n.name} className={chip(hood === n.name)}>
                {n.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="fade-in mt-14 flex-1">
          <p className="eyebrow text-muted-foreground">Step 2</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">What are you into?</h1>
          <p className="mt-2 text-muted-foreground">Pick a few. We'll use these to show what's worth doing — and who shares them.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {interests.data?.map((i) => {
              const on = picked.includes(i.name);
              return (
                <button
                  key={i.id}
                  aria-pressed={on}
                  onClick={() => setPicked(on ? picked.filter((x) => x !== i.name) : [...picked, i.name])}
                  className={chip(on)}
                >
                  {i.name}
                </button>
              );
            })}
          </div>
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        </section>
      )}

      {step === 2 && (
        <section className="fade-in mt-14 flex-1">
          <p className="eyebrow text-muted-foreground">Step 3</p>
          <h1 className="mt-2 text-5xl font-semibold leading-[1.05] tracking-tight">
            Let's explore,
            <br />
            <span className="text-cobalt">{name}.</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            There's a photography walk on the Island this Saturday. Just saying.
          </p>
        </section>
      )}

      <div className="mt-10 flex gap-3">
        {step === 1 && (
          <button onClick={() => setStep(0)} className="rounded-md border px-5 py-3.5 text-sm font-medium">
            Back
          </button>
        )}
        <button
          disabled={busy || (step === 0 && !hood) || (step === 1 && picked.length === 0)}
          onClick={() => (step === 0 ? setStep(1) : step === 1 ? finish() : navigate({ to: "/" }))}
          className="flex-1 rounded-md bg-foreground px-5 py-3.5 text-sm font-medium text-background disabled:opacity-40"
        >
          {busy ? "Saving…" : step === 0 ? "Continue" : step === 1 ? (editing ? "Save changes" : "Continue") : "Start exploring"}
        </button>
      </div>
    </main>
  );
}
