// ETSI VIRHE — aiheet Järjestä-pelien pakoista ja henkilöpakoista (lib/jarjesta/rivit.ts, pakanKohteet). Mukana vain aiheet, joista tavallinen
// pelaaja tunnistaa kiinnekohtia ja joissa on riittävästi eri vuosia. Tavallinen moduuli.
export type VirheAihe = {
  avain: string;
  nimi: string;
  /** Järjestä-pakka, josta kohteet tulevat. */
  pakka: string;
  /** Mitta, jolla järjestetään (näkyy pelissä ja tuloksessa). */
  mitta: string;
  /** Sana kohteelle: nimi (henkilöt), tapahtuma, kappale, sarja. */
  kohde: "nimi" | "tapahtuma" | "kappale" | "sarja";
  /** Otsikko ja ohje. */
  virhe: { kysymys: string; ohje: string };
};

const VANHIN = "Vanhin ensin, nuorin viimeisenä.";

export const VIRHE_AIHEET: VirheAihe[] = [
  {
    avain: "presidentit", nimi: "Presidentit", pakka: "presidentit", mitta: "Virkaanastuminen", kohde: "nimi",
    virhe: { kysymys: "Kuka presidenteistä on väärässä kohdassa?", ohje: "Ensimmäisenä on se, joka aloitti presidenttinä varhaisimmin." },
  },
  {
    avain: "muistojen-suomi", nimi: "Muistojen Suomi", pakka: "nostalgia-80-ja-90-luvun-suomi", mitta: "Tapahtumavuosi", kohde: "tapahtuma",
    virhe: { kysymys: "Mikä tapahtuma on väärässä kohdassa?", ohje: "Tapahtumat etenevät vanhimmasta uusimpaan." },
  },
  {
    avain: "suomen-euroviisut", nimi: "Suomen euroviisut", pakka: "euroviisut-suomen-edustajat", mitta: "Suomen edustusvuosi", kohde: "kappale",
    virhe: { kysymys: "Kenen viisuvuosi on väärässä kohdassa?", ohje: "Ensimmäisenä on Suomen varhaisin edustaja tällä listalla." },
  },
  {
    avain: "paaministerit", nimi: "Pääministerit", pakka: "paaministerit", mitta: "Ensimmäisen pääministerikauden alku", kohde: "nimi",
    virhe: { kysymys: "Kuka pääministereistä on väärässä kohdassa?", ohje: "Ensimmäiseksi kuuluu se, jonka ensimmäinen pääministerikausi alkoi varhaisimmin." },
  },
  {
    avain: "urheilijat", nimi: "Urheilijat", pakka: "urheilijat", mitta: "Syntymävuosi", kohde: "nimi",
    virhe: { kysymys: "Kuka urheilijoista on väärässä kohdassa?", ohje: VANHIN },
  },
  {
    avain: "muusikot", nimi: "Muusikot", pakka: "muusikot", mitta: "Syntymävuosi", kohde: "nimi",
    virhe: { kysymys: "Kuka muusikoista on väärässä kohdassa?", ohje: VANHIN },
  },
  {
    avain: "nayttelijat", nimi: "Näyttelijät", pakka: "nayttelijat", mitta: "Syntymävuosi", kohde: "nimi",
    virhe: { kysymys: "Kuka näyttelijöistä on väärässä kohdassa?", ohje: VANHIN },
  },
  {
    avain: "viisuvoittajat", nimi: "Viisuvoittajat", pakka: "euroviisut-voittajat", mitta: "Voittovuosi", kohde: "kappale",
    virhe: { kysymys: "Kuka voittajista on väärässä kohdassa?", ohje: "Varhaisin viisuvoitto ensin." },
  },
  {
    avain: "tv-sarjat", nimi: "Kotimaiset tv-sarjat", pakka: "nostalgia-tv-sarjat", mitta: "Alkamisvuosi", kohde: "sarja",
    virhe: { kysymys: "Mikä ohjelma on väärässä kohdassa?", ohje: "Ohjelmat alkamisvuoden mukaan, varhaisin ensin." },
  },
];

export const virheAihe = (avain: string) => VIRHE_AIHEET.find((a) => a.avain === avain) ?? null;
