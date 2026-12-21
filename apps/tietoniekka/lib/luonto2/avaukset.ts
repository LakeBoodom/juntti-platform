// LUONTO 2.0 — KORTTIEN AVAUSKYSYMYKSET (Heikki 21.12.2026: "Ensimmäinen kysymys ansaitsee pelaajan huomion").
// Toimituksen valinta jokaiselle kortissa suoraan pelattavalle visalle: kiinnostava, yllättävä ja silti helposti
// lähestyttävä kysymys. Viittaus kuten vuodenkierrossa (kausi.ts): järjestysnumero + tekstin alku. Jos visa muuttuu eikä
// teksti enää täsmää, kortti avautuu visan ensimmäisellä kysymyksellä (data.ts → avausKortti). Kausikorttien avaukset
// ovat kausi.ts:ssä. Erillisen visan (/visa/<slug>) järjestys ei muutu.
import type { Ehdokas } from "./kausi";

type Avaus = Omit<Ehdokas, "slug">;

export const AVAUKSET: Record<string, Avaus> = {
  "clas-thunberg-pikaluistelun-legenda": { nro: 2, alku: "Clas Thunbergia verrattiin aikansa" }, // Jääkenttien Nurmi
  "itameri-visa": { nro: 2, alku: "Mitä kesän leväkukinnoista tuttu sinilevä" }, // sinilevä on bakteeri
  "jokien-salainen-elama-visa": { nro: 2, alku: "Mikä eläin merkitsee reviirinsä kalansuomuja" }, // saukon reviirimerkit
  "jonssi-tentissa-joensuu-visa": { nro: 1, alku: "Mikä Suomen kaikkien aikojen sääennätys on" }, // Suomen sääennätys
  "karhu-suomen-metsien-kuningas": { nro: 3, alku: "Mikä näistä nimistä tarkoittaa" }, // karhun nimien joukossa halli
  "kuikka-visa": { nro: 2, alku: "Mikä tekee kuikasta maalla lähes avuttoman," }, // taitava sukeltaja, avuton maalla
  "maailman-suurimmat-jarvet": { nro: 6, alku: "Mikä näistä maista on pinta-alaltaan" }, // Suomi pienempi kuin Kaspianmeri
  "merikotka-visa": { nro: 4, alku: "Kuinka leveä suurimpien merikotkien siipien" }, // 2,4 metrin siivet
  "naali-tunturien-salaperainen-kettu": { nro: 1, alku: "Naali on talvella lumivalkoinen. Millainen" }, // kesäturkki
  "revontulet-tiedatko-mista-ne-tulevat": { nro: 3, alku: "Miten tuliketut synnyttävät revontulet" }, // tulikettu
  "saa-ja-ilmakeha-taivaan-pikkuprintti": { nro: 8, alku: "Minkä muotoinen muutaman millimetrin" }, // sadepisara on sämpylä
  "saimaan-norppa": { nro: 4, alku: "Mikä saimaannorpan piirre on yksilöllinen" }, // turkki kuin sormenjälki
  "suomen-elaimet-visa": { nro: 10, alku: "Mikä on koiraeläimistä ainoa, joka nukkuu" }, // supikoiran talviuni
  "suomen-hyonteiset-pienen-vaen-suuret-temput": { nro: 8, alku: "Mitä Suomeen harvoin vaeltava" }, // vinkuva perhonen
  "suomen-kalat-visa": { nro: 9, alku: "Miltä vastapyydetty kuore" }, // kuore tuoksuu kurkulta
  "suomen-kansallispuistot-visa": { nro: 4, alku: "Minkä kansallispuiston vaaroilta avautuu" }, // Kolin maisema
  "suomen-kasvit-myrkkyja-taikaa-ja-pelastavia-jauhoja": { nro: 6, alku: "Minkä puun nilasta valmistettiin pettua," }, // pettu
  "suomen-linnut-visa": { nro: 7, alku: "Mikä Suomessa pesivä lintu tekee eläinkunnan" }, // lapintiiran muutto
  "suomen-marjat-visa": { nro: 8, alku: "Mikä mustikkaa muistuttava rämeiden marja on" }, // päihdyttävä juolukka
  "suomen-matelijat-ja-sammakot-selviytyjien-salaisuudet": { nro: 7, alku: "Miten pohjamudassa talvehtiva ruskosammakko" }, // ihohengitys
  "suomen-metsat-visa": { nro: 1, alku: "Mikä maa on pinta-alaansa suhteutettuna" }, // Euroopan metsäisin maa
  "suomen-pollot-yon-aanettomat-mestarit": { nro: 4, alku: "Kuinka monta astetta pöllö pystyy" }, // pää kääntyy 270°
  "suomen-sienet-visa": { nro: 2, alku: "Mikä keväinen sieni on raakana myrkyllinen," }, // korvasieni pois listalta
  "suomen-suot-visa": { nro: 1, alku: "Lakka, hilla ja muurain – mitä yhteistä" }, // saman marjan nimet
  "suomen-suurpedot-visa-tunnetko-huippupedot": { nro: 2, alku: "Ilves on kissaeläin. Mikä selittää, ettei" }, // ilveksen kynnet
  "talvisota-visa": { nro: 3, alku: "Millä nimellä talvisodassa panssarivaunuja" }, // Molotovin cocktail
  "tiedatko-metsosta-kaiken": { nro: 3, alku: "Keväisin jotkin ”hullut metsot” hyökkäilevät" }, // hullut metsot
  "tunturin-salainen-elama-lappi-visa": { nro: 4, alku: "Sopulien vaelluksiin liittyy myytti" }, // sopulimyytti
};

/** Megavisan avaus vaihtuu päivittäin tästä joukosta: kysymyksiä, joihin tarttuu kuka tahansa ja joiden vastaus yllättää. */
export const MEGA_AVAUKSET: Ehdokas[] = [
  { slug: "suomen-kalat-visa", nro: 9, alku: "Miltä vastapyydetty kuore" },
  { slug: "suomen-pollot-yon-aanettomat-mestarit", nro: 4, alku: "Kuinka monta astetta pöllö pystyy" },
  { slug: "suomen-linnut-visa", nro: 7, alku: "Mikä Suomessa pesivä lintu tekee eläinkunnan" },
  { slug: "itameri-visa", nro: 2, alku: "Mitä kesän leväkukinnoista tuttu sinilevä" },
  { slug: "karhu-suomen-metsien-kuningas", nro: 3, alku: "Mikä näistä nimistä tarkoittaa" },
  { slug: "suomen-suot-visa", nro: 1, alku: "Lakka, hilla ja muurain – mitä yhteistä" },
  { slug: "tunturin-salainen-elama-lappi-visa", nro: 4, alku: "Sopulien vaelluksiin liittyy myytti" },
  { slug: "saimaan-norppa", nro: 4, alku: "Mikä saimaannorpan piirre on yksilöllinen" },
  { slug: "suomen-matelijat-ja-sammakot-selviytyjien-salaisuudet", nro: 7, alku: "Miten pohjamudassa talvehtiva ruskosammakko" },
  { slug: "tiedatko-metsosta-kaiken", nro: 3, alku: "Keväisin jotkin ”hullut metsot” hyökkäilevät" },
];
