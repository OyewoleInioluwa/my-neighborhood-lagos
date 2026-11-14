import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Check, MapPin } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { PersonRow, SaveButton } from "@/components/cards";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { formatWhen, useActivity, useMe, useMyLinks, useToggle } from "@/lib/data";
import { imageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/activities/$id")({
  head: () => ({
    meta: [
      { title: "Activity — My Neighborhood" },
      { name: "description", content: "See what's happening, where, and who else is interested." },
      { property: "og:title", content: "Activity — My Neighborhood" },
      { property: "og:description", content: "See what's happening, where, and who else is interested." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <ActivityDetail />
    </AppShell>
  ),
});

function ActivityDetail() {
  const { id } = Route.useParams();
  const router = useRouter();
  const q = useActivity(id);
  const me = useMe();
  const links = useMyLinks();
  const save = useToggle("saved_activities");
  const interest = useToggle("activity_interests");

  if (q.isLoading) return <LoadingState />;
  if (q.isError) return <ErrorState onRetry={() => q.refetch()} />;
  const a = q.data;
  if (!a)
    return (
      <div className="px-4 pt-12">
        <EmptyState title="This activity isn't around anymore." body="It may have ended or been removed." />
      </div>
    );

  const saved = !!links.data?.savedActivities.has(a.id);
  const interested = !!links.data?.interestedActivities.has(a.id);
  const others = a.people.filter((p) => p.id !== me.data?.id);
  const place = a.places as { id: string; name: string } | null;

  return (
    <article className="fade-in">
      <div className="relative">
        <img
          src={imageSrc(a.image_url)}
          alt={a.title}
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
        <p className="eyebrow text-terracotta">{a.category}</p>
        <h1 className="mt-2 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">{a.title}</h1>
        <p className="mt-3 text-lg">{a.neighborhood}</p>
        <p className="text-muted-foreground">{formatWhen(a.event_time, true)}</p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => interest.mutate({ id: a.id, on: !interested })}
            aria-pressed={interested}
            disabled={interest.isPending}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-md px-5 py-3.5 text-sm font-medium transition-colors",
              interested ? "bg-cobalt text-cobalt-foreground" : "bg-foreground text-background hover:bg-foreground/90",
            )}
          >
            {interested && <Check className="size-4" aria-hidden />}
            {interested ? "You're interested" : "I'm interested"}
          </button>
          <SaveButton
            variant="plain"
            saved={saved}
            label={a.title}
            onToggle={() => save.mutate({ id: a.id, on: !saved })}
            className="size-12 rounded-md"
          />
        </div>

        <p className="mt-8 text-lg leading-relaxed">{a.description}</p>

        <section className="mt-12" aria-labelledby="people-h">
          <div className="flex items-baseline justify-between">
            <h2 id="people-h" className="text-xl font-semibold tracking-tight">
              People interested
            </h2>
            <span className="text-sm text-muted-foreground">{a.people.length}</span>
          </div>
          {others.length === 0 ? (
            <EmptyState title="Nobody yet." body="Be the first — others often follow once someone says they're in." />
          ) : (
            <div className="mt-4">
              {others.map((p) => (
                <PersonRow key={p.id} person={p} mine={me.data?.interests} />
              ))}
            </div>
          )}
          {interested && <p className="mt-2 border-t pt-4 text-sm text-muted-foreground">You're on the list too.</p>}
        </section>

        <section className="mt-12 border-t pt-6" aria-labelledby="loc-h">
          <h2 id="loc-h" className="eyebrow text-muted-foreground">
            Location
          </h2>
          <p className="mt-2 flex items-start gap-2 text-lg">
            <MapPin className="mt-1 size-4 shrink-0 text-cobalt" aria-hidden />
            <span>
              {a.location}, {a.neighborhood}
            </span>
          </p>
          {place && (
            <Link to="/places/$id" params={{ id: place.id }} className="mt-2 inline-block text-sm text-cobalt hover:underline">
              About {place.name} →
            </Link>
          )}
        </section>
      </div>
    </article>
  );
}
