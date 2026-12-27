// Kokoelman visajoukko näkymättömään rakenteiseen dataan (components/tn20/KokoelmaLd.tsx).
// Visojen ja pelien ehdotukset tulevat suositusmoottorista (lib/suositukset/), eivät täältä.
import { type Resolved } from "@/lib/visanKokoelma";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Kysely = any;

/** Kokoelman oma joukko (sama logiikka kuin aiemmin pelisivulla). */
export function kokoelmanJoukko(q: Kysely, r: Pick<Resolved, "key">, collection: string | null): Kysely {
  return r.key === "kaupungit" ? q.eq("category", "kaupungit")
    : r.key === "tiede" ? q.eq("category", "tiede-teknologia")
    : r.key === "jaakiekko" ? q.or("category.eq.jaakiekko,genre.eq.jaakiekko")
    : r.key === "jalkapallo" ? q.eq("genre", "jalkapallo")
    : r.key === "vaalit" ? q.eq("category", "politiikka")
    : r.key === "nostalgia" ? q.contains("section_tags", ["nostalgia"])
    : r.key === "yleistieto" ? q.eq("collection", "yleistieto").neq("category", "kaupungit").neq("category", "ruoka-juoma")
    : q.eq("collection", collection ?? r.key);
}
