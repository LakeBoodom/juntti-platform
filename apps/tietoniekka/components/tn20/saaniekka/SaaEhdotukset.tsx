// SÄÄNIEKAN EHDOTUKSET (Heikki 29.12.2026), samat tulossivulla ja hubissa: säävisat, Aikamatka, Päivän visa ja kuvavisat (Suomen
// eläimet ensin), Kerrostalokyttääjä. Asettelu kokoelmasivuilta (jatko/PelinJatko.tsx). Eilen Suomessa ei ole ehdotuksena, koska
// siellä ei ole pelattavaa.
import PelinJatko, { type JatkoLohko, type JatkoOsio } from "@/components/tn20/jatko/PelinJatko";
import { helsinginPaiva } from "@/lib/aika";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import { sopivat, type PromoAvain } from "@/lib/kokoelmat/runko3/promot";
import type { RunkoVisa } from "@/lib/kokoelmat/tyypit";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { omaPromo } from "@/lib/promo/data";
import { haePaivanVisaHeti, visakortit } from "@/lib/visa2/data";

const SAAVISAT = ["hurjimmat-myrskyt-suomessa", "maailman-kylmimmat-kolkat", "saa-ja-ilmakeha-taivaan-pikkuprintti", "maailman-kuumimmat-kolkat", "maailman-sateisimmat-kolkat"];
/** Kuvavisat, Suomen eläimet ensin. Kuvat samat kuin Kuvavisat-sivulla. */
const KUVAVISAT = [["elaimet", "Suomen eläimet", "elaimet-2"], ["linnut", "Suomen linnut", "linnut"], ["kasvit", "Suomen kasvit ja puut", "kasvit-2"], ["rakennukset", "Rakennukset", "rakennukset-2"]] as const;

const visa = (v: Pick<RunkoVisa, "id" | "slug" | "nimi" | "href" | "kuva" | "kuvaPos">): RunkoVisa => ({ ...v, meta: "", playCount: 0 });
/** Sivuston oma promo samoilla teksteillä ja kuvilla kuin kokoelmasivuilla. */
const oma = (avain: PromoAvain) => sopivat({ promot: [avain], pelit: { otsikko: "" } })[0];

export default async function SaaEhdotukset({ mitta }: { mitta: "saaniekka-tulos" | "saaniekka-hubi" }) {
  const { iso } = helsinginPaiva(), aika = oma("aikamatka"), banneri = oma("kerrostalokyttaaja");
  const [saavisat, aikamatka, paivan] = await Promise.all([
    visakortit(SAAVISAT).catch(() => []),
    aika ? omaPromo(aika, { saaniekka: null, kelikamera: null }, iso).catch(() => null) : null,
    haePaivanVisaHeti().catch(() => null),
  ]);
  const pari: JatkoOsio[] = [
    { slug: "paivan-visa", otsikko: "Päivän visa", visat: paivan ? [visa({ id: paivan.quizId, slug: "paivan-visa", nimi: paivan.nimi, href: paivan.href, kuva: paivan.kuva ?? null, kuvaPos: paivan.kuvaPos })] : [] },
    { slug: "kuvavisat", otsikko: "Kuvavisat", visat: KUVAVISAT.map(([s, nimi, kuva]) => visa({ id: `kuvavisa-${s}`, slug: s, nimi, href: `/kuvavisa/${s}${s === "elaimet" ? "?alue=suomi" : ""}`, kuva: `/20/kuvavisat/k/${kuva}.webp` })) },
  ];
  const lohkot: JatkoLohko[] = [
    { osiot: [{ slug: "saavisat", otsikko: "Säävisat", visat: saavisat.map((v) => visa({ id: v.id, slug: v.slug, nimi: v.nimi, href: `/visa/${v.slug}`, ...visanKorttikuva({ slug: v.slug }) })) }] },
    ...(aikamatka ? [{ promo: aikamatka }] : []),
    { osiot: pari },
    ...(banneri ? [{ banneri }] : []),
  ];
  const kokoelmat = KOKOELMA_KORTIT.filter((k) => k.avoin !== false).sort((a, b) => a.suosio - b.suosio).slice(0, 7);
  return (
    <PelinJatko
      lohkot={lohkot} mitta={mitta} iso={iso}
      linkit={mitta === "saaniekka-tulos" ? { otsikko: "Kokoelmat", linkit: [...kokoelmat.map(({ nimi, href }) => ({ nimi, href })), { nimi: "Kaikki kokoelmat", href: "/kokoelmat" }] } : undefined}
    />
  );
}
