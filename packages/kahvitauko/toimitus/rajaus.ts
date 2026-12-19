// KAHVITAUKO 1.1 — automaattivalinnan rajaus (02-Toimitus.md, Uutisajo 2). Konservatiivinen: epäilyttävä aihe jää
// pois automaatista ja menee tarvittaessa ihmiselle. Aineiston luokka JA avainsanat tarkistetaan erikseen.
import type { Ehdokas } from "./tyypit";

/** Luokat, jotka eivät koskaan kelpaa automaattiseen valintaan. */
export const RAJATUT_LUOKAT = new Set([
  "tragedia", "onnettomuus", "kuolema", "muistokirjoitus", "rikos", "oikeus", "poliisi", "henkilo", "kohu", "juoru",
  "politiikka", "vaalit", "sota", "terrori", "katastrofi", "terveys",
]);

/** Avainsanojen vartalot (sanan alku, pienillä kirjaimilla). Väärä osuma vain jättää aiheen pois automaatista. */
const AVAINSANAT: Array<[string, string]> = [
  // kuolemat ja tragediat
  ["kuol", "kuolema"], ["menehty", "kuolema"], ["surmansa", "kuolema"], ["hautaj", "kuolema"], ["muistotilaisuu", "kuolema"],
  ["muistokirjoit", "kuolema"], ["in memoriam", "kuolema"], ["onnettomuu", "tragedia"], ["tragedi", "tragedia"],
  ["turma", "tragedia"], ["uhri", "tragedia"], ["loukkaant", "tragedia"], ["tulipalo", "tragedia"], ["katastrof", "tragedia"],
  ["itsemurh", "tragedia"], ["sota", "tragedia"], ["iskussa", "tragedia"], ["terrori", "tragedia"], ["ammu", "tragedia"],
  // rikokset
  ["rikos", "rikos"], ["rikoks", "rikos"], ["epäil", "rikos"], ["pidätet", "rikos"], ["pidätyk", "rikos"], ["vangit", "rikos"],
  ["syyte", "rikos"], ["syyttäj", "rikos"], ["tuomittiin", "rikos"], ["tuomio", "rikos"], ["oikeudenkäyn", "rikos"],
  ["poliisi", "rikos"], ["murh", "rikos"], ["tappo", "rikos"], ["pahoinpi", "rikos"], ["varkau", "rikos"], ["petos", "rikos"],
  ["huume", "rikos"], ["doping", "henkilöön kohdistuva väite"],
  // henkilöihin kohdistuvat väitteet
  ["väite", "henkilöön kohdistuva väite"], ["väittää", "henkilöön kohdistuva väite"], ["syyttää", "henkilöön kohdistuva väite"],
  ["kohu", "henkilöön kohdistuva väite"], ["skandaal", "henkilöön kohdistuva väite"], ["ero ", "henkilöön kohdistuva väite"],
  ["erosi", "henkilöön kohdistuva väite"], ["avioero", "henkilöön kohdistuva väite"], ["sairastu", "henkilöön kohdistuva väite"],
  ["sairaala", "henkilöön kohdistuva väite"], ["häirin", "henkilöön kohdistuva väite"],
  // keskeneräinen politiikka
  ["hallitusneuvottel", "keskeneräinen politiikka"], ["lakiesity", "keskeneräinen politiikka"], ["äänesty", "keskeneräinen politiikka"],
  ["vaali", "keskeneräinen politiikka"], ["eduskun", "keskeneräinen politiikka"], ["luottamusäänesty", "keskeneräinen politiikka"],
  ["välikysy", "keskeneräinen politiikka"], ["kansanäänesty", "keskeneräinen politiikka"], ["neuvottelut jatkuvat", "keskeneräinen politiikka"],
  ["lakko", "keskeneräinen politiikka"], ["irtisano", "keskeneräinen politiikka"], ["yt-neuvottel", "keskeneräinen politiikka"],
];

const pienet = (s: string) => ` ${s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, " ")} `;

/** Rajauksen syy tai null, jos ehdokas saa jatkaa automaattiseen käsittelyyn. */
export function rajauksenSyy(e: Pick<Ehdokas, "luokka" | "otsikko" | "kuvaus" | "lahteet">): string | null {
  const luokka = e.luokka.trim().toLowerCase();
  if (RAJATUT_LUOKAT.has(luokka)) return `Rajattu aihe: luokka "${e.luokka}" ei kelpaa automaattivalintaan`;
  const teksti = pienet([e.otsikko, e.kuvaus, ...e.lahteet.map((l) => `${l.vaite} ${l.kohta}`)].join(" "));
  for (const [sana, syy] of AVAINSANAT) {
    // sanan alku: edellä välilyönti (pienet() lisää reunoille välit)
    if (teksti.includes(` ${sana}`)) return `Rajattu aihe (${syy}): tekstissä "${sana.trim()}…"`;
  }
  return null;
}
