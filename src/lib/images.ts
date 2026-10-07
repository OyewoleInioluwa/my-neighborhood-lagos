import photoWalk from "@/assets/photo-walk.jpg";
import openMic from "@/assets/open-mic.jpg";
import communityRun from "@/assets/community-run.jpg";
import nikeGallery from "@/assets/nike-gallery.jpg";
import freedomPark from "@/assets/freedom-park.jpg";
import cchub from "@/assets/cchub.jpg";
import lekki from "@/assets/lekki-conservation.jpg";
import suya from "@/assets/suya.jpg";

const map: Record<string, string> = {
  "photo-walk": photoWalk,
  "open-mic": openMic,
  "community-run": communityRun,
  "nike-gallery": nikeGallery,
  "freedom-park": freedomPark,
  cchub,
  "lekki-conservation": lekki,
  suya,
};

/** Resolves a stored image key or absolute URL to a displayable src. */
export function imageSrc(key: string | null | undefined): string | undefined {
  if (!key) return undefined;
  if (key.startsWith("http")) return key;
  return map[key];
}
