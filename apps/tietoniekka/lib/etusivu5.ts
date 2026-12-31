// ETUSIVU v5 — data (brief "Etusivun uusi rakenne", hyväksytty 28.10.2026; design Tietoniekka_Etusivu_v5).
// Jokainen osio renderöityy configista tai kannasta: ei kovakoodattuja päivämääriä, laskureita eikä visojen nimiä.
// Osiot: 1 Päivän pelit · 2 Tiesitkö? · 3 Pelaa aiheittain · 4 Valitse peli · 5 Promo 1 · 6 Laura ja Mikko ·
// 7 Promo 2 · 8 Lapsille · 9 Visapaketit.
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { haeHenkiloVisat, visaTaiHenkiloHref } from "@/lib/henkiloVisat";
import { getSupabase, getSupabaseListat, SITE_SLUG } from "@/lib/supabase";
import { helsinginPaiva } from "@/lib/aika";
import { vakaasti } from "@/lib/vakaaJarjestys";
import { getPaivanVisaKortti } from "@/lib/paivanVisaKortti";
import { muotoileSankari, type SankariRivi } from "@/lib/paivanSankari";
import { getSiteStats } from "@/lib/siteStats";
import { suosio } from "@/lib/suosio";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import { visanKorttikuva } from "@/lib/kokoelmat/visanKorttikuva";
import { kerrostaloNakyvissa } from "@/lib/alypelit/pelit";
import { ETUSIVU_RYHMAT, ETUSIVUN_PELIMUODOT, nakyyEtusivulla, pelimuotoTanaan, ryhmanNimi } from "@/lib/pelimuodot";
import { JUONTAJIEN_SUOSITUKSET, PROMO2_OOTKO } from "@/lib/etusivu";
import { JUONTAJA_NOSTOT, JUONTAJAN_KOKOELMAT, nostoVoimassa } from "@/lib/juontajaSuositukset";
import { listaaVisapaketit, landinginPaketit, ajankohtainen, kauttaJaljella, korttiHref, paketinKorttinimi } from "@/lib/visapaketit";
import { JUHLAT_KOKOELMA, pvm, juhlaKalenteri, paavisa, paiviaValissa, vpLyhyt, type Esiintyma } from "@/lib/juhlat";
import { LAPSET_SIVU, lapsetNakyvissa } from "@/lib/lapset/data";
import { LASTEN_JUHLANOSTOT } from "@/lib/lapset/juhlanostot";
import { COLLECTION_LABEL, resolveCollection } from "@/lib/visanKokoelma";
import { maaKierros } from "@/lib/vihjepeli/data";
import { kelikameraNosto } from "@/lib/kelikamera/data";
import { kelikameraJokaPaiva, paivanPaikka, reittiNosto } from "@/lib/paivanPaikka";
import { euroviisuNostotauolla } from "@/lib/euroviisutJulkaisu";

const VIIKONPAIVAT = ["Sunnuntai", "Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai"];
const VP_LYHYT = ["Su", "Ma", "Ti", "Ke", "To", "Pe", "La"];
/** Promo 1: countdown-tila, kun seuraavaan juhlaan on enintään tämän verran päiviä. */
const COUNTDOWN_PAIVAA = 14;
/** Luonnoskoukut (Koukku.luonnos) näkyvät vain esikatselussa, kunnes Heikki hyväksyy ne (etusivu v7, 30.10.2026). */
const TUOTANTO = process.env.VERCEL_ENV === "production";
/** Aihetiilien 16:10-rajaus (CD etusivu v7 1h, 30.10.2026). Puuttuva → rekisterin pos tai keskitetty. */
const AIHE_POS: Record<string, string> = {
  elokuvat: "50% 50%", historia: "50% 50%", jalkapallo: "50% 50%", juhlat: "50% 50%", jaakiekko: "50% 50%",
  kulttuuri: "50% 50%", luonto: "50% 50%", matkakohteet: "50% 50%", musiikki: "50% 50%", kaupungit: "50% 50%",
  tiede: "50% 50%", "tunnetut-henkilot": "50% 50%", tv: "50% 50%", urheilu: "50% 50%", vaalit: "50% 40%",
};

