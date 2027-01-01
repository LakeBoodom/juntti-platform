// KARTTAPELIT-HUBIN KORTIT, vain palvelimella: bannerin ja kortin teksti ja kuva pelin nyt auki olevasta tehtävästä (viikon reitti, päivän
// vuoro, uusin kamera). Uusi karttapeli = rivi PERHEEN_PELIT-listaan (lib/peliperheet.ts) ja haara tänne. null = pelistä ei ole korttia,
// jolloin se puuttuu hubista ja Karttapassista. Mikä maa?, Kelikamera ja Sääniekka eivät paljasta vastausta.
import type { HubKortti } from "@/components/tn20/karttapelit/KarttapelitHub";
import { JK_OLETUSTASO, JK_SIVU } from "@/lib/junankuljettaja";
import { paivanValinta } from "@/lib/junankuljettaja/vuoro";
import { KA_NIMI, KA_SIVU, kartanlukijaKuva } from "@/lib/kartanlukija/kartanlukija";
import { KK_SIVU } from "@/lib/kelikamera/kelikamera";
import type { kelikameraKierros } from "@/lib/kelikamera/data";
import { KL_KUNTIA, KL_SIVU } from "@/lib/kuntaliitos";
import { RN_SIVU, RN_USA_SIVU } from "@/lib/rajanaapurit";
import { maanantai, viikonReitti, viikonSiemen } from "@/lib/reittipeli/viikonReitit";
import { SN_NIMI, SN_SIVU } from "@/lib/saaniekka/nimet";
import { VPK_NIMI, VPK_SIVU } from "@/lib/vaalipiiriketju";
import { maaKierros } from "@/lib/vihjepeli/data";
import { MM_SIVU } from "@/lib/vihjepeli/mikamaa";
import { karttapeliPromo } from "./data";

type Kierros = Awaited<ReturnType<typeof kelikameraKierros>>;

const LUKU = ["nolla", "yksi", "kaksi", "kolme", "neljä", "viisi", "kuusi", "seitsemän", "kahdeksan"];
const VALIT = LUKU[KL_KUNTIA - 2];
/** Supabase-tallennuksen kuvan pienennös (sama kuin lib/kelikamera/data.ts kelikameraNosto). */
const pienennos = (src: string, w: number) => `${src.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/")}?width=${w}&quality=72`;

/** Reittipeli: viikon reitin juliste, vain lähtö ja maali. Banneri 1,6:1, kortti ja puhelimen banneri 2,4:1, puhelimen kortti ~1:1, tietokoneen banneri hubissa pysty. */
function reitti(peli: "rajanaapurit" | "osavaltiot" | "kuntaliitos", nimi: string, href: string, mita: string, iso: string): HubKortti {
  const viikko = maanantai(iso), juliste = (koko: string) => `/og/reitti/${peli}/${koko}?reitti=${viikonSiemen(viikko)}`;
  return {
    peli, nimi, href, tehtava: viikonReitti(peli, viikko)?.otsikko ?? "Viikon reitti", lupaus: `Saatko ${VALIT} ${mita} oikeaan järjestykseen?`, cta: "Valitse reitti",
    nosto: { src: juliste("juliste"), mobiili: juliste("juliste_kortti"), ruutu: juliste("juliste_hero") }, kortti: { src: juliste("juliste_kortti"), mobiili: juliste("juliste_ruutu") },
  };
}

export async function karttahubinKortti(peli: string, iso: string, kamera: Kierros | null): Promise<HubKortti | null> {
  switch (peli) {
    case "rajanaapurit": return reitti(peli, "Rajanaapurit", RN_SIVU, "maata", iso);
    case "osavaltiot": return { ...reitti(peli, "Osavaltionaapurit", RN_USA_SIVU, "osavaltiota", iso), tavut: "Osavaltio|naapurit" };
    case "kuntaliitos": return reitti(peli, "Kuntaliitos", KL_SIVU, "kuntaa", iso);
    case "junankuljettaja": return {
      peli, nimi: "Junankuljettaja", tavut: "Junan|kuljettaja", href: JK_SIVU, tehtava: paivanValinta(iso, JK_OLETUSTASO).reitti.otsikko,
      lupaus: `Saatko ${VALIT} asemaa oikeaan järjestykseen?`, cta: "Lähde matkaan",
      nosto: { src: "/20/karttapelit/juna-1200.webp", srcSet: "/20/karttapelit/juna-640.webp 640w, /20/karttapelit/juna-1200.webp 1200w" }, kortti: { src: "/20/karttapelit/juna-640.webp" },
    };
    /* Viitassa päivän ensimmäisen paikan ajomatkat, jotka näkyvät pelissä heti: vastaus ei paljastu. */
    case "kartanlukija": return {
      peli, nimi: KA_NIMI, href: KA_SIVU, tehtava: "Missä Mikko on tänään?", lupaus: "Tienviitta kertoo ajomatkat kolmeen kaupunkiin. Löydätkö hänet kartalta?", cta: "Etsi Mikko",
      nosto: { src: kartanlukijaKuva(iso), ruutu: `${kartanlukijaKuva(iso)}?koko=pysty` }, kortti: { src: kartanlukijaKuva(iso) },
    };
    case "kelikamera": return kamera && {
      peli, nimi: "Kelikamera", href: KK_SIVU, tehtava: "Missä päin Suomea ollaan?", lupaus: "Tunnista paikka aidosta kelikamerakuvasta.", cta: "Arvaa paikka",
      nosto: { src: pienennos(kamera.kuva.src, 800), srcSet: `${pienennos(kamera.kuva.src, 480)} 480w, ${pienennos(kamera.kuva.src, 800)} 800w` }, kortti: { src: pienennos(kamera.kuva.src, 480) },
    };
    /* Kierros haetaan, jotta kortti näkyy vain, kun päivän maa on olemassa. */
    case "mika-maa": return (await maaKierros(iso, null).catch(() => null)) && {
      peli, nimi: "Mikä maa?", href: MM_SIVU, tehtava: "Tunnistatko päivän maan?", lupaus: "Arvaa maa vihjeistä. Väärä vastaus kertoo suunnan ja etäisyyden.", cta: "Arvaa päivän maa",
      nosto: { tutka: true }, kortti: { tutka: true },
    };
    case "saaniekka": return {
      peli, nimi: SN_NIMI, href: SN_SIVU, tehtava: "Missä Suomessa oli kylmintä?", lupaus: "Arvaa kartalta päivän sään ääripäät.", cta: "Arvaa kartalta",
      nosto: { src: "/20/saaniekka/hero.webp", srcSet: "/20/saaniekka/hero-800.webp 800w, /20/saaniekka/hero.webp 1600w" }, kortti: { src: "/20/saaniekka/kortti.webp" },
    };
    /* Kirjaston ketjukuva, ei omaa karttakuvaa (Heikki 1.1.2027). */
    case "vaalipiiriketju": {
      const p = karttapeliPromo(peli);
      return p && { peli, nimi: VPK_NIMI, tavut: "Vaalipiiri|ketju", href: VPK_SIVU, tehtava: "Järjestä päivän kansanedustajat", lupaus: "Saatko kuusi kansanedustajaa oikeaan järjestykseen?", cta: "Rakenna ketju", nosto: { alue: p.kuva }, kortti: { alue: p.kuva } };
    }
    default: return null;
  }
}
