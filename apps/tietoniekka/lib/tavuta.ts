// Suomen tavutus tavuviivamahdollisuuksin (U+00AD). Puhdas moduuli: käytetään palvelimella (lib/kokoelmat/data.ts) ja selaimessa.
/** Sanat, joita pidemmät tavutetaan; KORTTISÄÄNTÖ-koko lasketaan enintään tämän mittaisesta sanasta. */
export const TAVUTUSRAJA = 14;
/** Yleiset yhdyssanan alkuosat, pisin ensin. Johtimet (jalkapalloilija, suomalaisuus) eivät ole osan raja. */
const ALKUOSAT = new RegExp(`^(?:${[
  "ampumahiihto", "dinosaurus", "eduskunta", "elokuva", "erityis", "eteläkorealais", "euroviisu", "hampurilais", "hiekkamoottori", "hiihto", "hyväntekeväisyys",
  "irlantilais", "itsenäisyys", "jalkapallo", "joukkue", "joulu", "jälleenrakennus", "jääkiekko", "kansanedustaja", "kansallis", "kesä", "kiinteistö", "kilpa",
  "koripallo", "kosmetiikka", "kulttuuri", "kuukausi", "käsipallo", "lentopallo", "maailman", "maaottelu", "matkapuhelin", "moottoriurheilu", "musiikki", "olympia",
  "presidentin", "presidentti", "pudotuspeli", "pääministeri", "rangaistuspotku", "ravintola", "satelliitti", "sateenkaari", "sotakorvaus", "suomalais",
  "supersankari", "talvi", "teatteri", "toimitusjohtaja", "tulivuoren", "ulkomaalais", "uudenvuoden", "urheilu", "valtiovarain", "voitto", "vuotis", "yhdysvaltalais", "yliopisto",
].sort((x, y) => y.length - x.length).join("|")})(?!uu|il|in|([^aeiouyäöå])\\1)(?=\\p{L}{4})`, "iu");
const VOKAALI = /[aeiouyäöå]/i;
/** Suomen tavusääntö (yksinkertaistettu): tavuraja konsonantin eteen, kun konsonanttia seuraa vokaali
 *  ("ul-ko-maa-lais-vah-vis-tuk-set"). Vähintään 3 kirjainta tavuviivan kummallekin puolelle. */
export function tavuta(sana: string): string {
  /* Yhdyssana katkeaa ensin osien rajasta: "Talvi-klassikossa", ei "Talviklas-sikossa" (Heikki 27.12.2026). */
  const osa = ALKUOSAT.exec(sana)?.[0];
  if (osa) {
    const loppu = sana.slice(osa.length);
    return `${osa}\u00AD${loppu.length > TAVUTUSRAJA ? tavuta(loppu) : loppu}`;
  }
  const k = [...sana];
  let out = "";
  k.forEach((c, i) => {
    const raja = i >= 3 && k.length - i >= 3 && !VOKAALI.test(c) && VOKAALI.test(k[i + 1] ?? "") && /\p{L}/u.test(c);
    out += (raja ? "\u00AD" : "") + c;
  });
  return out;
}
