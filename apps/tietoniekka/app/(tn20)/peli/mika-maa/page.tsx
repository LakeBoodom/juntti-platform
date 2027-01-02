// MIKÄ MAA? — päivän vihjepeli /peli/mika-maa (toteutusbrief 25.–28.10.2026, CD-paketti 7.11.2026, vaihe M-C).
// Sama maa kaikille tänään (Helsingin päivä, toistosuoja 60 pv, lib/vihjepeli/arvonta.ts). Vihjeet 1–3 tulevat
// kannasta (vihjepeli_vihjeet, vain tarkistetut), siluetti, maanosa ja pääkaupunki aineistosta (maat.json).
//   /peli/mika-maa             päivän maa
//   /peli/mika-maa?kohde=x7k2  arvottu maa ("Arvo uusi maa", 98 muuta maata), ei vaikuta päivän tulokseen
//   /peli/mika-maa?maanosa=oseania&kohde=x7k2&ei=AUS  vapaa peli maanosasta (Karttapelit 2.4), ei edellistä maata
//   /peli/mika-maa?maanosa=oseania&kohde=uusi&ei=AUS  palvelin arpoo maan ja ohjaa haastelinkkiin ?kohde=m1… (pysyvä)
//   /peli/mika-maa?pvm=2026-12-16&kohde=m1…        jaettu päivän maa: sama maa myöhemminkin (lib/reittipeli/haaste.ts)
// Julkaistu 7.11.2026 (MM_JULKAISU): päivän maan historia ja toistosuoja alkavat siitä, ks. arvonta.historia().

import type { Metadata } from "next";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { jakoMeta, jakoOsoite } from "@/lib/jakoMeta";
import { helsinginPaiva } from "@/lib/aika";
import { maaKierros } from "@/lib/vihjepeli/data";
import { mmLinkkikortti } from "@/lib/karttapelijako";
import { maaHaaste, onMaahaaste } from "@/lib/reittipeli/haaste";
import { uusiSiemen } from "@/lib/vihjepeli/mikamaa";
import { redirect } from "next/navigation";
import { MAA_JULKAISU } from "@/lib/vihjepeli/aiheet/maa";
import { MM_KOTI, MM_NIMI, MM_SIVU } from "@/lib/vihjepeli/mikamaa";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";
import VihjepeliClient from "@/components/tn20/vihjepeli/VihjepeliClient";
import "./mikamaa.css";

export const dynamic = "force-dynamic";

const KUVAUS = "Tunnista päivän maa vihjeistä. Jokainen väärä arvaus avaa uuden vihjeen, ja etäisyys ja suunta kertovat, kuinka lähellä olit.";
const SIEMEN = /^[a-z0-9]{3,16}$/;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const iso = helsinginPaiva().iso;
  /* Karttapelit 2.4 §7: otsikko haasteena, kuvaus mekaniikkana; ei maata eikä tulosta. */
  const kortti = mmLinkkikortti(!(typeof sp.kohde === "string" && onMaahaaste(sp.kohde)) || typeof sp.pvm === "string");
  return {
    /* Ei hakukoneisiin ennen julkaisua (sivukartta lisää sivun samana päivänä). */
    ...(iso < MAA_JULKAISU ? { robots: { index: false, follow: false } } : {}),
    title: "Mikä maa? – arvaa päivän maa vihjeistä | Tietoniekka",
    description: KUVAUS,
    alternates: { canonical: MM_SIVU },
    /* Esikatselukortti (v4 §4, CD §5): koukku = päivän vihje 1, ei maata eikä tulosta; kuva vaihtuu päivittäin (?p=). */
    ...jakoMeta({ title: kortti.otsikko, description: kortti.kuvaus, url: jakoOsoite(MM_SIVU, sp, ["maanosa", "pvm", "kohde", "tulos"]), kuva: "/og/mika-maa" }),
  };
}

export default async function MikaMaaSivu({ searchParams }: Props) {
  const sp = await searchParams;
  const maanosa = typeof sp.maanosa === "string" && /^[a-z-]{2,30}$/.test(sp.maanosa) ? sp.maanosa : null;
  const ei = typeof sp.ei === "string" && /^[A-Z]{3}$/.test(sp.ei) ? sp.ei : null;
  /* Arvo uusi maa (Karttapelit 2.4 §9): palvelin arpoo ja ohjaa haastelinkkiin, jossa maa on tunnisteessa. */
  if (sp.kohde === "uusi") {
    const u = await maaKierros(helsinginPaiva().iso, uusiSiemen(), { maanosa, ei });
    const t = u ? maaHaaste(u.oikea.id) : null;
    redirect(`${MM_SIVU}?${u?.maanosa ? `maanosa=${u.maanosa}&` : ""}kohde=${t ?? uusiSiemen()}`);
  }
  const siemen = typeof sp.kohde === "string" && SIEMEN.test(sp.kohde) ? sp.kohde : null;
  /* Karttapelit 2.4: vapaa peli maanosasta (?maanosa=oseania&kohde=…), ei edellistä maata heti uudelleen (?ei=FJI). */
  const k = await maaKierros(helsinginPaiva().iso, siemen, { maanosa, ei, pvm: typeof sp.pvm === "string" ? sp.pvm : null });
  return (
    <>
      <JsonLd data={peliLd({ name: MM_NIMI, url: MM_SIVU, description: KUVAUS })} />
      {k ? (
        <VihjepeliClient k={k} alkuArvaus={siemen && typeof sp.valinta === "string" && k.kohteet.some((m) => m.id === sp.valinta) ? sp.valinta : null} seuraava={<SeuraavaPeli peli="kartta:mika-maa" maanosa={k.maanosa} ei={k.oikea.id} />} jatko={<PelinJalkeen peli="kartta:mika-maa" />} />
      ) : (
        <div className="mm">
          <div className="mm-main">
            <div className="mm-virhe" role="alert">
              <b>Päivän maata ei saatu haettua.</b>
              <span>Kokeile hetken päästä uudelleen.</span>
              <a href={MM_KOTI.href}>← {MM_KOTI.nimi}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
