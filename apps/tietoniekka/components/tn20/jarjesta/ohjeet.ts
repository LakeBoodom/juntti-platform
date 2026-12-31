// JÄRJESTÄ: Näin pelaat -kortit luettelosivulle (jaettu NainPelaat).
import type { OhjeKortti } from "@/components/tn20/ohjeet/NainPelaat";

export const JARJESTA_OHJEET: [OhjeKortti, OhjeKortti, OhjeKortti] = [
  { merkki: "6", otsikko: "Rakenna rivi", teksti: "Rivissä on aluksi kaksi korttia. Sijoita neljä uutta yksi kerrallaan niiden väliin tai reunoille." },
  { merkki: { kuvake: "nuoli" }, otsikko: "Väli kapenee", teksti: "Oikea paikka paljastuu heti jokaisen kortin jälkeen. Mitä pidempi rivi, sitä vaikeampi valinta." },
  { merkki: { kuvake: "vaihto" }, otsikko: "Uusi rivi heti", teksti: "Jokaiseen kierrokseen arvotaan uudet kortit. Jaa rivi kaverille, niin hän saa samat kortit." },
];
