// KARTTAPELIT-HUBIN KORTIT (pelimuotojen vaihe 5), vain palvelimella: kirjaston pelipromot perheen pelilistan avaimilla. Uusi karttapeli = rivi
// PERHEEN_PELIT-listaan (lib/peliperheet.ts) ja haara tänne. null = pelistä ei ole korttia, jolloin se puuttuu hubista ja Karttapassista.
import type { KkNosto } from "@/lib/kelikamera/data";
import { sopivat, type PromoAvain } from "@/lib/kokoelmat/runko3/promot";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { SN_NIMI } from "@/lib/saaniekka/nimet";
import { karttapeliPromo, mikaMaaPromo, omaPromo } from "./data";
import { kartanlukijaPromo } from "./alypelit";
import type { Pelipromo } from "./tyypit";

const banneri = (avain: PromoAvain) => sopivat({ promot: [avain], pelit: { otsikko: "" } })[0];

/** Tänään pelatun pelin kehote: mitä pelisivulla voi vielä tehdä. */
const TEHTY: Record<string, string> = {
  "mika-maa": "Uusi maa", rajanaapurit: "Uusi reitti", kuntaliitos: "Uusi reitti", junankuljettaja: "Uusi vuoro", vaalipiiriketju: "Uusi ketju",
  kartanlukija: "Katso tulos", kelikamera: "Katso tulos", saaniekka: "Katso tulos",
};

export async function karttahubinPromo(peli: string, iso: string, kelikamera: KkNosto | null): Promise<Pelipromo | null> {
  const promo = await kortti(peli, iso, kelikamera).catch(() => null);
  /* Ei Karttapeli-tunnistetta perheen omassa hubissa (sama sääntö kuin perheen nimellä). */
  return promo && { ...promo, tagi: undefined, tilaKehote: { kesken: "Jatka", tehty: TEHTY[peli] ?? "Pelaa uudelleen" } };
}

async function kortti(peli: string, iso: string, kelikamera: KkNosto | null): Promise<Pelipromo | null> {
  switch (peli) {
    case "mika-maa": return mikaMaaPromo(iso);
    case "rajanaapurit":
    case "kuntaliitos":
    case "junankuljettaja":
    case "vaalipiiriketju": return karttapeliPromo(peli);
    case "kartanlukija": return kartanlukijaPromo();
    case "kelikamera": { const b = banneri("kelikamera"); return b && kelikamera ? omaPromo(b, { saaniekka: null, kelikamera }, iso) : null; }
    case "saaniekka": {
      const b = banneri("saaniekka"), saaniekka = await saaniekkaNosto().catch(() => null);
      /* Hubissa pelin nimi ilman vuoroa: passi ja lista puhuvat samasta pelistä aamulla ja illalla. */
      const p = b && saaniekka ? await omaPromo(b, { saaniekka, kelikamera: null }, iso) : null;
      return p && { ...p, nimi: SN_NIMI };
    }
    default: return null;
  }
}
