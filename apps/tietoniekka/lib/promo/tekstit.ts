// PELIPROMOJEN TEKSTIT yhdessä paikassa (brief 27.12.2026 kohta 4, Claude Designin mallin Tekstit-välilehti). Näitä voi hioa
// koskematta komponenttiin. Tietorivin luvut tulevat aina pelistä tai kannasta, eivät täältä.
import { KAHVISUDOKU } from "@/lib/alypelit/kahvisudoku/asetukset";
import { KK_KAMEROITA } from "@/lib/kelikamera/kelikamera";
import { ELAMIA } from "@/lib/kumpi15/mitalit";
import { SANAETSIVA } from "@/lib/alypelit/sanaetsiva/asetukset";
import type { PromoKuva, PromoTila } from "./tyypit";
import { SN_NIMI } from "@/lib/saaniekka/nimet";

export type PromoTeksti = {
  nimi: string;
  /** Arvolupaus: mitä pelissä tehdään ja miksi se kannattaa avata. */
  lause: string;
  /** Tietorivi; n = pelin oma luku. */
  tieto?: (n: number) => string;
  /** Pelikohtainen kehote (nuoli tulee komponentista). */
  kehote: string;
  /** Kehote, kun päivän peli on kesken tai pelattu. */
  tilaKehote?: Record<PromoTila, string>;
};

const YHDISTA_LAUSE = "Mikä kuuluu yhteen? Yhdistä parit ja kerää mitalit pronssista kultaan.";
/** Mainoksen 300 × 250 lyhyt lause kuva-alueen lajin mukaan. */
export const MAINOSLAUSE: Partial<Record<PromoKuva["laji"], string>> = { kumpi15: "Kaksi vaihtoehtoa, yksi oikea", yhdista: "Yhdistä parit, kerää mitalit" };

