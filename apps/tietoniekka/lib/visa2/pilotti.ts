// Pelattavan alaosan asetus (components/tn20/visa2/VisaAla.tsx). Visasivut siirtyivät jaettuun lohkoon 25.12.2026; tätä
// käyttävät Sääniekka ja Kelikamera.
import type { KuvaLaji } from "@/lib/luonto2/tyypit";

export type Nosto = { slug: string; savy: string; nro?: number; kuva?: string; kuvaPos?: string };

export type Visa2 = {
  /** Saman aiheen visat paremmuusjärjestyksessä: ensimmäinen, jota pelaaja ei ole pelannut eikä tulosnäkymä jo ehdota. */
  lahi: string[];
  /** Saman aiheen Kumpi?-teema (lib/kumpi/teemat.ts). */
  kumpi: string;
  /** Kumpi?-kortin kysymys vain näistä aiheista (attribuutit), esim. tv-visoissa sarjat ja elokuvat. */
  kumpiAiheet?: string[];
  /** Joulukausi: Kumpi? ja Kaksi totta joulupelien päivän haasteista (lib/jouluhaasteet.ts). */
  joulu?: boolean;
  /** Aiheen linkkikortti Kumpi?-kortin alla: Tupla tai kuitti, tai lähivisa, jos aiheella ei ole omaa Tuplaa. */
  linkki: { tunnus: string; nimi: string; href: string; kuva: string; cta: string; ikoni?: boolean; /** Kuva kortin levyisenä tekstin yllä myös puhelimessa (kartta). */ leva?: boolean };
  /** Toinen pelimuoto: Järjestä-pakka tai Kaksi totta, yksi tarua. */
  toinen: { jarjesta: string; kysymys: string } | "kaksi-totta" | "kaksi-totta-euroviisut";
  kuvapeli: { laji: KuvaLaji; muoto: "tunnista" | "lahelta" | "sprintti" };
  /** Toisen kokoelman nosto: etusivun Tiesitkö?-kysymys kuvineen (`nro` = kysymyksen järjestysnumero visassa) tai visan 1. kysymys. */
  yllatys: Nosto[];
};