/* Supabase-egress (Heikki 12.12.2026): etusivu haki ennen kaikki quiz_cards-sarakkeet (select *, ≈ 0,85 Mt) jokaisella
   renderöinnillä. Nyt vain Kortti-tyypin kentät + question_count, ja lista tulee jaetusta välimuistista (1 h,
   lib/supabase.ts getSupabaseListat). Päivän visan kortti haetaan tuoreena, jos se puuttuu välimuistin listasta. */
const KORTTI_SEL =
  "id, slug, custom_slug, title, display_title, collection, suosio_90pv, published_at, game_mode, teaser, description, hero_image, hero_focal_x, hero_focal_y, category, genre, section_tags, question_count";

type Kortti = {
  id: string; slug: string | null; custom_slug: string | null; title: string; display_title: string | null;
  collection: string | null; suosio_90pv: number | null; published_at: string | null; game_mode?: string | null;
  teaser?: string | null; description?: string | null; hero_image?: string | null; hero_focal_x?: number | null; hero_focal_y?: number | null;
  category?: string | null; genre?: string | null; section_tags?: string[] | null;
};

export type EtusivuData = Awaited<ReturnType<typeof haeEtusivu>>;

const nimi = (k: Kortti) => k.display_title ?? k.title;
const kokoelmaNimi = (c: string | null) => (c ? KOKOELMA_KORTIT.find((k) => k.slug === c)?.nimi ?? COLLECTION_LABEL[c] ?? null : null);
/** Tiesitkö?-korostukseen kelpaamattomat sanat. */
const HEIKOT = new Set(["mukaan", "aikana", "lisäksi", "jälkeen", "kanssa", "mikä", "mitä", "miksi", "missä", "mistä", "millä", "sitä", "siitä"]);
/** Juontajan sitaatti (Heikki 28.10.): teaserin tai kuvauksen ensimmäinen virke, enintään SITAATTI_MAX merkkiä. */
const SITAATTI_MAX = 110;
function sitaatti(k: Kortti): string | null {
  const lahde = (k.teaser?.trim() || k.description?.trim() || "").replace(/\s+/g, " ");
  if (!lahde) return null;
  const virke = lahde.split(/(?<=[.!?…])\s+(?=[A-ZÅÄÖ0-9"”«])/u)[0].trim();
  if (virke.length <= SITAATTI_MAX) return virke;
  const katkaistu = virke.slice(0, SITAATTI_MAX - 1);
  return `${katkaistu.slice(0, katkaistu.lastIndexOf(" ")).replace(/[,;:–-]+$/, "")}…`;
}
/** Deterministinen valinta siemenestä (sama kaikille samana päivänä/viikkona). */
export type TiesitkoKohde = {
  id: string; quizId: string; teema: boolean;
  kysymys: string; korostus: string; kicker: string; href: string; kuva: string | null; kuvaPos?: string;
};

const poimi = <T,>(lista: T[], n: number): T | null => (lista.length ? lista[((n % lista.length) + lista.length) % lista.length] : null);

export async function haeEtusivu(opts: {
  sankariPaiva?: string | null;
  pvMalli?: { headline: string | null; text: string | null } | null;
  /** Esikatselu: uuden Päivän visan kentät (nro, Tänään-chip, rytmirivi) mallidatalla. */
  pvUusi?: boolean;
  /** Esikatselu: Päivän pelien kolmas paikka annettuna päivänä (?kk=YYYY-MM-DD). */
  kkPaiva?: string | null;
} = {}) {
  const sb = getSupabase();
  if (!sb) return null;
  const today = helsinginPaiva();
  const paivaNro = Math.floor(Date.UTC(today.vuosi, today.kk - 1, today.pv) / 864e5);
  const vp = new Date(Date.UTC(today.vuosi, today.kk - 1, today.pv)).getUTCDay();

  const [cardsRes, siteRes, stats, hv] = await Promise.all([
    (getSupabaseListat() ?? sb).from("quiz_cards" as never).select(KORTTI_SEL),
    sb.from("sites").select("id").eq("slug", SITE_SLUG).maybeSingle(),
    getSiteStats(),
    haeHenkiloVisat(),
  ]);
  const cards = (cardsRes.data ?? []) as unknown as Kortti[];
  const korttiTuoreena = async (id: string) => {
    if (cards.some((c) => c.id === id)) return;
    const { data } = await sb.from("quiz_cards" as never).select(KORTTI_SEL).eq("id" as never, id as never).maybeSingle();
    if (data) cards.push(data as unknown as Kortti);
  };
  const siteId = (siteRes.data as { id: string } | null)?.id ?? null;

  /* ── 1 Päivän pelit ── Linjaus (Heikki 29.10.): tähän osioon ei koskaan Tulossa-kortteja, vain pelattavat päiväpelit.
     Tulossa-sääntö koskee vain Valitse peli -osiota (4). */
  type PvRivi = { quiz_id: string; intro_headline: string | null; intro_text: string | null };
  let pv: PvRivi | null = null;
  let sankariRivi: SankariRivi | null = null;
  if (siteId) {
    const [pvRes, sRes] = await Promise.all([
      sb.rpc("paivan_visa_tanaan" as never, { p_site: siteId } as never),
      sb.rpc("paivan_sankari" as never, { p_site: siteId, p_date: opts.sankariPaiva ?? today.iso } as never),
    ]);
    pv = ((pvRes.data ?? []) as PvRivi[])[0] ?? null;
    if (pv?.quiz_id) await korttiTuoreena(pv.quiz_id);
    sankariRivi = ((sRes.data ?? []) as SankariRivi[])[0] ?? null;
  }
  const visa = pv?.quiz_id
    ? await getPaivanVisaKortti(sb, {
        quizId: pv.quiz_id, iso: today.iso, uusiMalli: opts.pvUusi,
        // Ajankohtaisuusteksti (toimituksen koukku) näkyy aina, kun se on kirjoitettu (Heikki 28.10.).
        intro: opts.pvMalli ?? { headline: pv.intro_headline, text: pv.intro_text },
        questionCount: (cards.find((c) => c.id === pv!.quiz_id) as { question_count?: number | null } | undefined)?.question_count ?? null,
      })
    : null;
  /* v7 (30.10.): Päivän visa on kuvakortti — visan kansikuva (kokoelman korttikuva tai hero_image kohdepisteineen). */
  const pvKortti = visa ? cards.find((c) => c.id === visa.quizId) : undefined;
  const pvKuva = pvKortti ? visanKorttikuva(pvKortti) : { kuva: null };
  const visaKuvalla = visa ? { ...visa, kuva: pvKuva.kuva, kuvaPos: pvKuva.kuvaPos } : null;
  const sankari = sankariRivi ? muotoileSankari(sankariRivi) : null;
  /* Sääniekka on Synttärien paikalla toistaiseksi (Heikki 14.12.2026): aineisto vaihtuu kahdesti päivässä. Synttärit on
     kapeana rivinä osion alaosassa, kunnes siitä tulee osa Päivän visaa. Jos kierrosta ei saada, Synttärit palaa paikalleen. */
  const saa = await saaniekkaNosto().catch(() => null);
  /* Kolmas paikka on kiinteästi Mikä maa? (päivitys 29.10.: ei pelimuotojen rotaatiota).
     Päivän peleissä näytetään vain pelattavaa (Heikki 29.10. ilta): Tulossa-kortti ei vie
     etusivun arvokkainta tilaa — Tulossa-sääntö pätee vain Valitse peli -osiossa. */
  const pelimuodot = ETUSIVUN_PELIMUODOT.map((p) => pelimuotoTanaan(p, today.iso));
  const mmConf = pelimuodot.find((p) => p.slug === "mika-maa");
  const mmNakyy = mmConf && mmConf.tila === "pelattava" && nakyyEtusivulla(mmConf, today.iso) && mmConf.href ? mmConf : null;
  /* Kolmannen paikan viikkokierto 17.12.2026 alkaen (Heikki 14.12.2026): Kelikamera tiistaisin ja torstaisin oikealla
     kamerakuvalla, muina päivinä Kartanlukija, Mikä maa? ja reittipelit (lib/paivanPaikka.ts). Ilman sisältöä paikalla on Mikä maa?.
     Tilapäisesti (Heikki 18.12.2026) Kelikamera joka päivä uusimmalla kierroksella, ks. KK_JOKA_PAIVA_ASTI. */
  const paikanPaiva = opts.kkPaiva ?? today.iso;
  const paikanPeli = paivanPaikka(paikanPaiva);
  const kelikamera = paikanPeli === "kelikamera" ? await kelikameraNosto(paikanPaiva, !!opts.kkPaiva, kelikameraJokaPaiva(paikanPaiva)) : null;
  const reittipeli = reittiNosto(paikanPeli, paikanPaiva);
  /* Banneri (CD 1a, 8.11.): päivän vihje 1 otsikkona; ilman vihjettä (kanta ei vastaa) banneri ilman otsikkoa. */
  const mikaMaa = mmNakyy && !kelikamera && !reittipeli ? { href: mmNakyy.href, vihje: (await maaKierros(today.iso, null))?.vihjeet[0] ?? null } : null;

  /* ── 6a Laura ja Mikko: valinta ── lasketaan ennen Tiesitkö?-poolia, jotta päivän juontajavisat eivät toistu koukkuina
     (6.12.2026). Kausinostot (lib/juontajaSuositukset.ts) päiväsiemenellä, eli pari vaihtuu päivittäin. Ilman voimassa
     olevaa julkaistua nostoa juontajan kokoelmien pelatuimmat (suosio 90 pv), ei id-järjestystä. */
  const slugilla = new Map(cards.filter((c) => c.slug).map((c) => [c.slug!, c] as const));
  const valitut = JUONTAJIEN_SUOSITUKSET.map((j) => {
    const nostot = JUONTAJA_NOSTOT.filter((n) => n.juontaja === j.key && nostoVoimassa(n, today.iso))
      .map((n) => slugilla.get(n.visa))
      .filter((k): k is Kortti => !!k && !!sitaatti(k));
    const vara = vakaasti(cards, (c) => c.id, today.iso)
      .filter((c) => c.collection && JUONTAJAN_KOKOELMAT[j.key].includes(c.collection) && sitaatti(c) && c.game_mode !== "mega" && !euroviisuNostotauolla(c))
      .sort((x, y) => (y.suosio_90pv ?? 0) - (x.suosio_90pv ?? 0))
      .slice(0, 14);
    return { j, k: poimi(nostot.length ? nostot : vara, paivaNro) };
  });

  /* ── 2 Tiesitkö? ── etusivu_koukut-taulu (6.12.2026): valitut yllättävät visakysymykset ja kuva, joka näyttää kysymyksen
     aiheen (kuva null → visan korttikuva). Kierto (Heikki 31.10.2026): palvelin antaa koko poolin, selain arpoo koukun
     joka käynnillä ennen piirtoa (EtusivuV5 → TiesitkoKierto). oletus = päiväsiemenen koukku (ilman JS:ää, hakukoneet).
     Teemakoukut ovat poolissa aina; teemakaudella (alkaa..paattyy) niitä painotetaan 70 %. Juhlat-kokoelman koukut eivät
     tule kiertoon (juhlabanneri nostaa juhlat), eivätkä päivän juontajavisat. */
  let tiesitko: { kohteet: TiesitkoKohde[]; oletus: number } | null = null;
  {
    const juontajaVisat = new Set(valitut.map((v) => v.k?.id).filter((x): x is string => !!x));
    const { data, error } = await sb
      .from("etusivu_koukut" as never)
      .select("question_id, kuva, kuva_pos, teema, alkaa, paattyy, questions(question_text, quiz_id)")
      .order("question_id" as never)
      .limit(500);
    type Rivi = {
      question_id: string; kuva: string | null; kuva_pos: string | null; teema: string | null; alkaa: string | null; paattyy: string | null;
      questions: { question_text: string; quiz_id: string } | null;
    };
    const rivit = !error ? ((data ?? []) as unknown as Rivi[]) : [];
    const kaudella = (r: Rivi) => !!r.teema && (!r.alkaa || r.alkaa <= today.iso) && (!r.paattyy || today.iso <= r.paattyy);
    const julkaistut = rivit.filter((r) => r.questions && !juontajaVisat.has(r.questions.quiz_id)
      && cards.some((c) => c.id === r.questions!.quiz_id && c.collection !== JUHLAT_KOKOELMA));
    const kohteet = julkaistut.map((r): TiesitkoKohde => {
      const q = r.questions!;
      const k = cards.find((c) => c.id === q.quiz_id)!;
      const teksti = q.question_text.trim();
      // Korostus: viimeinen sisältösana (ei "mukaan", "on", "se"…) ilman välimerkkejä.
      const sanat = teksti.split(/\s+/).map((w) => w.replace(/^[”"«(]+|[?.,!:;”"»)]+$/g, ""));
      const korostus = [...sanat].reverse().find((w) => w.length >= 4 && !HEIKOT.has(w.toLowerCase())) ?? sanat[sanat.length - 1];
      // Koukun oma kuva ensin; muuten visan korttikuva ja sen puuttuessa kokoelman korttikuva.
      const kk = r.kuva
        ? { kuva: r.kuva, kuvaPos: r.kuva_pos ?? undefined }
        : visanKorttikuva(k).kuva ? visanKorttikuva(k) : { kuva: KOKOELMA_KORTIT.find((x) => x.slug === k.collection)?.img ?? null, kuvaPos: undefined };
      return {
        id: r.question_id, quizId: k.id, teema: kaudella(r),
        kysymys: teksti, korostus,
        /* Kokoelma kategoriasta kuten pelisivulla (resolveCollection): kaupunkivisat ovat kannassa yleistietoa,
           mutta kuuluvat Suomen kaupunkeihin (Heikki 30.10.). Yleistieto ei ole 2.0:ssa kokoelma → pelkkä visan nimi. */
        kicker: (() => { const rc = resolveCollection({ slug: k.slug, collection: k.collection, category: k.category ?? null, genre: k.genre ?? null });
          return [rc.key === "yleistieto" ? null : rc.label, nimi(k)].filter(Boolean).join(" · "); })(),
        href: visaTaiHenkiloHref(k, hv), kuva: kk.kuva, kuvaPos: kk.kuvaPos,
      };
    });
    if (kohteet.length) {
      // Oletus: päiväsiemen yleispoolista (teemakaudella teemasta), kuten ennen kiertoa.
      const ensisijaiset = kohteet.some((x) => x.teema) ? kohteet.filter((x) => x.teema) : kohteet;
      tiesitko = { kohteet, oletus: kohteet.indexOf(poimi(ensisijaiset, paivaNro)!) };
    }
  }


  /* ── 3 Pelaa aiheittain ── kokoelmarekisteri (avoimet, ei Kuvavisoja — ne ovat pelimuoto), suomen aakkosjärjestyksessä
     (Heikki 29.10.; vain tässä osiossa — rekisterin oma järjestys navigaatiossa ja Kokoelmat-sivulla ennallaan). */
  const aiheet = KOKOELMA_KORTIT.filter((k) => k.avoin !== false && k.slug !== "kuvavisat").map((k) => ({
    slug: k.slug, nimi: k.nimi, href: k.href, kuva: k.img, kuvaPos: AIHE_POS[k.slug] ?? k.pos,
  })).sort((a, b) => a.nimi.localeCompare(b.nimi, "fi"));

  /* ── 4 Valitse peli ── */
  const visat = `${stats.quizzesFloor}+`;
  const ryhmat = ETUSIVU_RYHMAT.filter((g) => g.avain !== "alypelit" || kerrostaloNakyvissa(today.iso)).map((g) => {
    const kortit = pelimuodot.filter((p) => p.ryhma === g.avain && nakyyEtusivulla(p, today.iso)).map((p) => ({
      ...p, etusivu_rivi: p.etusivu_rivi.replace("{visat}", visat),
    }));
    return { ...g, nimi: ryhmanNimi(kortit, g.nimi), kortit };
  }).filter((g) => g.kortit.some((k) => k.tila === "pelattava"));
  const pelimuotoja = ryhmat.reduce((n, g) => n + g.kortit.length, 0);

  /* ── 5 Promo 1 ── countdown (lähin juhla ≤ 14 pv, jolla on julkaistu visa) tai rotaatio */
  const tanaanPv = pvm(today.vuosi, today.kk, today.pv);
  const juhlaVisat = new Set(cards.filter((c) => c.collection === JUHLAT_KOKOELMA && c.slug).map((c) => c.slug!));
  const lahin: Esiintyma | undefined = juhlaKalenteri(tanaanPv, juhlaVisat).find((j) => j.julkaistut.length > 0);
  /* v7 (30.10.): countdown-tila on juhlabanneri — juhlan koukku (kysymys visasta, korostus, alarivi) ja "Selvitä vastaus".
     Koukku vain, jos sen visa on julkaistu; luonnoskoukku vain esikatselussa. Ilman koukkua otsikkona visan nimi. */
  type Juhlabanneri = {
    tila: "countdown"; kicker: string; juhla: string; pvm: string; aksentti: string; paivia: number; yksikko: string;
    otsikko: string; korostus: string | null; ala: string | null; cta: string; href: string; kuva: string | null; kuvaPos?: string;
  };
  let promo1:
    | Juhlabanneri
    | { tila: "rotaatio"; kicker: string; otsikko: string; koukku: string | null; href: string; kuva: string | null; kuvaPos?: string }
    | null = null;
  let promo1Visa: string | null = null;
  if (lahin) {
    const paivia = Math.max(0, paiviaValissa(lahin.alku + (lahin.kohde ?? 0) * 864e5, tanaanPv));
    if (paivia <= COUNTDOWN_PAIVAA) {
      const kk = lahin.koukku && juhlaVisat.has(lahin.koukku.visa) && !(TUOTANTO && lahin.koukku.luonnos) ? lahin.koukku : null;
      const k = cards.find((c) => c.slug === (kk?.visa ?? paavisa(lahin)));
      if (k) promo1 = {
        tila: "countdown", kicker: `Juhlat · ${lahin.nimi}`, juhla: lahin.nimi, pvm: vpLyhyt(lahin.alku).toLowerCase(),
        aksentti: lahin.accent, paivia,
        yksikko: paivia === 0 ? (lahin.tervehdys ?? `${lahin.nimi} tänään`) : `${paivia === 1 ? "päivä" : "päivää"} ${lahin.ill}`,
        otsikko: kk?.kysymys ?? nimi(k), korostus: kk?.korostus ?? null, ala: kk?.ala?.trim() || null,
        cta: kk ? "Selvitä vastaus" : "Pelaa", href: visaTaiHenkiloHref(k, hv),
        kuva: kk?.kuva ?? lahin.kuva ?? visanKorttikuva(k).kuva,
      };
    }
  }
  /* Juhlan lasten visa juhlabannerin alle (lib/lapset/juhlanostot.ts, Heikki 5.12.2026). */
  let lastenJuhla: { href: string; otsikko: string; kuva: string | null; ika: "4-7" | "8-12" } | null = null;
  const ljn = promo1?.tila === "countdown" && lahin && lapsetNakyvissa() ? LASTEN_JUHLANOSTOT[lahin.slug] : undefined;
  if (ljn) {
    const { data: lv } = await sb.from("quizzes").select("slug, title, display_title, image_url, status").eq("slug", ljn.visa).maybeSingle();
    const v = lv as { slug: string; title: string; display_title: string | null; image_url: string | null; status: string } | null;
    if (v && (v.status === "published" || !TUOTANTO)) {
      lastenJuhla = { href: `/visa/${v.slug}`, otsikko: v.display_title ?? v.title, kuva: v.image_url, ika: ljn.ika };
    }
  }
  if (!promo1) {
    // Rotaatiopooli: admin-promot (etusivu_promot, paino) + pelatuimmat + uusimmat visat. Henkilö- ja juhlavisat pois.
    // Vakaa järjestys (lib/vakaaJarjestys.ts): tasatilanteet suosiossa ja julkaisuajassa id:n mukaan, ei kannan järjestyksessä.
    const pooli = vakaasti(cards, (c) => c.id, today.iso).filter((c) => c.collection && c.collection !== "tunnetut-henkilot" && c.collection !== JUHLAT_KOKOELMA && c.game_mode !== "mega" && !euroviisuNostotauolla(c));
    const pelatuimmat = pooli.filter((c) => suosio(c.suosio_90pv ?? 0) > 0).sort((a, b) => (b.suosio_90pv ?? 0) - (a.suosio_90pv ?? 0)).slice(0, 5);
    const uusimmat = [...pooli].filter((c) => c.published_at).sort((a, b) => (b.published_at! > a.published_at! ? 1 : -1)).slice(0, 5);
    const ehdokkaat: Array<{ id?: string; kicker: string; otsikko: string; href: string; kuva: string | null; kuvaPos?: string }> = [];
    for (const k of [...pelatuimmat, ...uusimmat]) {
      if (ehdokkaat.some((e) => e.href === visaTaiHenkiloHref(k, hv))) continue;
      const kk = visanKorttikuva(k);
      if (!kk.kuva) continue;
      ehdokkaat.push({ id: k.id, kicker: kokoelmaNimi(k.collection) ?? "Visa", otsikko: nimi(k), href: visaTaiHenkiloHref(k, hv), kuva: kk.kuva, kuvaPos: kk.kuvaPos });
    }
    const { data: promot } = await sb
      .from("etusivu_promot" as never)
      .select("kicker, otsikko, href, kuva, alku, loppu, paino, paikka")
      .eq("paikka" as never, "promo1" as never);
    for (const p of (promot ?? []) as Array<{ kicker: string | null; otsikko: string; href: string; kuva: string | null; alku: string | null; loppu: string | null; paino: number }>) {
      if ((p.alku && p.alku > today.iso) || (p.loppu && p.loppu < today.iso)) continue;
      for (let i = 0; i < Math.max(1, p.paino); i++) ehdokkaat.push({ kicker: p.kicker ?? "Tietoniekka", otsikko: p.otsikko, href: p.href, kuva: p.kuva });
    }
    const valittu = poimi(ehdokkaat, paivaNro);
    /* Heikki 9.11.: rotaatiobanneriin koukku kuten Laura ja Mikko -korteissa (visan oma kysymys, haetaan alla). */
    if (valittu) {
      const { id, ...v } = valittu;
      promo1 = { tila: "rotaatio", ...v, koukku: null };
      promo1Visa = id ?? null;
    }
  }

  /* ── 6 Laura ja Mikko suosittelevat ── valinta yllä (6a). v9 (Heikki 30.10.): faktan tilalla koukku = visan oma kysymys,
     joka ei paljasta vastausta (oikea vastaus ei esiinny kysymyksessä, ei kuvakysymyksiä eikä vaihtoehtoihin viittaavia
     "näistä"/"seuraavista", ≤ 100 merkkiä); ensimmäinen kelpaava järjestyksessä. Ei kelpaavaa → teaserin ensimmäinen virke. */
  const koukut = new Map<string, string>();
  {
    const ids = [...valitut.map((v) => v.k?.id), promo1Visa].filter((x): x is string => !!x);
    const { data } = ids.length
      ? await sb.from("questions").select("quiz_id, question_text, answers, sort_order").in("quiz_id", ids).order("sort_order")
      : { data: [] };
    for (const q of (data ?? []) as unknown as Array<{ quiz_id: string; question_text: string; answers: Array<{ text: string; is_correct?: boolean }> | null }>) {
      if (koukut.has(q.quiz_id)) continue;
      const t = q.question_text?.trim() ?? "";
      const oikea = (q.answers ?? []).find((a) => a.is_correct)?.text?.trim().toLowerCase();
      if (!t.endsWith("?") || t.length > 100 || /kuva(ssa|n|an)\s|(^|\s)(näistä|seuraavista|alla olevista)\s/i.test(t) || !oikea || t.toLowerCase().includes(oikea)) continue;
      koukut.set(q.quiz_id, t);
    }
  }
  if (promo1?.tila === "rotaatio" && promo1Visa) promo1.koukku = koukut.get(promo1Visa) ?? null;
  const juontajat = valitut.map(({ j, k }) =>
    k ? { key: j.key, nimi: j.nimi, kuva: j.kuva, aksentti: j.aksentti, visa: nimi(k), teaser: koukut.get(k.id) ?? sitaatti(k)!, koukku: koukut.has(k.id), href: visaTaiHenkiloHref(k, hv) } : null,
  ).filter((x): x is NonNullable<typeof x> => !!x);

  /* ── 9 Visapaketit "Visailta valmiina" (CD v10, Heikki 30.10.2026): julkaistut paketit kannasta (quiz_packs).
     Kauden paketti (kausi käynnissä, lähin loppu ensin) isona kuvakorttina, muut tiiviinä riveinä; sarjasta uusin painos.
     Ei Kaikki visapaketit -linkkiä, kun paketteja on enintään kolme. Paketti ilman kuvaa → visailtakuva (public/20/visapaketit/pubivisa.webp, Heikki 30.10.). */
  const PAKETTI_KUVA_VARA = "/20/visapaketit/pubivisa.webp";
  const kaikkiPaketit = landinginPaketit(await listaaVisapaketit());
  const kaudenPaketti = ajankohtainen(kaikkiPaketit);
  const isoPaketti = kaudenPaketti && kauttaJaljella(kaudenPaketti) !== null ? kaudenPaketti : null;
  const pakettiKortti = (p: (typeof kaikkiPaketit)[number]) => ({
    avain: p.slug, otsikko: paketinKorttinimi(p), alarivi: p.painos_nimi, href: korttiHref(p),
    kuva: p.hero_image ?? PAKETTI_KUVA_VARA, kuvaAlt: p.hero_alt ?? "",
  });
  const visapaketit = {
    iso: isoPaketti ? pakettiKortti(isoPaketti) : null,
    /* CD v10: sarjat (Pubivisa) ennen erillisiä paketteja. */
    rivit: kaikkiPaketit.filter((p) => p !== isoPaketti).sort((a, b) => Number(!a.sarja) - Number(!b.sarja)).map(pakettiKortti),
    kaikki: kaikkiPaketit.length > 3,
  };

  return {
    today,
    paivanPelit: {
      pvm: { pitka: `${VIIKONPAIVAT[vp]} ${today.pv}.${today.kk}.`, lyhyt: `${VP_LYHYT[vp]} ${today.pv}.${today.kk}.` },
      visa: visaKuvalla,
      mikaMaa,
      kelikamera,
      reittipeli,
      saa,
      sankari,
    },
    tiesitko,
    aiheet: { kicker: `${visat} visaa · ${aiheet.length} kokoelmaa`, tiilet: aiheet },
    pelit: { kicker: `${pelimuotoja} pelimuotoa`, ryhmat },
    promo1,
    lastenJuhla,
    juontajat,
    promo2: PROMO2_OOTKO.nakyvissa ? PROMO2_OOTKO : null,
    lapset: lapsetNakyvissa() ? { href: LAPSET_SIVU } : null,
    visapaketit,
  };
}
