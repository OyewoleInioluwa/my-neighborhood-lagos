import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { PersonRow } from "@/components/cards";
import { ErrorState, LoadingState } from "@/components/states";
import { sharedWith, useMe, usePeople } from "@/lib/data";

export const Route = createFileRoute("/people")({
  head: () => ({
    meta: [
      { title: "People exploring around you — My Neighborhood" },
      { name: "description", content: "People you might enjoy doing things with, grouped by what you're both into." },
      { property: "og:title", content: "People exploring around you — My Neighborhood" },
      { property: "og:description", content: "People you might enjoy doing things with, based on shared interests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <People />
    </AppShell>
  ),
});

function People() {
  const me = useMe();
  const q = usePeople();
  const mine = me.data?.interests;
  const sorted = [...(q.data ?? [])].sort(
    (a, b) => sharedWith(mine, b.interests).length - sharedWith(mine, a.interests).length,
  );
  return (
    <>
      <PageHeader eyebrow="People exploring around you" title="People you might enjoy doing things with">
        <p className="mt-3 text-muted-foreground">Sorted by what you have in common, not by looks.</p>
      </PageHeader>
      <div className="px-4 md:px-8">
        {q.isLoading ? (
          <LoadingState />
        ) : q.isError ? (
          <ErrorState onRetry={() => q.refetch()} />
        ) : (
          sorted.map((p) => (
            <div key={p.id}>
              <PersonRow person={p} mine={mine} />
              {p.bio && <p className="-mt-2 pb-4 pl-16 text-sm text-muted-foreground">"{p.bio}"</p>}
            </div>
          ))
        )}
      </div>
    </>
  );
}
