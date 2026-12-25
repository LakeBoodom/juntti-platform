// LUONTO uudella rungolla (aalto 3, Heikki 25.12.2026). Sisäänheitto on Päivän ääni: päivän kymmenen lintua äänivisan
// pankista. Osiot kootaan kannan tageista ja visoista, koska kaikilla eläinvisoilla on sama tagi.
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import { haeAaniPankki, haeKaudet } from "@/lib/luonto2/data";
import { kausiPaivalle } from "@/lib/luonto2/kausi";
import type { Kysymys } from "@/lib/luonto2/tyypit";
import { kaksiTotta } from "@/lib/luontopelit";
import { paivaIndeksi } from "@/lib/tahdet/yhteiset";
import { LUONTO } from "../luonto";
import type { Kokoelma } from "../tyypit";
import type { SisaanheittoVisa } from "./data";
import type { Runko3Asetus } from "./tyypit";

const AANIA = 10;
/** Päivän ensimmäinen lintu on aina helppo: ääni, jonka moni tunnistaa. Vaihtuu päivittäin tässä järjestyksessä. */
const AVAAJAT = ["talitiainen", "varis", "kaki", "harakka", "laulujoutsen", "sinisorsa", "huuhkaja", "kurki", "mustarastas"];

/** Päivän ääni — kymmenen lintua äänivisan pankista. Sama kaikille koko Suomen vuorokauden. */
export async function paivanAani(iso: string): Promise<SisaanheittoVisa | null> {
  const pankki = await haeAaniPankki();
  if (pankki.length < AANIA) return null;
  const n = paivaIndeksi(iso);
  const avaaja = AVAAJAT.slice(n % AVAAJAT.length).concat(AVAAJAT).map((t) => pankki.find((l) => l.tunniste === t)).find(Boolean);
  const muut = sekoitaSiemenella(pankki.filter((l) => l !== avaaja), siemen(`paivan-aani:${iso}`));
  const linnut = [...(avaaja ? [avaaja] : []), ...muut].slice(0, AANIA);
  const kysymykset = linnut.map((l, i): Kysymys => ({
    id: l.tunniste, nro: i + 1, teksti: "Kuka tässä laulaa?", oikea: l.laji, selitys: l.fakta || null,
    vaihtoehdot: sekoitaSiemenella([l.laji, ...l.harhauttimet], siemen(`${iso}:${l.tunniste}`)),
    aani: { src: l.audio, kesto: l.kesto, vara: { nimi: "Päivän kuva", teksti: "Mikä lintu kuvassa on?", kuva: l.kuva } },
  }));
  return { id: `paivan-aani:${iso}`, slug: "", nimi: "Päivän ääni", aanivisa: "luonto:paivan-aani", polku: "/kokoelma/luonto", kysymykset };
}

const LINNUT = ["suomen-linnut-visa", "suomen-pollot-yon-aanettomat-mestarit", "tiedatko-metsosta-kaiken", "merikotka-visa", "kuikka-visa"];
const VEDET = ["suomen-kalat-visa", "itameri-visa", "jokien-salainen-elama-visa"];
/** Merkitty kannassa toiselle sivustolle (platform juntti), joten visa ei kuulu tälle sivulle. */
const MUUALLE = ["jarvien-katketyt-ihmeet-visa"];
const TUNTURIT = ["tunturin-salainen-elama-lappi-visa"];

/** Uusi visa tulee osioon tagistaan; tässä nimetyt visat siirtyvät tagin osiosta omaan aiheeseensa. */
const LUONNON_OSIOT: Kokoelma = {
  ...LUONTO,
  sections: [
    { slug: "linnut", title: "Linnut", visat: LINNUT },
    { slug: "elaimet", title: "Eläimet", pois: [...LINNUT, ...VEDET] },
    { slug: "metsat", title: "Metsät ja kasvit", tagit: ["kasvit-sienet", "maastot-vedet"], pois: [...VEDET, ...TUNTURIT, ...MUUALLE] },
    { slug: "vedet", title: "Vedet ja kalat", visat: VEDET },
    { slug: "tunturit", title: "Tunturit ja taivas", tagit: ["ilmiot"], visat: TUNTURIT },
  ],
};

export async function luonto3(iso: string): Promise<Runko3Asetus> {
  const { vuodenaika, avain } = kausiPaivalle(iso);
  const [kaudet, kaksi] = await Promise.all([haeKaudet(iso), kaksiTotta(paivaIndeksi(iso))]);
  const { paa, muut } = kaudet[avain];
  return {
    kokoelma: LUONNON_OSIOT,
    aksentti: "#6FD08C",
    koukku: "Suomen linnut, eläimet ja metsät. Kuinka hyvin tunnet luonnon?",
    sisaanheitto: () => paivanAani(iso),
    pelit: {
      otsikko: "Luontopelit",
      osionJalkeen: true,
      haasteet: kaksi ? [kaksi] : [],
      kuvakortit: ["kuvavisat"],
      kumpi: ["luonto"],
      tupla: "luonto",
      linkit: [
        { nimi: "Kuvavisa: Linnut", href: "/kuvavisa/linnut" },
        { nimi: "Kuvavisa: Eläimet", href: "/kuvavisa/elaimet?alue=suomi" },
        { nimi: "Kuvavisa: Kasvit ja puut", href: "/kuvavisa/kasvit" },
        { nimi: "Järjestä: Tunturit", href: "/peli/jarjesta/tunturit-korkeus" },
      ],
    },
    ajankohtaista: {
      otsikko: "Nyt luonnossa",
      rivit: [...(paa ? [paa] : []), ...muut].map((v) => ({ avain: `kausi-${v.slug}`, merkki: vuodenaika, teksti: v.nimi, href: `/visa/${v.slug}?aloita=1` })),
    },
    promot: ["kelikamera", "saaniekka", "aikamatka", "kerrostalokyttaaja", "mika-maa"],
    osiot: [],
    suositukset: [{ visa: "maantiedon-sekavisa" }, { visa: "musiikin-sekavisa" }],
    muualla: {
      otsikko: "Luontoa muualla",
      linkit: [
        { nimi: "Lasten visat", href: "/lapset" },
        { nimi: "Maantieto", href: "/kokoelma/matkakohteet" },
        { nimi: "Tiede ja teknologia", href: "/kokoelma/tiede" },
      ],
    },
  };
}
