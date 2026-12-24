// Visasivun pelibannerin valinta (lib/visa2/promo.ts): esimerkit aiheittain.
import { visanPromo, type PromoPeli, type PromoVisa } from "../lib/visa2/promo";
const T: Array<[PromoVisa, string | null, PromoPeli]> = [
  [{ slug: "suomenlinna-visa", collection: "historia", paikkakunnat: ["helsinki"] }, null, "aikamatka"],
  [{ slug: "x", collection: "tunnetut-henkilot" }, "politiikka", "aikamatka"],
  [{ slug: "x", collection: "tunnetut-henkilot" }, "moottoriurheilu", "kelikamera"],
  [{ slug: "formula1-suomalaiset", collection: "urheilu" }, null, "kelikamera"],
  [{ slug: "imatranajo-visa", collection: "urheilu" }, null, "kelikamera"],
  [{ slug: "golf-major", collection: "urheilu", subcollection: "major" }, null, "kerrostalokyttaaja"],
  [{ slug: "tappara", collection: "urheilu", subcollection: "liiga", paikkakunnat: ["tampere"] }, null, "kelikamera"],
  [{ slug: "tampere-visa", collection: "yleistieto", paikkakunnat: ["tampere"] }, null, "kelikamera"],
  [{ slug: "suomen-elaimet-visa", collection: "luonto" }, null, "saaniekka"],
  [{ slug: "maailman-suurimmat-jarvet", collection: "matkakohteet" }, null, "saaniekka"],
  [{ slug: "leffat", collection: "elokuvat" }, null, "kerrostalokyttaaja"],
  [{ slug: "kehosi", collection: "yleistieto", paikkakunnat: [] }, null, "kerrostalokyttaaja"],
];
const v = T.filter(([a, l, o]) => visanPromo(a, l) !== o);
console.log(v.length ? v : `OK ${T.length} esimerkkiä`);
process.exit(v.length ? 1 : 0);
