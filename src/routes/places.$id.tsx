import { createFileRoute, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Check, MapPin } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ActivityCard, PersonRow, SaveButton } from "@/components/cards";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { useMe, useMyLinks, usePlace, useToggle } from "@/lib/data";
import { imageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/places/$id")({
  head: () => ({
    meta: [
      { title: "Place — My Neighborhood" },
      { name: "description", content: "What it is, what's on, and who's interested in going." },
      { property: "og:title", content: "Place — My Neighborhood" },
      { property: "og:description", content: "What it is, what's on, and who's interested in going." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <PlaceDetail />
    </AppShell>
  ),
});

function PlaceDetail() {
  const { id } = Route.useParams();
  const router = useRouter();
  const q = usePlace(id);
  const me = useMe();
  const links = useMyLinks();
  const save = useToggle("saved_places");
  const saveA = useToggle("saved_activities");
  const interest = useToggle("place_interests");

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState onRetry={() => q.refetch()} />;
  const p = q.data;
  if (!p)
    return (
      <div className="px-4 pt-12">
        <EmptyState title="We couldn't find this place." body="It may have been removed." />
      </div>
    );

  const saved = !!links.data?.savedPlaces.has(p.id);
  const interested = !!links.data?.interestedPlaces.has(p.id);
  const others = p.people.filter((x) => x.id !== me.data?.id);

  return (
    <article className="fade-in">
      <div className="relative">
        <img
          src={imageSrc(p.image_url)}
          alt={p.name}
          width={1200}
          height={912}
          className="aspect-[4/5] w-full object-cover md:aspect-[16/9] md:rounded-b-md"
        />
        <button
          onClick={() => router.history.back()}
          aria-label="Go back"
          className="absolute top-4 left-4 grid size-10 place-items-center rounded-full bg-background/90 backdrop-blur"
        >
          <ArrowLeft className="size-4" aria-hidden />
        </button>
      </div>
      <div className="px-4 pt-6 md:px-8">
        <p className="eyebrow text-terracotta">{p.category}</p>
        <h1 className="mt-2 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">{p.name}</h1>
        <p className="mt-3 flex items-center gap-2 text-lg">
          <MapPin className="size-4 text-cobalt" aria-hidden />
          {p.location}, {p.neighborhood}
        </p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => interest.mutate({ id: p.id, on: !interested })}
            aria-pressed={interested}
            disabled={interest.isPending}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-md px-5 py-3.5 text-sm font-medium transition-colors",
              interested ? "bg-cobalt text-cobalt-foreground" : "bg-foreground text-background hover:bg-foreground/90",
            )}
          >
            {interested && <Check className="size-4" aria-hidden />}
            {interested ? "You want to go" : "I want to go"}
          </button>
          <SaveButton
            variant="plain"
            saved={saved}
            label={p.name}
            onToggle={() => save.mutate({ id: p.id, on: !saved })}
            className="size-12 rounded-md"
          />
        </div>

        <p className="mt-8 text-lg leading-relaxed">{p.description}</p>

        {p.activities.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold tracking-tight">Happening here</h2>
            <div className="grid gap-8 md:grid-cols-2">
              {p.activities.map((a) => (
                <ActivityCard
                  key={a.id}
                  a={a}
                  saved={!!links.data?.savedActivities.has(a.id)}
                  onSave={() => saveA.mutate({ id: a.id, on: !links.data?.savedActivities.has(a.id) })}
                />
              ))}
            </div>
          </section>
        )}

        <section className="mt-12">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-semibold tracking-tight">People interested</h2>
            <span className="text-sm text-muted-foreground">{p.people.length}</span>
          </div>
          {others.length === 0 ? (
            <EmptyState title="Nobody yet." body="Say you want to go and others exploring nearby will see it." />
          ) : (
            <div className="mt-4">
              {others.map((x) => (
                <PersonRow key={x.id} person={x} mine={me.data?.interests} />
              ))}
            </div>
          )}
        </section>
      </div>
    </article>
  );
}
