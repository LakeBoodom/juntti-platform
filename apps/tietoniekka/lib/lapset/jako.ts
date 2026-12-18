// LASTEN VISOJEN JAKONIMI (Heikki 18.12.2026, LASTEN_VISAT_JAKAMINEN §3). Lasten visoilla korttinimi on tyhjä, joten nimi
// on visan otsikko ilman sanaa "tietovisa" ("Suomi-tietovisa lapsille" → "Suomi-visa lapsille"). "Lapsille" ja "pienille"
// jäävät: ne kertovat vastaanottajalle, kenelle visa on. JakoIkkunan jakoOtsikko lisää "-visa", jos nimessä ei ole visaa.
export function lastenJakonimi(otsikko: string): string {
  return otsikko.replace(/tietovisa/gi, "visa").replace(/\s{2,}/g, " ").trim();
}
