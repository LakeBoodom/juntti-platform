// VIHJEPELI: EUROVIISUT ("Mikä maa? Euroviisut", Heikki 5.12.2026) — päivän maa Euroviisuihin osallistuneista maista.
// Arvottavat = maat, joilla on kolme Euroviisu-vihjettä (euroviisut-vihjeet.json, lähteet tiedostossa).
// Täydennyslistassa myös maat, jotka ovat osallistuneet mutta eivät ole arvonnassa (Suomi, Venäjä, Valko-Venäjä,
// Slovakia, Andorra, Marokko): pelaaja voi arvata niitä, mutta ne eivät ole koskaan päivän maa.
// Etäisyys ja suunta pääkaupunkien välillä kuten Mikä maa? -pelissä.

import vihjeAineisto from "../euroviisut-vihjeet.json";
import { etaisyysPalaute } from "../palaute/etaisyys";
import type { VihjepeliAihe } from "../tyypit";
import { MAAT, type MaaKohde } from "./maa";

type VihjeRivi = { k: string; vihjeet: Array<{ taso: number; teksti: string; lahde: string }> };

/** Kolme vihjettä maittain (taso 1 vaikein). */
export const EV_VIHJEET: Record<string, [string, string, string]> = Object.fromEntries(
  (vihjeAineisto as { maat: VihjeRivi[] }).maat
    .map((m) => [m.k, [1, 2, 3].map((t) => m.vihjeet.find((v) => v.taso === t)?.teksti ?? "")] as const)
    .filter(([, v]) => v.every(Boolean)),
) as Record<string, [string, string, string]>;

/** Osallistuneet, joita ei arvota (täydennyslistaan). */
const MUUT_OSALLISTUJAT = ["FIN", "RUS", "BLR", "SVK", "AND", "MAR"];

export const EV_KOHTEET: MaaKohde[] = MAAT.filter((m) => EV_VIHJEET[m.id] || MUUT_OSALLISTUJAT.includes(m.id));

/** Päivän maan historia alkaa tästä (esikatselu ja julkaisu; ei tarvitse vaihtaa julkaisussa). */
export const EV_JULKAISU = "2026-12-05";

export const EV_AIHE: VihjepeliAihe<MaaKohde> = {
  avain: "euroviisut",
  kohteet: EV_KOHTEET,
  julkaisu: EV_JULKAISU,
  /* 44 maata: sama maa aikaisintaan kuukauden päästä. */
  toistovali: 30,
  arvottava: (k) => !!EV_VIHJEET[k.id],
  palaute: (arvaus, oikea) => etaisyysPalaute(arvaus, oikea, !!arvaus.nr?.includes(oikea.id)),
};
