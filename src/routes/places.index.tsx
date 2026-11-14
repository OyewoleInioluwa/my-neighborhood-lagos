import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { PlaceCard } from "@/components/cards";
import { ErrorState, SkeletonCards } from "@/components/states";
import { useMyLinks, usePlaces, useToggle } from "@/lib/data";

export const Route = createFileRoute("/places/")({
  head: () => ({
    meta: [
      { title: "Places — My Neighborhood" },
      { name: "description", content: "A city guide to galleries, parks, hubs and green spaces worth visiting in Lagos." },
      { property: "og:title", content: "Places worth visiting — My Neighborhood" },
      { property: "og:description", content: "A city guide to galleries, parks, hubs and green spaces in Lagos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <Places />
    </AppShell>
  ),
});

function Places() {
  const q = usePlaces();
  const links = useMyLinks();
  const save = useToggle("saved_places");
  return (
    <>
      <PageHeader eyebrow="City guide" title="Places worth your afternoon">
        <p className="mt-2 text-muted-foreground">Somewhere new, or somewhere you've been meaning to go.</p>
      </PageHeader>
      {q.isLoading ? (
        <SkeletonCards />
      ) : q.isError ? (
        <ErrorState onRetry={() => q.refetch()} />
      ) : (
        <div className="grid gap-10 px-4 md:grid-cols-2 md:px-8">
          {q.data!.map((p) => (
            <PlaceCard
              key={p.id}
              p={p}
              layout="feature"
              saved={!!links.data?.savedPlaces.has(p.id)}
              onSave={() => save.mutate({ id: p.id, on: !links.data?.savedPlaces.has(p.id) })}
            />
          ))}
        </div>
      )}
    </>
  );
}
