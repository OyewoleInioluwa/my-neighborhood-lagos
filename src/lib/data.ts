import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./auth";

export type Person = {
  id: string;
  name: string;
  neighborhood: string | null;
  avatar_url: string | null;
  bio: string | null;
  interests: string[];
};

const personSelect = "id,name,neighborhood,avatar_url,bio,profile_interests(interests(name))";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toPerson(p: any): Person {
  return {
    id: p.id,
    name: p.name,
    neighborhood: p.neighborhood,
    avatar_url: p.avatar_url,
    bio: p.bio,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    interests: (p.profile_interests ?? []).map((pi: any) => pi.interests?.name).filter(Boolean),
  };
}

export function useMe() {
  const { session } = useAuth();
  const uid = session?.user.id;
  return useQuery({
    queryKey: ["me", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select(`${personSelect},onboarded,city_id,cities(name)`)
        .eq("user_id", uid!)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        ...toPerson(data),
        onboarded: data.onboarded,
        city_id: data.city_id,
        city: (data.cities as { name: string } | null)?.name ?? "Lagos",
      };
    },
  });
}

export function useInterests() {
  return useQuery({
    queryKey: ["interests"],
    queryFn: async () => {
      const { data, error } = await supabase.from("interests").select("id,name").order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useCities() {
  return useQuery({
    queryKey: ["cities"],
    queryFn: async () => {
      const { data, error } = await supabase.from("cities").select("id,name,neighborhoods(name)").order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useActivities() {
  return useQuery({
    queryKey: ["activities"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activities")
        .select("*, activity_interests(profile_id)")
        .order("event_time");
      if (error) throw error;
      return data;
    },
  });
}

export function useActivity(id: string) {
  return useQuery({
    queryKey: ["activity", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activities")
        .select(`*, places(id,name), activity_interests(profile_id, profiles(${personSelect}))`)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        ...data,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        people: (data.activity_interests ?? []).map((a: any) => toPerson(a.profiles)),
      };
    },
  });
}

export function usePlaces() {
  return useQuery({
    queryKey: ["places"],
    queryFn: async () => {
      const { data, error } = await supabase.from("places").select("*, place_interests(profile_id)").order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function usePlace(id: string) {
  return useQuery({
    queryKey: ["place", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("places")
        .select(`*, activities(*, activity_interests(profile_id)), place_interests(profile_id, profiles(${personSelect}))`)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        ...data,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        people: (data.place_interests ?? []).map((a: any) => toPerson(a.profiles)),
      };
    },
  });
}

export function usePeople() {
  const me = useMe();
  return useQuery({
    queryKey: ["people", me.data?.id],
    enabled: !!me.data,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select(personSelect)
        .eq("onboarded", true)
        .neq("id", me.data!.id)
        .order("created_at");
      if (error) throw error;
      return data.map(toPerson);
    },
  });
}

export function useMyLinks() {
  const me = useMe();
  const pid = me.data?.id;
  return useQuery({
    queryKey: ["links", pid],
    enabled: !!pid,
    queryFn: async () => {
      const [sa, sp, ai, pi] = await Promise.all([
        supabase.from("saved_activities").select("activity_id").eq("profile_id", pid!),
        supabase.from("saved_places").select("place_id").eq("profile_id", pid!),
        supabase.from("activity_interests").select("activity_id").eq("profile_id", pid!),
        supabase.from("place_interests").select("place_id").eq("profile_id", pid!),
      ]);
      const err = sa.error || sp.error || ai.error || pi.error;
      if (err) throw err;
      return {
        savedActivities: new Set(sa.data!.map((r) => r.activity_id)),
        savedPlaces: new Set(sp.data!.map((r) => r.place_id)),
        interestedActivities: new Set(ai.data!.map((r) => r.activity_id)),
        interestedPlaces: new Set(pi.data!.map((r) => r.place_id)),
      };
    },
  });
}

type Kind = "saved_activities" | "saved_places" | "activity_interests" | "place_interests";

export function useToggle(kind: Kind) {
  const me = useMe();
  const qc = useQueryClient();
  const col = kind === "saved_activities" || kind === "activity_interests" ? "activity_id" : "place_id";
  return useMutation({
    mutationFn: async ({ id, on }: { id: string; on: boolean }) => {
      const pid = me.data!.id;
      if (on) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await supabase.from(kind).insert({ profile_id: pid, [col]: id } as any);
        if (error) throw error;
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase.from(kind).delete() as any).eq("profile_id", pid).eq(col, id);
        if (error) throw error;
      }
    },
    onSettled: () => qc.invalidateQueries(),
  });
}

export function sharedWith(mine: string[] | undefined, theirs: string[]) {
  const set = new Set(mine ?? []);
  return theirs.filter((i) => set.has(i));
}

export function formatWhen(iso: string, long = false) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-GB", { weekday: long ? "long" : "short", timeZone: "Africa/Lagos" });
  const time = d
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" })
    .replace(":00", "");
  return `${day} · ${time}`;
}
