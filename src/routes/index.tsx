import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ActivityCard, PersonCard, PlaceCard, Section } from "@/components/cards";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/states";
import { useActivities, useMe, useMyLinks, usePeople, usePlaces, useToggle } from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Explore — My Neighborhood" },
      { name: "description", content: "Find something worth doing in Lagos. Find people who want to do it too." },
      { property: "og:title", content: "My Neighborhood — Find something worth doing" },
      { property: "og:description", content: "Discover activities and places around you, and the people interested in them." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <Explore />
    </AppShell>
  ),
});

const filters = ["All", "Art", "Music", "Food", "Fitness", "Culture"];

function greeting() {
  const h = Number(new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Explore() {
  const me = useMe();
  const [filter, setFilter] = useState("All");
  const activities = useActivities();
  const places = usePlaces();
  const people = usePeople();
  const links = useMyLinks();
  const saveA = useToggle("saved_activities");
  const saveP = useToggle("saved_places");

  const list = (activities.data ?? []).filter((a) => filter === "All" || a.category === filter);
  const mine = me.data?.interests;
  const rankedPeople = [...(people.data ?? [])].sort(
    (a, b) => b.interests.filter((i) => mine?.includes(i)).length - a.interests.filter((i) => mine?.includes(i)).length,
  );

  return (
    <>
      <header className="fade-in px-4 pt-10 md:px-8 md:pt-14">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-muted-foreground">My Neighborhood</p>
          <Link
            to="/profile"
            className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-secondary"
            aria-label={`Location: ${me.data?.neighborhood ?? me.data?.city}. Change`}
          >
            <MapPin className="size-3.5 text-cobalt" aria-hidden />
            {me.data?.city}
            {me.data?.neighborhood && <span className="text-muted-foreground">· {me.data.neighborhood}</span>}
          </Link>
        </div>
        <h1 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">
          {greeting()}, {me.data?.name}.
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">What's happening around you?</p>
      </header>

      <div role="tablist" aria-label="Filter by interest" className="no-scrollbar mt-6 flex gap-2 overflow-x-auto px-4 md:px-8">
        {filters.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm transition-colors",
              filter === f ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <Section
        title="Worth checking out"
        action={
          <Link to="/activities" className="text-sm text-cobalt hover:underline">
            See all
          </Link>
        }
      >
        {activities.isLoading ? (
          <SkeletonCards />
        ) : activities.isError ? (
          <ErrorState onRetry={() => activities.refetch()} />
        ) : list.length === 0 ? (
          <div className="px-4 md:px-8">
            <EmptyState title={`Nothing in ${filter} this week.`} body="Try another interest — or check back soon." />
          </div>
        ) : (
          <div className="grid gap-10 px-4 md:grid-cols-2 md:px-8">
            {list.map((a) => (
              <ActivityCard
                key={a.id}
                a={a}
                saved={!!links.data?.savedActivities.has(a.id)}
                onSave={() => saveA.mutate({ id: a.id, on: !links.data?.savedActivities.has(a.id) })}
              />
            ))}
          </div>
        )}
      </Section>

      <Section
        title="People are interested in"
        action={
          <Link to="/people" className="text-sm text-cobalt hover:underline">
            See all
          </Link>
        }
      >
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 md:px-8">
          {rankedPeople.slice(0, 6).map((p) => (
            <PersonCard key={p.id} person={p} mine={mine} />
          ))}
        </div>
      </Section>

      <Section
        title="Places you might like"
        action={
          <Link to="/places" className="text-sm text-cobalt hover:underline">
            See all
          </Link>
        }
      >
        <div className="no-scrollbar flex gap-4 overflow-x-auto px-4 md:px-8">
          {(places.data ?? []).map((p) => (
            <PlaceCard
              key={p.id}
              p={p}
              saved={!!links.data?.savedPlaces.has(p.id)}
              onSave={() => saveP.mutate({ id: p.id, on: !links.data?.savedPlaces.has(p.id) })}
            />
          ))}
        </div>
      </Section>
    </>
  );
}
