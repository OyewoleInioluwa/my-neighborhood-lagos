import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { ActivityCard, PlaceCard } from "@/components/cards";
import { EmptyState, LoadingState } from "@/components/states";
import { useActivities, useMyLinks, usePlaces, useToggle } from "@/lib/data";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved — My Neighborhood" },
      { name: "description", content: "Activities and places you've saved for later." },
      { property: "og:title", content: "Saved — My Neighborhood" },
      { property: "og:description", content: "Activities and places you've saved for later." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <Saved />
    </AppShell>
  ),
});

function Saved() {
  const links = useMyLinks();
  const activities = useActivities();
  const places = usePlaces();
  const saveA = useToggle("saved_activities");
  const saveP = useToggle("saved_places");

  if (links.isLoading || activities.isLoading || places.isLoading) return <LoadingState />;
  const sa = (activities.data ?? []).filter((a) => links.data?.savedActivities.has(a.id));
  const sp = (places.data ?? []).filter((p) => links.data?.savedPlaces.has(p.id));

  return (
    <>
      <PageHeader eyebrow="Your list" title="Saved" />
      <section className="px-4 md:px-8">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Activities</h2>
        {sa.length === 0 ? (
          <EmptyState
            title="No saved activities yet."
            body="Tap the bookmark on anything you'd like to do, and it'll wait for you here."
            action={<Link to="/activities" className="text-sm font-medium text-cobalt hover:underline">Browse activities →</Link>}
          />
        ) : (
          <div className="grid gap-10 md:grid-cols-2">
            {sa.map((a) => (
              <ActivityCard key={a.id} a={a} saved onSave={() => saveA.mutate({ id: a.id, on: false })} />
            ))}
          </div>
        )}
      </section>
      <section className="mt-14 px-4 md:px-8">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Places</h2>
        {sp.length === 0 ? (
          <EmptyState
            title="No saved places yet."
            body="Start exploring and save somewhere you'd like to visit."
            action={<Link to="/places" className="text-sm font-medium text-cobalt hover:underline">Explore places →</Link>}
          />
        ) : (
          <div className="grid gap-10 md:grid-cols-2">
            {sp.map((p) => (
              <PlaceCard key={p.id} p={p} layout="feature" saved onSave={() => saveP.mutate({ id: p.id, on: false })} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