export const PROMOTEKSTIT = {
  kumpi: { nimi: "Kumpi?", lause: "Kaksi vaihtoehtoa, yksi oikea. Montako paria saat oikein?", tieto: (n) => `${n} paria`, kehote: "Valitse oikea" },
  kumpi15: { nimi: "Kumpi?", lause: "Kaksi vaihtoehtoa, yksi oikea. Kolme elämää: yltätkö kultaan asti?", tieto: (n) => `${n} paria · ${ELAMIA} elämää`, kehote: "Valitse oikea" },
  yhdista: { nimi: "Yhdistä", lause: YHDISTA_LAUSE, tieto: (n) => `${n} paria · ${ELAMIA} elämää`, kehote: "Yhdistä parit" },
  "yhdista-yleinen": { nimi: "Yhdistä", lause: YHDISTA_LAUSE, tieto: (n) => `${n} aihetta · ${ELAMIA} elämää`, kehote: "Valitse aihe" },
  /* Seuravalinta avaa seurojen listan, ei yhtä kierrosta. */
  "oma-seura": { nimi: "Kumpi?", lause: "Valitse Liiga-seurasi ja vertaa sen pelaajia. Montako paria saat oikein?", tieto: (n) => `${n} seuraa`, kehote: "Valitse seura" },
  jarjesta: { nimi: "Järjestä", lause: "Siirrä kortit oikeille paikoille ja katso, montako osui kohdalleen.", tieto: (n) => `${n} korttia`, kehote: "Laita järjestykseen" },
  "kaksi-totta": { nimi: "Kaksi totta, yksi tarua", lause: "Kolme väitettä, joista yksi on keksitty. Huomaatko, mikä?", tieto: (n) => `${n} kierrosta`, kehote: "Etsi taru" },
  tupla: { nimi: "Tupla tai kuitti", lause: "Tuplaatko vielä kerran vai otatko kuitin ja pidät pisteesi?", tieto: (n) => `${n} kysymystä`, kehote: "Aloita tuplaus" },
  "mika-maa": { nimi: "Mikä maa?", lause: "Kuusi vihjettä, yksi maa. Mitä vähemmällä arvaat, sitä parempi tulos.", tieto: (n) => `${n} yritystä · uusi maa joka päivä`, kehote: "Arvaa maa" },
  /* Nimi = megavisan tai visapaketin oma nimi. */
  megavisa: { nimi: "Megavisa", lause: "Pitkä visa yhdestä aiheesta. Kuinka pitkälle tietosi riittävät?", tieto: (n) => `${n} kysymystä`, kehote: "Aloita megavisa" },
  visapaketti: { nimi: "Visapaketti", lause: "Valmis tietovisa juhlapöytään: kysymykset ja vastaukset tulostettavina.", tieto: () => "Tulostettava", kehote: "Avaa visapaketti" },
  /* Henkilöitä on kahdeksan, jotka vaihtuvat päivittäin vuorotellen: ei siis "uusi henkilö joka päivä". */
  "kuka-olen": { nimi: "Kuka olen?", lause: "Vihje kerrallaan lähemmäs. Kuinka monella vihjeellä tunnistat henkilön?", tieto: () => "Henkilö vaihtuu joka päivä", kehote: "Arvaa henkilö" },
  kuvavisat: { nimi: "Kuvavisat", lause: "Tunnista lippu, vaakuna tai lintu pelkästä kuvasta.", tieto: (n) => `${n} kuvaa`, kehote: "Tunnista kuvat" },
  "kuvavisa-linnut": { nimi: "Kuvavisa", lause: "Tunnista Suomen lintu pelkästä kuvasta.", tieto: (n) => `${n} kuvaa`, kehote: "Tunnista linnut" },
  "kuvavisa-elaimet": { nimi: "Kuvavisa", lause: "Tunnista Suomen eläin pelkästä kuvasta.", tieto: (n) => `${n} kuvaa`, kehote: "Tunnista eläimet" },
  "kuvavisa-kasvit": { nimi: "Kuvavisa", lause: "Tunnista kasvi tai puu pelkästä kuvasta.", tieto: (n) => `${n} kuvaa`, kehote: "Tunnista kasvit" },
  "kuvavisa-maalaukset": { nimi: "Kuvavisa", lause: "Tunnista maalaus pelkästä kuvasta.", tieto: (n) => `${n} kuvaa`, kehote: "Tunnista maalaukset" },
  "kuvavisa-rakennukset": { nimi: "Kuvavisa", lause: "Tunnista rakennus pelkästä kuvasta.", tieto: (n) => `${n} kuvaa`, kehote: "Tunnista rakennukset" },
  "kuvavisa-liput": { nimi: "Kuvavisa", lause: "Tunnista maa pelkästä lipusta.", tieto: (n) => `${n} kuvaa`, kehote: "Tunnista liput" },
  "kuvavisa-vaakunat": { nimi: "Kuvavisa", lause: "Tunnista kunta tai maakunta pelkästä vaakunasta.", tieto: (n) => `${n} kuvaa`, kehote: "Tunnista vaakunat" },
  "aanivisa-linnut": { nimi: "Äänivisa", lause: "Tunnista Suomen lintu pelkästä laulusta.", tieto: (n) => `${n} lintua`, kehote: "Tunnista linnut" },
  /* Teemavisoissa kysytään henkilöiden urasta, ei nimeä, joten mallin "Muistatko myös nimen?" ei pidä paikkaansa. */
  leijonalegendat: { nimi: "Leijonalegendat", lause: "Kasvot ovat tutut kaukalosta. Mitä muistat heidän urastaan?", tieto: (n) => `${n} kysymystä`, kehote: "Aloita visa" },
  "suomipopin-tahdet": { nimi: "Suomipopin tähdet", lause: "Kasvot ovat tutut lavoilta. Mitä muistat heidän urastaan?", tieto: (n) => `${n} kysymystä`, kehote: "Aloita visa" },
  "television-tutut-kasvot": { nimi: "Television tutut kasvot", lause: "Kasvot ovat tutut ruudusta. Mitä muistat heidän urastaan?", tieto: (n) => `${n} kysymystä`, kehote: "Aloita visa" },
  "kuka-kuvassa": { nimi: "Kuka kuvassa? -sprintti", lause: "Tunnista niin monta tähteä kuin ehdit, kun kello käy.", tieto: (n) => `${n} tähteä`, kehote: "Aloita sprintti" },
  "rakenna-rivi": { nimi: "Rakenna rivi", lause: "Sijoita tapahtumat aikajanalle oikeaan kohtaan. Rivi kasvaa joka osumalla.", kehote: "Rakenna rivi" },
  /* Reittipelit: nimi = tunniste, arvolupaus pelikohtainen (REITTILAUSEET). */
  ketju: { nimi: "Karttapeli", lause: "", kehote: "Rakenna reitti" },
  aikamatka: { nimi: "Aikamatka", lause: "Pelaa vuosi, jona täytit 18, 30 tai 50.", tieto: () => "Valitse oma vuotesi", kehote: "Valitse vuosi" },
  saaniekka: { nimi: SN_NIMI, lause: "Aito säädata Ilmatieteen laitokselta. Päättele, missä päin Suomea mitattiin.", tieto: () => "Uusi kierros aamuin illoin", kehote: "Arvaa paikka" },
  kelikamera: { nimi: "Kelikamera", lause: `Yksi Suomen yli ${KK_KAMEROITA} kelikamerasta. Tunnistatko, missä ollaan?`, kehote: "Tunnista paikka" },
  sanaetsiva: { nimi: SANAETSIVA.nimi, lause: SANAETSIVA.lause, kehote: SANAETSIVA.kehote.uusi },
  kerrostalokyttaaja: { nimi: "Kerrostalokyttääjä", lause: "Rakenna talo jokaisen pihan viereen niin, etteivät naapurit näe toisiaan.", tieto: () => "Älypeli · uusi pulma joka päivä", kehote: "Ala rakentaa" },
  /* Tekstit pelin asetustiedostossa. Ei tietoriviä (Heikki 30.12.2026). */
  kahvisudoku: { nimi: KAHVISUDOKU.nimi, lause: KAHVISUDOKU.lause, kehote: KAHVISUDOKU.kehote.pelaamatta, tilaKehote: { kesken: KAHVISUDOKU.kehote.kesken, tehty: KAHVISUDOKU.kehote.tehty } },
} satisfies Record<string, PromoTeksti>;

