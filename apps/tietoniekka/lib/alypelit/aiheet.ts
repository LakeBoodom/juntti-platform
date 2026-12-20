// ÄLYPELIT — Rakenna rivi- ja Etsi virhe -pelien aiheet (yksi tietolähde: nykyiset Järjestä-pakat ja henkilöpakat).
// Toimituksellinen valinta 03-Pakat.csv:n ja aineistotarkistuksen 18.12.2026 mukaan: mukana vain aiheet, joista
// tavallinen pelaaja tunnistaa kiinnekohtia ja joissa on vähintään kuusi eri arvoa (rivi) / riittävästi eri vuosia
// (virhe). Vanhat Järjestä-pakat ja niiden osoitteet säilyvät ennallaan; tämä on vain sovitin. Tavallinen moduuli.
import type { Kausi } from "../kausi";

export type RiviLahde = { pakka: string } | { henkilot: string };

export type RiviAihe = {
  avain: string;
  nimi: string;
  lahde: RiviLahde;
  /** Mitta, jolla järjestetään (näkyy pelissä ja tuloksessa). */
  mitta: string;
  /** vuosi = arvo näytetään vuotena (päivämäärästä vuosi); luku = luku sellaisenaan (asukasluku). */
  tyyppi: "vuosi" | "luku";
  /** Sana kohteelle: nimi (henkilöt), tapahtuma, kappale, elokuva, kaupunki. */
  kohde: "nimi" | "tapahtuma" | "kappale" | "elokuva" | "kaupunki" | "sarja";
  /** Rakenna rivi: kysymys uudesta kohteesta ({n} = nimi). */
  riviKysymys: string;
  /** Rakenna rivi: hubin nosto (yksi kiinnostava kysymys). */
  riviNosto: string;
  /** Etsi virhe: otsikko, ohje ja nosto. Puuttuu → aihe ei ole Etsi virhe -pelissä. */
  virhe?: { kysymys: string; ohje: string; nosto: string };
  /** Teemakuvan avain (kuvat.ts) tai "kasvot" = henkilöiden omat muotokuvat. */
  kuva: string;
  /** Kausiaihe (joulu): vain kauden aikana. */
  kausi?: Kausi;
  /** Kokoelma, josta aihe on peräisin (paluu ja lähdekokoelma). */
  kokoelma?: { slug: string; nimi: string };
};

const VAALIT = { slug: "vaalit", nimi: "Vaalit ja politiikka" };
const EV = { slug: "euroviisut", nimi: "Euroviisut" };
const NOST = { slug: "nostalgia", nimi: "Nostalgia" };
const HENK = { slug: "henkilot", nimi: "Tähdet ja legendat" };

/** Joulun aiheet vain joulun alla (proto 1.4: joulukuu 1.–26.). Uusi vuosi 27.12. alkaen ei kuulu järjestyspeleihin. */
const JOULU: Kausi = { alku: "2026-12-01", loppu: "2026-12-26" };

const SYNTYI = "Milloin {n} syntyi?";
const VANHIN = "Vanhin ensin, nuorin viimeisenä.";

