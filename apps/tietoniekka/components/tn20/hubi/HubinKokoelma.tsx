// Päivän kokoelmabanneri hubissa ja linkki kaikkiin kokoelmiin. Hubien kierrot: lib/promo/kokoelmabannerit.ts.
import Kokoelmabanneri from "@/components/tn20/kokoelma/Kokoelmabanneri";
import type { PerheAvain } from "@/lib/peliperheet";
import { hubinKokoelmabanneri, type BannerinParametrit } from "@/lib/promo/kokoelmabannerit";
import { HubiLinkki } from "./Hubipohja";

export default async function HubinKokoelma({ hubi, entry, ohita, parametrit }: {
  hubi: PerheAvain;
  /** Hubin etuliite mittauksessa, esim. "kuva-aani". */
  entry: string;
  /** Kokoelma, joka on jo sivun kärjessä. */
  ohita?: string | null;
  /** Vain esikatselussa: ?kokoelma ja ?pvm. */
  parametrit?: BannerinParametrit;
}) {
  const b = await hubinKokoelmabanneri(hubi, parametrit, ohita);
  return <div className="hb-osio">{b && <Kokoelmabanneri b={b} entry={entry} />}<HubiLinkki href="/kokoelmat">Kaikki kokoelmat</HubiLinkki></div>;
}
