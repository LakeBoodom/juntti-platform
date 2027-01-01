import { SN_NIMI } from "@/lib/saaniekka/nimet";
import { getSiteStats, yliVisaa } from "@/lib/siteStats";
import { helsinginPaiva } from "@/lib/aika";
import { KK_JULKAISU, KK_SIVU } from "@/lib/kelikamera/kelikamera";
import { ALYPELIT_SIVU, alypelitNakyvissa, passinPelit } from "@/lib/alypelit/pelit";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

/**
 * /llms.txt — emerging standard (https://llmstxt.org) jota AI-crawlerit
 * lukevat ymmärtääkseen sivuston rakenteen ja keskeisen sisällön ytimekkäästi.
 * Päivitetty 2.0-rakenteeseen julkaisussa 31.8.2026: kokoelmat korvasivat
 * kategoriat, sankarisivut poistuivat, visasivut ovat /visa/<slug>.
 */
/* SEO-erä A8 (2.10.2026): luvut kannasta (lib/siteStats.ts), tunti välimuistissa. Lisätty
   pelimuodot, Tiede ja Juhlat; poistettu väite "pääosin 10-kysymyksisiä" (henkilövisoissa 5).
   13.11.2026: henkilövisoja laajennetaan 5 → 10 kysymykseen, joten tyyppikohtainen luku pois: "5–10 kysymystä".
   Kannan teksteissä olevat määrät tarkistaa scripts/kysymysmaara-tarkistus.ts. */
export const revalidate = 3600;

const COLLECTIONS: Array<[string, string, string]> = [
  ["urheilu", "Urheilu", "Urheiluvisat lajien poikki"],
  ["jaakiekko", "Jääkiekko", "Liiga, Leijonat ja NHL"],
  ["jalkapallo", "Jalkapallo", "Valioliiga, Euroopan suurseurat ja Mestarien liiga"],
  ["elokuvat", "Elokuvat", "Kotimaiset ja kansainväliset elokuvat"],
  ["tv", "TV ja suoratoisto", "TV-sarjat kotimaasta ja maailmalta"],
  ["musiikki", "Musiikki", "Suomipop, iskelmä ja kansainväliset artistit"],
  ["historia", "Historia", "Suomen ja maailman historia"],
  ["luonto", "Luonto", "Eläimet, kasvit ja luonnonilmiöt"],
  ["matkakohteet", "Maantieto", "Maat, kaupungit ja nähtävyydet"],
  ["kulttuuri", "Kulttuuri", "Taide, kirjallisuus ja design"],
  ["kaupungit", "Suomen kaupungit", "Kaupunkivisat ympäri Suomen"],
  ["tunnetut-henkilot", "Tähdet ja legendat", "Visa jokaisesta henkilöstä: urheilijat, muusikot, näyttelijät, poliitikot"],
  ["tiede", "Tiede ja teknologia", "Keho, avaruus, keksinnöt ja tiedemyytit"],
  ["juhlat", "Juhlat", "Vuoden juhlat ja perinteet: joulu, vappu, juhannus, halloween"],
  ["kuvavisat", "Kuvavisat", "Tunnista kuvasta: liput, vaakunat, linnut, kasvit, eläimet, maalaukset, rakennukset"],
];