export const RIVI_AIHEET: RiviAihe[] = [
  {
    avain: "presidentit", nimi: "Presidentit", lahde: { pakka: "presidentit" }, mitta: "Virkaanastuminen", tyyppi: "vuosi", kohde: "nimi",
    riviKysymys: "Milloin {n} aloitti presidenttinä?", riviNosto: "Muistatko, missä järjestyksessä presidentit johtivat Suomea? Rakenna rivi.",
    virhe: { kysymys: "Kuka presidenteistä on väärässä kohdassa?", ohje: "Ensimmäisenä on se, joka aloitti presidenttinä varhaisimmin.", nosto: "Muistatko, missä järjestyksessä he johtivat Suomea? Yksi nimi on väärässä kohdassa." },
    kuva: "kasvot", kokoelma: VAALIT,
  },
  {
    avain: "muistojen-suomi", nimi: "Muistojen Suomi", lahde: { pakka: "nostalgia-80-ja-90-luvun-suomi" }, mitta: "Tapahtumavuosi", tyyppi: "vuosi", kohde: "tapahtuma",
    riviKysymys: "Mihin kohtaan Suomen historiaa tämä muisto kuuluu?", riviNosto: "Muistatko, mitä tapahtui ensin? Palaa 80- ja 90-luvun Suomeen.",
    virhe: { kysymys: "Mikä tapahtuma on väärässä kohdassa?", ohje: "Tapahtumat etenevät vanhimmasta uusimpaan.", nosto: "Viisi muistoa 80- ja 90-luvulta. Yksi niistä on väärässä kohdassa." },
    kuva: "nostalgia", kokoelma: NOST,
  },
  {
    avain: "suomen-euroviisut", nimi: "Suomen euroviisut", lahde: { pakka: "euroviisut-suomen-edustajat" }, mitta: "Suomen edustusvuosi", tyyppi: "vuosi", kohde: "kappale",
    riviKysymys: "Minä vuonna Suomi lähetti tämän esityksen Euroviisuihin?", riviNosto: "Muistatko, missä järjestyksessä Suomi lähetti edustajansa viisulavalle?",
    virhe: { kysymys: "Kenen viisuvuosi on väärässä kohdassa?", ohje: "Ensimmäisenä on Suomen varhaisin edustaja tällä listalla.", nosto: "Suomen viisuedustajat aikajärjestyksessä. Yksi on eksynyt väärään kohtaan." },
    kuva: "euro", kokoelma: EV,
  },
  {
    avain: "paaministerit", nimi: "Pääministerit", lahde: { pakka: "paaministerit" }, mitta: "Ensimmäisen pääministerikauden alku", tyyppi: "vuosi", kohde: "nimi",
    riviKysymys: "Milloin {n} aloitti ensimmäisen kerran pääministerinä?", riviNosto: "Muistatko, missä järjestyksessä pääministerit johtivat hallitusta?",
    virhe: { kysymys: "Kuka pääministereistä on väärässä kohdassa?", ohje: "Ensimmäiseksi kuuluu se, jonka ensimmäinen pääministerikausi alkoi varhaisimmin.", nosto: "Muistatko, missä järjestyksessä he johtivat Suomen hallitusta? Yksi nimi on väärässä kohdassa." },
    kuva: "kasvot", kokoelma: VAALIT,
  },
  {
    avain: "urheilijat", nimi: "Urheilijat", lahde: { henkilot: "suomalaiset:urheilijat" }, mitta: "Syntymävuosi", tyyppi: "vuosi", kohde: "nimi",
    riviKysymys: SYNTYI, riviNosto: "Kuka urheilun tähdistä syntyi ensimmäisenä? Ikäerot voivat yllättää.",
    virhe: { kysymys: "Kuka urheilijoista on väärässä kohdassa?", ohje: VANHIN, nosto: "Viisi urheilijaa ikäjärjestyksessä. Kuka ei kuulu kohtaansa?" },
    kuva: "kasvot", kokoelma: HENK,
  },
  {
    avain: "muusikot", nimi: "Muusikot", lahde: { henkilot: "suomalaiset:muusikot" }, mitta: "Syntymävuosi", tyyppi: "vuosi", kohde: "nimi",
    riviKysymys: SYNTYI, riviNosto: "Kenen levyt soivat jo silloin, kun toinen vasta syntyi?",
    virhe: { kysymys: "Kuka muusikoista on väärässä kohdassa?", ohje: VANHIN, nosto: "Viisi muusikkoa ikäjärjestyksessä. Kuka on väärässä kohdassa?" },
    kuva: "kasvot", kokoelma: HENK,
  },
  {
    avain: "nayttelijat", nimi: "Näyttelijät", lahde: { henkilot: "suomalaiset:nayttelijat" }, mitta: "Syntymävuosi", tyyppi: "vuosi", kohde: "nimi",
    riviKysymys: SYNTYI, riviNosto: "Kuka näyttelijöistä on syntynyt ensimmäisenä? Ikäerot voivat yllättää.",
    virhe: { kysymys: "Kuka näyttelijöistä on väärässä kohdassa?", ohje: VANHIN, nosto: "Viisi näyttelijää ikäjärjestyksessä. Löydätkö sen, joka on väärässä kohdassa?" },
    kuva: "kasvot", kokoelma: HENK,
  },
  {
    avain: "viisuvoittajat", nimi: "Viisuvoittajat", lahde: { pakka: "euroviisut-voittajat" }, mitta: "Voittovuosi", tyyppi: "vuosi", kohde: "kappale",
    riviKysymys: "Milloin tämä esitys voitti Euroviisut?", riviNosto: "Milloin oli kunkin voittajan vuoro? Rakenna euroviisuvoittajista rivi.",
    virhe: { kysymys: "Kuka voittajista on väärässä kohdassa?", ohje: "Varhaisin viisuvoitto ensin.", nosto: "Viisi euroviisuvoittajaa aikajärjestyksessä. Yksi on väärässä kohdassa." },
    kuva: "euro", kokoelma: EV,
  },
  {
    avain: "tunnetut-suomalaiset", nimi: "Tunnetut suomalaiset", lahde: { henkilot: "suomalaiset" }, mitta: "Syntymävuosi", tyyppi: "vuosi", kohde: "nimi",
    riviKysymys: SYNTYI, riviNosto: "Kuka näistä suomalaisista syntyi ensin? Eri sukupolvet samalla rivillä.",
    kuva: "kasvot", kokoelma: HENK,
  },
  {
    avain: "tv-sarjat", nimi: "Kotimaiset tv-sarjat", lahde: { pakka: "nostalgia-tv-sarjat" }, mitta: "Alkamisvuosi", tyyppi: "vuosi", kohde: "sarja",
    riviKysymys: "Minä vuonna tämä ohjelma alkoi televisiossa?", riviNosto: "Muistatko, milloin suosikkisarjasi alkoivat? Rakenna televisiohistorian rivi.",
    virhe: { kysymys: "Mikä ohjelma on väärässä kohdassa?", ohje: "Ohjelmat alkamisvuoden mukaan, varhaisin ensin.", nosto: "Viisi kotimaista tv-ohjelmaa aikajärjestyksessä. Yksi ei ole oikeassa kohdassa." },
    kuva: "nostalgia", kokoelma: NOST,
  },
  {
    avain: "kaupungit", nimi: "Kaupungit ja kunnat", lahde: { pakka: "kaupungit-asukasluku" }, mitta: "Asukasluku 31.12.2025", tyyppi: "luku", kohde: "kaupunki",
    riviKysymys: "Kuinka monta asukasta paikkakunnalla oli vuoden 2025 lopussa?", riviNosto: "Kuinka suuria Suomen kaupungit ja kunnat ovat? Rakenna rivi pienimmästä suurimpaan.",
    kuva: "kaupunki",
  },
  // Jouluelokuvat: paketin 03-taulukossa Arkisto (ensi-illat epävarmoja) → ei Älypeleissä.
  {
    avain: "joululaulut", nimi: "Joululaulut", lahde: { pakka: "joululaulut" }, mitta: "Syntyvuosi", tyyppi: "vuosi", kohde: "kappale",
    riviKysymys: "Milloin tämä joululaulu syntyi?", riviNosto: "Mikä joululauluista on vanhin? Rakenna rivi kahden vuosisadan ajalta.",
    kuva: "nostalgia", kausi: JOULU,
  },
];

export const riviAihe = (avain: string) => RIVI_AIHEET.find((a) => a.avain === avain) ?? null;
export const virheAiheet = () => RIVI_AIHEET.filter((a) => a.virhe);
