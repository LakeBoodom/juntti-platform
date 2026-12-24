// VISAN JÄLKEEN KUMPI? (Heikki 12.12.2026: "se olisi hyvä ehdotus aina jos Kumpi? löytyy"). Visa → samaa aihetta kysyvä
// Kumpi?-teema tai liigaseura, tai null. Vain aito aihevastaavuus: esim. golf, tennis ja ralli
// jäävät ilman, koska niille ei ole Kumpi?-teemaa. Uusi teema = yksi ehto lisää tähän.
// Paikka: tavallisen visan tuloksessa 2. kortti, henkilö- ja urheiluvisoissa "sama aihe, toinen pelimuoto" (p2) ensimmäisenä.
// Lasten visat, megavisat ja kuvavisat eivät kulje tätä kautta (app/(tn20)/peli/page.tsx). Tuotannossa 12.12.2026.
import type { Ehdokas } from "@/lib/seuraavaksi/tyypit";
import { SEURAT, teemaNakyvissa, teemaSlugilla } from "./teemat";

export type KumpiLahde = {
  slug: string | null;
  collection: string | null;
  category: string | null;
  genre: string | null;
  section_tags: string[] | null;
  /** Visan koti (visanKoti): nostalgia-tagin visa ehdottaa vain Nostalgiaa (Heikki 10.12.2026). */
  koti: string;
  /** Henkilövisan celebrities-rivi. */
  henkilo?: { name: string; role?: string | null; laji?: string | null; ryhma?: string | null; suomalainen?: boolean | null } | null;
};

/** Urheilu-teemassa on olympia- ja MM-mitalit, F1-mestarit ja SM-sarjojen seurat (koris, lentis, pesis, jalkapallo). */
const URHEILUN_TAGIT = new Set(["f1", "koripallo", "lentopallo", "talviurheilu"]);
const URHEILUN_VISAT = new Set(["helsingin-olympiastadion", "lahti-salpausselan-kisat", "kalevan-kisat-tietovisa"]);
const URHEILIJAN_LAJIT = new Set(["talviurheilu", "yleisurheilu", "kamppailulajit"]);
/** Historia-kokoelman visat, jotka eivät kerro Suomesta → koko Historia-teema. */
const MAAILMAN_HISTORIA = new Set(["venajan-tsaarit-visa", "ruotsin-kuninkaalliset-visa"]);

function henkilonTeema(h: NonNullable<KumpiLahde["henkilo"]>): string | null {
  if (h.name === "J. K. Rowling") return "harry-potter";
  const suomi = h.suomalainen === true;
  switch (h.laji) {
    case "jaakiekko": return "suomikiekon-legendat";
    case "jalkapallo": return "jalkapallo";
    case "musiikki": case "hiphop": return "musiikki";
    case "kirjallisuus": return "kirjat";
    case "tiede": return /keksijä|fyysikko|tähtitieteilijä/i.test(h.role ?? "") ? "tiede" : suomi ? "ihmiset" : null;
    case "talous": return "yritykset";
    case "moottoriurheilu": return /formula/i.test(h.role ?? "") ? "urheilu" : suomi ? "ihmiset" : null;
  }
  if (h.laji && URHEILIJAN_LAJIT.has(h.laji) && suomi) return "urheilu";
  /* Ihmiset-teema = tunnetut suomalaiset ja suomalaiset poliitikot: ei ulkomaisten henkilöiden perään. */
  return suomi ? "ihmiset" : null;
}

function visanTeema(v: KumpiLahde): string | null {
  const slug = v.slug ?? "";
  const tagit = v.section_tags ?? [];
  if (slug.startsWith("harry-potter")) return "harry-potter";
  if (v.koti === "nostalgia") return "nostalgia";
  if (v.henkilo) return henkilonTeema(v.henkilo);
  if (tagit.some((t) => t.startsWith("euroviisut-") && t !== "euroviisut-artistit")) return "euroviisut";
  if (v.category === "jaakiekko" || v.genre === "jaakiekko") {
    return tagit.includes("leijonat") || tagit.includes("nhl") ? "suomikiekon-legendat" : "liiga";
  }
  if (v.genre === "jalkapallo") return "jalkapallo";
  if (v.collection === "urheilu") return tagit.some((t) => URHEILUN_TAGIT.has(t)) || URHEILUN_VISAT.has(slug) ? "urheilu" : null;
  if (v.category === "kaupungit") return tagit.includes("kaupungit-tunturit") ? "luonto" : "suomi";
  if (v.category === "tiede-teknologia") return "tiede";
  if (v.category === "musiikki") return "musiikki";
  if (v.category === "politiikka") return "politiikka";
  switch (v.collection) {
    case "tv": return "tv-sarjat";
    case "elokuvat": return "elokuvat";
    case "vaalit": return "politiikka";
    case "luonto": return "luonto";
    case "matkakohteet": return /suom(i|en|essa)/.test(slug) ? "luonto" : "maailma";
    case "historia": return MAAILMAN_HISTORIA.has(slug) ? "historia" : "suomen-historia";
    case "kulttuuri": return tagit.includes("kirjallisuus-tarinat") ? "kirjat" : slug === "suomalaisen-musiikin-historia" ? "musiikki" : null;
  }
  return null;
}

/** Liigaseuran visa → oman seuran Kumpi? (slugin sana on seuran slug: "tappara-tampere-…", "rauman-lukko-visa"). */
const visanSeura = (v: KumpiLahde) =>
  v.koti !== "nostalgia" && (v.section_tags ?? []).includes("liigaseurat")
    ? SEURAT.find((s) => `-${v.slug ?? ""}-`.includes(`-${s.slug}-`)) ?? null
    : null;

/** Kortti visan tulosnäkymään. Kuva on kaikissa sama studio (ei teeman aihekuvaa, joka on usein sama kuin pelatun visan). */
export function visanKumpi(v: KumpiLahde): Ehdokas | null {
  const kortti = (avain: string, nimi: string, href: string): Ehdokas => ({
    tyyppi: "peli", id: `kumpi-${avain}`, nimi, href, kuva: "/20/kumpi/studio-800.webp", merkki: "Kumpi?",
    rivi: "Valitse kahdesta vaihtoehdosta oikea", kuvaton: "Kumpi?", porras: `kumpi:${avain}`,
  });
  const seura = visanSeura(v);
  if (seura) return kortti(`seura-${seura.slug}`, seura.nimi, `/kumpi/seura/${seura.slug}`);
  const slug = visanTeema(v);
  const teema = slug ? teemaSlugilla(slug) : null;
  return teema && teemaNakyvissa(teema) ? kortti(teema.slug, teema.nimi, `/kumpi/${teema.slug}`) : null;
}
