import { Link } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";
import { imageSrc } from "@/lib/images";
import { formatWhen, sharedWith, type Person } from "@/lib/data";
import { cn } from "@/lib/utils";

export function SaveButton({
  saved,
  onToggle,
  label,
  className,
  variant = "overlay",
}: {
  saved: boolean;
  onToggle: () => void;
  label: string;
  className?: string;
  variant?: "overlay" | "plain";
}) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle();
      }}
      className={cn(
        "grid size-10 place-items-center rounded-full transition-all active:scale-90",
        variant === "overlay" ? "bg-background/90 text-foreground backdrop-blur" : "border bg-background",
        className,
      )}
    >
      <Bookmark className={cn("size-4 transition-colors", saved && "fill-cobalt text-cobalt")} aria-hidden />
    </button>
  );
}

type ActivityLike = {
  id: string;
  title: string;
  neighborhood: string;
  category: string;
  image_url: string | null;
  event_time: string;
  activity_interests?: { profile_id: string }[];
};

export function ActivityCard({
  a,
  saved,
  onSave,
  size = "lg",
}: {
  a: ActivityLike;
  saved: boolean;
  onSave: () => void;
  size?: "lg" | "sm";
}) {
  const count = a.activity_interests?.length ?? 0;
  return (
    <Link
      to="/activities/$id"
      params={{ id: a.id }}
      className={cn("group block fade-in", size === "sm" && "w-64 shrink-0")}
    >
      <div className="relative overflow-hidden rounded-md bg-muted">
        <img
          src={imageSrc(a.image_url)}
          alt={a.title}
          loading="lazy"
          width={1200}
          height={912}
          className={cn(
            "w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]",
            size === "lg" ? "aspect-[4/3]" : "aspect-[4/5]",
          )}
        />
        <span className="eyebrow absolute top-3 left-3 rounded-sm bg-background/90 px-2 py-1 text-foreground">
          {a.category}
        </span>
        <SaveButton saved={saved} onToggle={onSave} label={a.title} className="absolute top-2 right-2" />
      </div>
      <div className="mt-3">
        <h3 className={cn("font-semibold tracking-tight", size === "lg" ? "text-2xl" : "text-lg")}>{a.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {a.neighborhood} · {formatWhen(a.event_time)}
        </p>
        <p className="mt-2 text-sm">
          <span className="font-medium text-cobalt">{count} {count === 1 ? "person" : "people"}</span>{" "}
          interested
        </p>
      </div>
    </Link>
  );
}

type PlaceLike = {
  id: string;
  name: string;
  neighborhood: string;
  category: string;
  image_url: string | null;
  description?: string;
  place_interests?: { profile_id: string }[];
};

export function PlaceCard({
  p,
  saved,
  onSave,
  layout = "tile",
}: {
  p: PlaceLike;
  saved: boolean;
  onSave: () => void;
  layout?: "tile" | "feature";
}) {
  const count = p.place_interests?.length ?? 0;
  return (
    <Link
      to="/places/$id"
      params={{ id: p.id }}
      className={cn("group block fade-in", layout === "tile" && "w-56 shrink-0")}
    >
      <div className="relative overflow-hidden rounded-md bg-muted">
        <img
          src={imageSrc(p.image_url)}
          alt={p.name}
          loading="lazy"
          width={1200}
          height={912}
          className={cn(
            "w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]",
            layout === "tile" ? "aspect-square" : "aspect-[16/10]",
          )}
        />
        <SaveButton saved={saved} onToggle={onSave} label={p.name} className="absolute top-2 right-2" />
      </div>
      <div className="mt-3">
        <p className="eyebrow text-terracotta">{p.category}</p>
        <h3 className={cn("mt-1 font-semibold tracking-tight", layout === "feature" ? "text-2xl" : "text-base")}>
          {p.name}
        </h3>
        <p className="text-sm text-muted-foreground">
          {p.neighborhood} · {count} interested
        </p>
        {layout === "feature" && p.description && (
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
        )}
      </div>
    </Link>
  );
}

export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const hue = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % 3;
  const tone = ["bg-foreground text-background", "bg-cobalt text-cobalt-foreground", "bg-terracotta text-background"][hue];
  const dims = { sm: "size-9 text-sm", md: "size-12 text-base", lg: "size-20 text-2xl" }[size];
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-full font-medium", tone, dims)}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export function PersonRow({ person, mine }: { person: Person; mine?: string[] | undefined }) {
  const shared = sharedWith(mine, person.interests);
  return (
    <div className="flex items-start gap-4 border-t py-4 fade-in">
      <Avatar name={person.name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate font-medium">{person.name}</p>
          <p className="shrink-0 text-xs text-muted-foreground">{person.neighborhood}</p>
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {person.interests.map((i, idx) => (
            <span key={i} className={cn(shared.includes(i) && "text-foreground")}>
              {idx > 0 && " · "}
              {i}
            </span>
          ))}
        </p>
        {shared.length > 0 && (
          <p className="mt-1.5 text-xs font-medium text-cobalt">
            You share {shared.length} {shared.length === 1 ? "interest" : "interests"}
          </p>
        )}
      </div>
    </div>
  );
}

export function PersonCard({ person, mine }: { person: Person; mine?: string[] | undefined }) {
  const shared = sharedWith(mine, person.interests);
  return (
    <div className="w-44 shrink-0 rounded-md border bg-card p-4 fade-in">
      <Avatar name={person.name} />
      <p className="mt-3 font-medium">{person.name}</p>
      <p className="text-xs text-muted-foreground">{person.neighborhood}</p>
      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{person.interests.join(" · ")}</p>
      {shared.length > 0 && <p className="mt-2 text-xs font-medium text-cobalt">{shared.length} shared</p>}
    </div>
  );
}

export function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <div className="mb-4 flex items-baseline justify-between px-4 md:px-8">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