export type PromoTekstiAvain = keyof typeof PROMOTEKSTIT;

export function promoTeksti(avain: PromoTekstiAvain, n = 0): { nimi: string; lause: string; tieto?: string; kehote: string; tilaKehote?: Record<PromoTila, string> } {
  const { tieto, ...t }: PromoTeksti = PROMOTEKSTIT[avain];
  return { ...t, tieto: tieto?.(n) };
}

/** Reittipelien arvolupaukset (Heikki 27.12.2026). Junankuljettajassa väliasemat annetaan, joten kysytään järjestystä. */
export const REITTILAUSEET = {
  rajanaapurit: "Kulje maasta toiseen rajanaapurien kautta. Löydätkö reitin lähdöstä maaliin?",
  kuntaliitos: "Kulje kunnasta toiseen naapurikuntien kautta. Löydätkö reitin lähdöstä maaliin?",
  vaalipiiriketju: "Kulje vaalipiiristä toiseen naapurien kautta. Löydätkö reitin lähdöstä maaliin?",
  junankuljettaja: "Aja asemalta toiselle rataa pitkin. Muistatko, missä järjestyksessä paikkakunnat tulevat vastaan?",
};

/** Järjestä-pakan otsikko kuva-alueella. Muut pakat: pakan oma suunta ("Korkein ylimmäksi" → "Korkein ensin"). */
const JARJESTA_OTSIKOT: Record<string, string> = {
  presidentit: "Virkaanastumisen mukaan",
  "jalkapallo-maaottelut": "Eniten maaotteluita ensin",
  "jalkapallo-maaottelumaalit": "Eniten maaleja ensin",
  "uusi-vuosi-alkaa": "Missä vuosi vaihtuu ensin?",
};
export const jarjestaOtsikko = (pakka: { slug: string; suunta: string }) => JARJESTA_OTSIKOT[pakka.slug] ?? pakka.suunta.replace(/ ylimmäksi$/, " ensin");

/** Seuravalinnan kysymys: kaksi seurapaitaa rinnakkain. */
export const SEURAKYSYMYS = "Kumpi on sinun seurasi?";
