// Kokoelmahubien ja pelimuotosivujen oma sisältö (page_content-taulu): SEO-otsikko ja -kuvaus.
// learn-sarakkeen teksti näkyy vain /yhdista-sivulla laattojen alla (Heikki 29.12.2026); muilla sivuilla ei (Heikki 19.10.2026).
import { getSupabase } from "./supabase";

export type PageContent = {
  slug: string;
  kind: "collection" | "mode";
  name: string;
  seo_title: string | null;
  seo_description: string | null;
  learn: { title: string; intro: string; sections: Array<{ h: string; p: string[] }>; last_reviewed?: string } | null;
};

export async function getPageContent(slug: string): Promise<PageContent | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb
    .from("page_content" as never)
    .select("slug, kind, name, seo_title, seo_description, learn")
    .eq("slug", slug)
    .maybeSingle<PageContent>();
  return data ?? null;
}
