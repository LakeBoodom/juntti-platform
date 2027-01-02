// Suomen tavutus tavuviivamahdollisuuksin (U+00AD). Puhdas moduuli: käytetään palvelimella (lib/kokoelmat/data.ts) ja selaimessa.
/** Sanat, joita pidemmät tavutetaan; KORTTISÄÄNTÖ-koko lasketaan enintään tämän mittaisesta sanasta. */
export const TAVUTUSRAJA = 14;
/** Yleiset yhdyssanan alkuosat, pisin ensin. Johtimet (jalkapalloilija, suomalaisuus) eivät ole osan raja. */
const ALKUOSAT = new RegExp(`^(?:${[
  "ampumahiihto", "demokraat", "dinosaurus", "eduskunta", "elokuva", "erityis", "eteläkorealais", "euroviisu", "hampurilais", "hiekkamoottori", "hiihto", "hyväntekeväisyys",
  "irlantilais", "itsenäisyys", "jalkapallo", "joukkue", "joulu", "jälleenrakennus", "jääkiekko", "kansanedustaja", "kansallis", "kesä", "kiinteistö", "kilpa",
  "koripallo", "kosmetiikka", "kulttuuri", "kuukausi", "käsipallo", "lentopallo", "maailman", "maaottelu", "matkapuhelin", "moottoriurheilu", "musiikki", "olympia",
  "perus(?=suomalai)", "sosiali(?=demok)", "kristillis", "vasemmisto", "presidentin", "presidentti", "pudotuspeli", "pääministeri", "rangaistuspotku", "rautatie", "ravintola", "satelliitti", "sateenkaari", "sotakorvaus", "suomalais",
  "ammattilais", "arvokisa", "jälleen", "leijona", "maalivahti", "saimaan", "salibandy", "sammakko", "sketsi", "suur(?=kaupun)",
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

/** Näkymätön katkaisukohta (U+200B) jokaisen yhdysmerkin jälkeen — vain renderöinnissä, data ennallaan.
 *  Safari ei katkaise yhdysmerkistä, kun otsikossa on word-break: keep-all (Heikki 19.10.2026:
 *  "HÄMÄHÄKKIMIES-ELOKUVAT" leikkautui iPhonessa). Koko lasketaan pisinSana:lla yhdysmerkin osista. */
/*  Vain yhdyssanan sisällä (kirjain ennen viivaa): "Uuno Turhapuro -elokuvat" ei saa jättää viivaa rivin loppuun. */
/*  Yli TAVUTUSRAJA-kirjaimiset sanat saavat tavuviivamahdollisuudet (U+00AD, tavuta) — muuten koko kutistui
    alle 11 px:n ("ulkomaalaisvahvistukset" 320 px:n kortissa, 19.10.2026). */
/*  UI-tekstit B10 (26.10.2026): sanaa ei enää kirjoiteta DOMiin isoilla kirjaimilla (versaali tulee CSS:stä).
    Isot kirjaimet näkyivät ruudunlukijalle, hakukoneelle ja kopioidussa tekstissä ("SUURIRUHTINASKUNNAN vuosisata");
    tavutuskohdat eivät riipu kirjainkoosta. versaali-parametri jää kutsujien yhteensopivuuden vuoksi. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
/*  2.11.2026: sitova v\u00E4li ajatusviivan eteen, jottei viiva j\u00E4\u00E4 rivin alkuun ("Veljekset / \u2013 lentopallomiehet"). */
export const katko = (t: string, versaali = false, raja = 14) =>
  t
    .replace(/ ([\u2013\u2014]) /g, "\u00A0$1 ")
    .replace(/(?<=\p{L})-(?=\p{L})/gu, "-\u200B")
    .replace(new RegExp(`\\p{L}{${raja + 1},}`, "gu"), (w) => tavuta(w));

/** Kysymysteksti: sana tavutetaan vasta, kun se ei mahdu riville 320 px:n puhelimessa (Heikki 27.12.2026). */
export const katkoKysymys = (t: string) => katko(t, false, 21);