const PELIMUODOT: Array<[string, string, string]> = [
  ["/peli/tupla-tai-kuitti", "Tupla tai kuitti", "Kymmenen yhä vaikeampaa kysymystä; jokainen oikea vastaus tuplaa potin"],
  ["/peli/karttapelit", "Karttapelit", "Kaikki karttapelit: tunnista päivän maa, arvaa kelikameran sijainti tai rakenna reitti Suomessa ja maailmalla"],
  ["/peli/kuntaliitos", "Kuntaliitos", "Järjestä kahdeksan kuntaa reitiksi naapurikuntien kautta; uusi reitti joka päivä"],
  ["/saaniekka", SN_NIMI, "Missä Suomessa oli kylmintä, tuulisinta tai sateisinta? Kuusi karttatehtävää Ilmatieteen laitoksen havainnoista, uusi kierros joka aamu ja ilta"],
  ["/saaniekka/eilen", "Eilen Suomessa", "Päättyneen päivän sään ääripäät Ilmatieteen laitoksen havainnoista: kylmin, lämpimin, eniten lunta ja sadetta sekä kovin puuska asemineen ja kuntineen"],
  ["/peli/junankuljettaja", "Junankuljettaja", "Järjestä kuusi väliasemaa radan kulkujärjestykseen lähdöstä määränpäähän; uusi päivän vuoro joka päivä kolmella vaikeustasolla"],
  ["/peli/rajanaapurit", "Rajanaapurit", "Sama reittipeli valtioilla ja maarajoilla; uusi viikon reitti joka maanantai"],
  ["/peli/rajanaapurit/osavaltiot", "Osavaltionaapurit", "Rajanaapurit Yhdysvaltain 48 manner-osavaltiolla; uusi viikon reitti joka maanantai"],
  ["/peli/mika-maa", "Mikä maa?", "Päivän maa vihjeistä: kuusi yritystä, jokainen väärä vastaus avaa uuden vihjeen ja kertoo etäisyyden ja suunnan oikeaan maahan; sama maa kaikille"],
  ["/peli/kelikamera", "Kelikamera", "Kelikamerapeli: tiekameran kuva jostain päin Suomea, uusi tiistaisin ja torstaisin: arvaa kunta kolmella yrityksellä 1 000 pisteestä; viisi vihjettä avataan pisteitä vastaan, väärä arvaus kertoo etäisyyden ja suunnan kameraan; sama kuva kaikille"],
  ["/peli/kartanlukija", "Kartanlukija", "Karttapeli Suomesta: tienviitta kertoo ajomatkat, pelaaja etsii paikan kartalta; kolme uutta paikkaa joka päivä, enintään 3 000 pistettä; sama kierros kaikille"],
  ["/peli/tietopelit", "Tietopelit", "Kaikki tietopelit yhdessä: Kumpi?, Yhdistä, Järjestä, Tupla tai kuitti, Kaksi totta, yksi tarua ja päivän tietopulmat (Löydä yhteys, Etsi virhe, Kuka kuuluu joukkoon?)"],
  ["/peli/kuva-ja-aanivisat", "Kuva- ja äänivisat", "Tunnista kuvasta tai äänestä: viikon kuvavisa, kuvavisat lipuista kasveihin ja linnunlaulujen äänivisa"],
  ["/peli/porukalle", "Porukalle", "Yhdessä pelattavat visat: valmiit visapaketit vastauksineen ja pitkät megavisat"],
  ["/peli/alypelit", "Älypelit", "Päivän pulmat: {pelit}; uudet tehtävät joka päivä ja vapaata pelattavaa"],
  ["/peli/jarjesta", "Järjestä", "Rakenna rivi kortti kerrallaan: presidentit, pääministerit, puolueet, euroviisut, elokuvat, tv-sarjat, keksinnöt, yhtiöt, urheiluhetket ja tunnettujen suomalaisten ikäjärjestys"],
  ["/yhdista", "Yhdistä", "Yhdistä kohde ja siihen kuuluva fakta: 15 paria kolmessa erässä, kolme elämää ja mitalit; Yleisvisa ja oma aihe jokaiselle kokoelmalle"],
  ["/kuvavisa/viikko", "Viikkovisa", "Viikoittain vaihtuva kuvavisa, sama kaikille koko viikon"],
  ["/megavisat", "Megavisat", "Pitkät visat yhteen istuntoon"],
];

