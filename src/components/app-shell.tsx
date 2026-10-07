import { Link, Navigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Bookmark, Compass, MapPin, User, Users } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useMe } from "@/lib/data";
import { ErrorState, LoadingState } from "./states";

const nav = [
  { to: "/", label: "Explore", icon: Compass },
  { to: "/people", label: "People", icon: Users },
  { to: "/places", label: "Places", icon: MapPin },
  { to: "/saved", label: "Saved", icon: Bookmark },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const me = useMe();

  if (loading || (session && me.isLoading)) return <LoadingState full />;
  if (!session) return <Navigate to="/auth" />;
  if (me.isError) return <ErrorState onRetry={() => me.refetch()} />;
  if (!me.data?.onboarded) return <Navigate to="/onboarding" />;

  return (
    <div className="min-h-screen md:pl-56">
      <aside className="fixed inset-y-0 left-0 hidden w-56 flex-col border-r px-6 py-8 md:flex">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          My Neighborhood
        </Link>
        <nav aria-label="Main" className="mt-10 flex flex-col gap-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "bg-secondary !text-foreground font-medium" }}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="mx-auto max-w-3xl pb-28 md:pb-16">{children}</main>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {nav.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="group flex flex-col items-center gap-1 py-3 text-[11px] text-muted-foreground transition-colors"
                activeProps={{ className: "!text-foreground", "aria-current": "page" }}
              >
                <Icon className="size-5 transition-transform group-aria-[current=page]:scale-105" aria-hidden />
                <span>{label}</span>
                <span className="h-0.5 w-4 rounded-full bg-transparent transition-colors group-aria-[current=page]:bg-cobalt" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="fade-in px-4 pt-10 pb-6 md:px-8 md:pt-14">
      {eyebrow && <p className="eyebrow text-muted-foreground">{eyebrow}</p>}
      <h1 className="mt-2 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">{title}</h1>
      {children}
    </header>
  );
}
