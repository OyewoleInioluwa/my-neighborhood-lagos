import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/cards";
import { useMe, useMyLinks } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — My Neighborhood" },
      { name: "description", content: "Your neighborhood, your interests, and what you're up to." },
      { property: "og:title", content: "Your profile — My Neighborhood" },
      { property: "og:description", content: "Your neighborhood, your interests, and what you're up to." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <Profile />
    </AppShell>
  ),
});

function Profile() {
  const me = useMe().data!;
  const links = useMyLinks();
  const navigate = useNavigate();
  const stats = [
    { label: "Activities interested in", value: links.data?.interestedActivities.size ?? 0 },
    { label: "Places saved", value: links.data?.savedPlaces.size ?? 0 },
    { label: "Interests", value: me.interests.length },
  ];
  return (
    <div className="fade-in px-4 pt-10 md:px-8 md:pt-14">
      <Avatar name={me.name} size="lg" />
      <h1 className="mt-5 text-4xl font-semibold tracking-tight">{me.name}</h1>
      <p className="mt-1 text-muted-foreground">
        {me.neighborhood ? `${me.neighborhood}, ` : ""}
        {me.city}
      </p>

      <dl className="mt-8 grid grid-cols-3 border-y">
        {stats.map((s, i) => (
          <div key={s.label} className={`py-5 ${i > 0 ? "border-l pl-4" : ""}`}>
            <dd className="text-3xl font-semibold tracking-tight">{s.value}</dd>
            <dt className="mt-1 text-xs text-muted-foreground">{s.label}</dt>
          </div>
        ))}
      </dl>

      <section className="mt-10">
        <h2 className="eyebrow text-muted-foreground">Interests</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {me.interests.map((i) => (
            <li key={i} className="rounded-full border px-4 py-2 text-sm">
              {i}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/onboarding"
          className="rounded-md bg-foreground px-5 py-3 text-center text-sm font-medium text-background"
        >
          Edit profile
        </Link>
        <button
          onClick={async () => {
            await supabase.auth.signOut();
            navigate({ to: "/auth" });
          }}
          className="rounded-md border px-5 py-3 text-sm font-medium transition-colors hover:bg-secondary"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
