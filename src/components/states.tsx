import type { ReactNode } from "react";

export function LoadingState({ full }: { full?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center ${full ? "min-h-screen" : "py-24"}`}
    >
      <span className="size-5 animate-spin rounded-full border-2 border-border border-t-foreground" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function SkeletonCards({ n = 2 }: { n?: number }) {
  return (
    <div className="space-y-6 px-4 md:px-8" aria-hidden>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="space-y-3">
          <div className="aspect-[4/3] animate-pulse rounded-md bg-muted" />
          <div className="h-5 w-1/2 animate-pulse rounded bg-muted" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div role="alert" className="mx-4 my-12 border-t pt-8 text-center md:mx-8">
      <p className="text-lg font-medium">Something didn't load.</p>
      <p className="mt-1 text-sm text-muted-foreground">Check your connection and try again.</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-5 rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="border-t py-10">
      <p className="text-lg font-medium">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