export async function GET() {
  const stats = await getSiteStats();
  const yli = yliVisaa(stats);
  const lines: string[] = [];

  lines.push("# Tietoniekka.fi");
  lines.push("");
  lines.push(
    `> Suomalainen tietovisasivusto. ${yli} ja yli ${Math.floor(stats.questions / 1000) * 1000} kysymystä selityksineen: Päivän visa, ${stats.collections} kokoelmaa, pelimuodot, megavisat ja kuvavisat. Aina ilmainen, ei rekisteröitymistä, ei mainoksia.`,
  );
  lines.push("");
  lines.push("## Pääsivut");
  lines.push("");
  lines.push(`- [Etusivu](${SITE_URL}/): Päivän visa, Päivän sankari ja kokoelmien nostot.`);
  lines.push(`- [Kokoelmat](${SITE_URL}/kokoelmat): Kaikki kokoelmat yhdellä sivulla.`);
  lines.push(`- [Kuvien lähteet](${SITE_URL}/kuvien-lahteet): Vapaasti lisensoitujen kuvien tekijät ja lisenssit.`);
  lines.push(`- [Tietosuoja](${SITE_URL}/tietosuoja): Tietosuojaseloste. Tietoniekka ei kerää henkilötietoja.`);
  lines.push(`- [Ota yhteyttä](${SITE_URL}/yhteystiedot): Visaehdotukset, virheilmoitukset ja kaupallinen yhteistyö (info@tietoniekka.fi).`);
  lines.push("");
  lines.push("## Kokoelmat");
  lines.push("");
  for (const [slug, title, desc] of COLLECTIONS) {
    lines.push(`- [${title}](${SITE_URL}/kokoelma/${slug}): ${desc}.`);
  }
  lines.push("");
  lines.push("## Pelimuodot");
  lines.push("");
  /* Kelikamera näkyy vasta julkaisupäivästä (KK_JULKAISU). Tunnin välimuisti → viive enintään tunti. */
  const kkJulki = helsinginPaiva().iso >= KK_JULKAISU;
  /* Älypelit julkaisuhetkestä 19.12.2026 klo 00.00 (alypelitNakyvissa). */
  const alyJulki = alypelitNakyvissa();
  for (const [polku, title, desc] of PELIMUODOT.filter(([p]) => (kkJulki || p !== KK_SIVU) && (alyJulki || p !== ALYPELIT_SIVU))) {
    lines.push(`- [${title}](${SITE_URL}${polku}): ${desc.replace("{pelit}", passinPelit().map((p) => p.nimi).join(", "))}.`);
  }
  lines.push("");
  lines.push("## Tähdet ja legendat (tunnetut henkilöt)");
  lines.push("");
  lines.push(
    `Jokaisella tunnetulla henkilöllä on oma sivunsa osoitteessa /henkilo/<nimi>: ikä, syntymäpäivä ja -paikka, lyhyt esittely sekä henkilön tietovisa ja Ikäjärjestys-peli. Hakemisto: [Tunnetut henkilöt A–Ö](${SITE_URL}/henkilot), ryhmittäin [Tähdet ja legendat -kokoelmassa](${SITE_URL}/kokoelma/tunnetut-henkilot) ja syntymäkuukauden mukaan (/henkilot/kuukausi/<kuukausi>).`,
  );
  lines.push("");
  lines.push("## Visat");
  lines.push("");
  lines.push(
    `Sivustolla on ${stats.quizzes} julkaistua tietovisaa osoitteissa /visa/<slug>. Visat ovat monivalintatehtäviä: neljä vaihtoehtoa ja yksi oikea vastaus, ja jokaisen kysymyksen jälkeen näytetään selitys. Visoissa on yleensä 5–10 kysymystä, megavisoissa enemmän.`,
  );
  lines.push("");
  lines.push("## Aineiston käyttö");
  lines.push("");
  lines.push(
    "Visasivut ja kokoelmasivut ovat vapaasti indeksoitavissa ja AI-crawlereiden luettavissa. Sisältö on suomenkielistä.",
  );
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
