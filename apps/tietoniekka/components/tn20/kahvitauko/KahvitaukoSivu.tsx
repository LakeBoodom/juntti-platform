// KAHVITAUKO 1.1 — yhteinen palvelinosa reiteille /kahvitauko ja /kahvitauko/[pvm]. Sivulle lähtee vain valittu painos
// (julkaistu, tai allekirjoitetussa esikatselussa luonnos), ei koskaan muita päiviä, ehdotuksia eikä tarkistuslokeja.
import type { Metadata } from "next";
import { helsinginPvm, siirraPvm } from "@juntti/kahvitauko";
import { brand } from "@/config/brand";
import { jakoMeta } from "@/lib/jakoMeta";
import { lisapelit, painosPolku } from "@/lib/kahvitauko/data";
import type { Painos } from "@/lib/kahvitauko/tyypit";
import { paivays } from "@/lib/kahvitauko/pvm";
import Kahvitauko from "./Kahvitauko";

/** Kaikki Kahvitauon sivut: ei hakukoneisiin (pilotti, 01-Pelaaja.md), ei sivukarttaan eikä navigaatioon. */
export const KT_ROBOTS: Metadata["robots"] = { index: false, follow: false, googleBot: { index: false, follow: false } };

export function kahvitaukoMeta(p: Painos | null): Metadata {
  if (!p) return { title: "Kahvitauko", robots: KT_ROBOTS };
  const pv = paivays(p.pvm);
  const title = `Kahvitauko ${pv.pv}`;
  return {
    title,
    description: "Päivän visa: seitsemän kysymystä.",
    robots: KT_ROBOTS,
    alternates: { canonical: painosPolku(p.pvm) },
    /* Jakokuva vain julkaistusta painoksesta (esikatselussa ei kuvaa eikä painoslinkin og-tietoja). */
    ...(p.esikatselu ? {} : jakoMeta({ title, description: "Päivän visa: seitsemän kysymystä.", url: painosPolku(p.pvm), kuva: `/og/kahvitauko?pvm=${p.pvm}` })),
  };
}

export default async function KahvitaukoSivu({ painos, kansiHref }: { painos: Painos; kansiHref: string }) {
  const tanaan = helsinginPvm();
  const lisa = painos.esikatselu ? [] : await lisapelit(tanaan).catch(() => []);
  return (
    <Kahvitauko
      painos={painos}
      julkaisija={brand.name}
      nykyinen={!painos.esikatselu && painos.pvm >= siirraPvm(tanaan, -1)}
      kansiHref={kansiHref}
      jakoPolku={painosPolku(painos.pvm)}
      ogKuva={painos.esikatselu ? null : `/og/kahvitauko?pvm=${painos.pvm}`}
      lisapelit={lisa}
    />
  );
}
