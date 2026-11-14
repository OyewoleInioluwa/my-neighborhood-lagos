import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { ActivityCard } from "@/components/cards";
import { ErrorState, SkeletonCards } from "@/components/states";
import { useActivities, useMyLinks, useToggle } from "@/lib/data";

export const Route = createFileRoute("/activities/")({
  head: () => ({
    meta: [
      { title: "Activities this week — My Neighborhood" },
      { name: "description", content: "Walks, open mics, runs and workshops happening around Lagos this week." },
      { property: "og:title", content: "Activities this week — My Neighborhood" },
      { property: "og:description", content: "Walks, open mics, runs and workshops happening around Lagos this week." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <Activities />
    </AppShell>
  ),
});

function Activities() {
  const q = useActivities();
  const links = useMyLinks();
  const save = useToggle("saved_activities");
  return (
    <>
      <PageHeader eyebrow="This week" title="Things to do">
        <p className="mt-2 text-muted-foreground">Pick one. See who's going. Go.</p>
      </PageHeader>
      {q.isLoading ? (
        <SkeletonCards />
      ) : q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : (
        <div className="grid gap-10 px-4 md:grid-cols-2 md:px-8">
          {q.data!.map((a) => (
            <ActivityCard
              key={a.id}
              a={a}
              saved={!!links.data?.savedActivities.has(a.id)}
              onSave={() => save.mutate({ id: a.id, on: !links.data?.savedActivities.has(a.id) })}
            />
          ))}
        </div>
      )}
    </>
  );
}
