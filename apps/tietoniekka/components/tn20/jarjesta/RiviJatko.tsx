// JÄRJESTÄ — tuloksen jatko (CD 2d/3a, Heikki 2.11.2026): Seuraava rivi (lime) → Uusi kierros → Jaa peli (yhteinen JaaPainike,
// Heikki 27.12.2026). Oikean järjestyksen jälkeen saman rivin uusiminen olisi turhaa, joten kierros on uusi rivi.
import type { ReactNode } from "react";
import JaaPainike, { type Jako, type Jakokortti } from "@/components/tn20/jako/JaaPainike";
import { KaveriVertailu } from "@/components/tn20/kaveri/Kaveri";
import type { KaverinTulos, OmaTulos } from "@/lib/kaveri";
import { tulosjakoteksti, vastahaasteteksti } from "@/lib/korttinimi";

/** Järjestä-pelien jako: linkki avaa saman rivin, tulos (&tulos=n-total) vain pelaajan valinnasta. */
export function jarjestaJako(o: { nimi: string; url: string; oikein: number; kaikki: number; kaveri?: KaverinTulos | null; kortti?: Jakokortti }): Jako {
  const luku = `${o.oikein}/${o.kaikki}`;
  return {
    nimi: o.nimi,
    url: o.url,
    tulosUrl: `${o.url}&tulos=${o.oikein}-${o.kaikki}`,
    tuloslause: o.kaveri ? vastahaasteteksti(luku, o.kaveri.lyhyt) : tulosjakoteksti(o.nimi, `sain ${luku} oikeille paikoille`),
    kortti: o.kortti,
  };
}

export default function RiviJatko({
  seuraava,
  uusi,
  jako,
  lisa,
  vertailu,
  alku,
}: {
  /** Seuraava pakka; ei /oma-pakoissa. */
  seuraava?: string;
  uusi: { teksti: string; onClick: () => void; kesken?: boolean };
  jako: Jako;
  lisa?: ReactNode;
  /** Heti tuloksen alle (henkilöhaasteen jatko). */
  alku?: ReactNode;
  /** Haastetun polku (v4 §5): oma ja kaverin tulos rinnakkain ennen jatkoa; jaossa tulos on vastahaaste. */
  vertailu?: { oma: OmaTulos; kaveri: KaverinTulos } | null;
}) {
  return (
    <>
      {alku}
      {vertailu && <KaveriVertailu oma={vertailu.oma} kaveri={vertailu.kaveri} taso="h2" />}
      {seuraava && <a className="jr-nappi" href={seuraava} data-tn-entry="tulos:seuraava-rivi">Seuraava rivi</a>}
      <button type="button" className="jr-nappi2" onClick={uusi.onClick} disabled={uusi.kesken}>{uusi.kesken ? "Arvotaan…" : uusi.teksti}</button>
      <div className="jr-jaa"><JaaPainike laji="peli" jako={jako} /></div>
      {lisa}
    </>
  );
}
