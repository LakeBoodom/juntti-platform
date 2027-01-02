// YHTENÄINEN PELIMITTAUS (Heikki 20.12.2026, pelaamisen jatkuvuus). Kaikki pelimuodot kirjaavat saman parin:
//   aloitus = pelaajan ensimmäinen vastaus tai siirto kierroksella (sivulataus ja ohjeiden avaus eivät ole aloituksia)
//   valmis  = kierros pelattu loppuun (sama hetki, jolloin peli tallentaa tuloksensa omaan tauluunsa)
// Taulu peli_tapahtumat (migraatio 20261220_jatkuvuus_mittaus.sql), raportit näkymissä jatkuvuus_vierailut ja
// jatkuvuus_viikko. Selain kirjoittaa, ei lue. Ei henkilötietoja: session_id on sama satunnainen selaintunniste kuin
// pelikerroissa, vierailu = 30 minuutin tauko vaihtaa (lib/seuraavaksi/siirto.ts). Testiliikenne (esikatselu, localhost,
// automaatio, ?testi=1, /testiselain) kirjataan testi = true.
//
// Kierros: aloitus luo kierros_id:n pelimuodolle, valmis käyttää sitä ja vapauttaa sen. Valmis ilman aloitusta (peli,
// jolle aloitusta ei vielä kirjata, tai sivulla kesken jäänyt) saa oman kierros_id:n. Yksilöivä indeksi
// (kierros_id, tapahtuma) estää tuplakirjauksen.
//
// Visat (Heikki 25.12.2026): peli kutsuu kirjaaAloitusta joka vastauksesta kysymyksen numerolla. Ensimmäinen kutsu luo
// aloitusrivin (laite, kysymysten määrä), seuraavat päivittävät sen viimeisin_kysymys-saraketta (kirjaa_eteneminen,
// migraatio 20261225_visamittaus.sql). Kysymys 0 = Aloita visa painettu, ei vielä vastausta.
import { onTestiliikenne, seuraavanAloitus, seuraavanValmis, vierailu } from "@/lib/seuraavaksi/siirto";
import { seurantaKentat } from "@/lib/seuranta";

export type Pelitapahtuma = "aloitus" | "valmis";

/** Pelimuodon tunniste raporteissa. Lisää uusi pelimuoto tähän ja migraation check-listaan ei tarvita (vapaa teksti). */
export type MitattuPelimuoto =
  | "tietovisa" | "kuvavisa" | "aanivisa" | "jarjesta" | "jarjesta_oma" | "ikajarjestys" | "aikamatka" | "kaksi_totta"
  | "saaniekka" | "tanaan" | "paivan_visa" | "tupla" | "mika_maa" | "kelikamera" | "rajanaapurit" | "kuntaliitos"
  | "junankuljettaja" | "vaalipiiriketju" | "kumpi" | "yhdista" | "kuka_olen" | "kuka_kuvassa" | "tahtivisa" | "kumpi_syntyi"
  | "lasten_visa" | `alypeli_${string}` | (string & {});

/** t = viimeisin toiminta, n = viimeisin vastattu kysymys, luotu = aloitusrivin lähetys (päivitys odottaa sitä). */
type Kierros = { id: string; t: number; kohde: string | null; n?: number; luotu?: Promise<void> };
const kaynnissa = new Map<string, Kierros>();
const rinnakkaisAvain = (pelimuoto: string, kohde?: string | null) => `${pelimuoto}|${kohde ?? ""}`;
const KIERROKSEN_ENIMMAISKESTO = 3 * 60 * 60 * 1000;

function tunnus(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function istunto(): string | null {
  try {
    let id = localStorage.getItem("tn_session_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("tn_session_id", id);
    }
    return id;
  } catch {
    return null;
  }
}

/* Sivulle upotettu visa jatkuu istunnossa sivulatauksen yli, joten sen kierros säilyy samoin (sessionStorage). */
const MUISTI = "tn_kierros:";
function lueKierros(avain: string): Kierros | undefined {
  const k = kaynnissa.get(avain);
  if (k) return k;
  try {
    const m = JSON.parse(sessionStorage.getItem(MUISTI + avain) ?? "null") as Kierros | null;
    return m && typeof m.id === "string" && typeof m.t === "number" ? m : undefined;
  } catch {
    return undefined;
  }
}
function talletaKierros(avain: string, k: Kierros | null, pysyva: boolean) {
  if (k) kaynnissa.set(avain, k);
  else kaynnissa.delete(avain);
  if (!pysyva) return;
  try {
    if (k) sessionStorage.setItem(MUISTI + avain, JSON.stringify({ id: k.id, t: k.t, kohde: k.kohde, n: k.n }));
    else sessionStorage.removeItem(MUISTI + avain);
  } catch {
    /* estetty tallennus: kierros elää vain tämän sivulatauksen */
  }
}

/** Mobiili tai tietokone. iPad ilmoittautuu Maciksi, joten kosketuspisteet ratkaisevat. */
function laite(): "mobiili" | "tietokone" {
  const ua = navigator.userAgent;
  return /Mobi|Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "mobiili" : "tietokone";
}

async function laheta(rivi: Record<string, unknown>, polku = "peli_tapahtumat"): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || typeof window === "undefined") return;
  try {
    await fetch(`${url}/rest/v1/${polku}`, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=minimal" },
      body: JSON.stringify(rivi),
    });
  } catch {
    /* mittaus ei saa koskaan rikkoa peliä */
  }
}

function perusrivi(pelimuoto: string, kohde: string | null | undefined) {
  const v = vierailu(false);
  return {
    pelimuoto: pelimuoto.slice(0, 40),
    kohde: kohde ? String(kohde).slice(0, 120) : null,
    session_id: istunto(),
    vierailu_id: v?.id ?? null,
    testi: onTestiliikenne(),
  };
}

type AloitusAsetukset = {
  /** Sivulla voi olla kesken monta saman pelimuodon kierrosta (Luonto 2.0:n kortit): kierros tunnistetaan myös kohteesta. */
  rinnakkain?: boolean;
  /** Vastattu kysymys (1 = ensimmäinen), 0 = Aloita-nappi ennen vastausta. Kutsutaan joka vastauksesta. */
  kysymys?: number;
  /** Kierroksen kysymysten määrä. */
  kysymyksia?: number;
};

/** Kierroksen ensimmäinen vastaus tai siirto. Saman pelimuodon toistuva kutsu samalla kierroksella ei kirjaa uudelleen,
 *  joten pelin voi kutsua tätä jokaisessa vastauksessa. Kysymyksen numerolla kutsuttaessa se päivittää etenemisen. */
export function kirjaaAloitus(pelimuoto: MitattuPelimuoto, kohde?: string | null, { rinnakkain = false, kysymys, kysymyksia }: AloitusAsetukset = {}) {
  if (typeof window === "undefined") return;
  seuraavanAloitus(pelimuoto);
  const nyt = Date.now();
  const avain = rinnakkain ? rinnakkaisAvain(pelimuoto, kohde) : pelimuoto;
  const k = rinnakkain ? lueKierros(avain) : kaynnissa.get(avain);
  if (k && nyt - k.t < KIERROKSEN_ENIMMAISKESTO) {
    if (kysymys === undefined) return;
    if (k.kohde === (kohde ?? null) && kysymys > (k.n ?? 0)) {
      talletaKierros(avain, { ...k, n: kysymys, t: nyt }, rinnakkain);
      const paivitys = () => laheta({ p_kierros_id: k.id, p_kysymys: kysymys }, "rpc/kirjaa_eteneminen");
      void (k.luotu ? k.luotu.then(paivitys) : paivitys());
      return;
    }
    if (kysymys === 0 && k.n === 0 && k.kohde === (kohde ?? null)) return;
    /* Toinen visa tai sama visa alusta: edellinen jäi kesken, uusi kierros alkaa. */
  }
  const id = tunnus();
  const s = seurantaKentatLukematta();
  const luotu = laheta({
    tapahtuma: "aloitus", kierros_id: id, ...perusrivi(pelimuoto, kohde), ...s, laite: laite(),
    viimeisin_kysymys: kysymys ?? null, yhteensa: kysymyksia && kysymyksia > 0 && kysymyksia <= 1000 ? kysymyksia : null,
  });
  talletaKierros(avain, { id, t: nyt, kohde: kohde ?? null, n: kysymys, luotu }, rinnakkain);
}

/** Kierros pelattu loppuun. oikein/yhteensa valinnaisia (ei kaikissa peleissä mielekkäitä). */
export function kirjaaValmis(pelimuoto: MitattuPelimuoto, kohde?: string | null, tulos?: { oikein?: number | null; yhteensa?: number | null; entry?: string | null; referrer_host?: string | null; landing_path?: string | null }) {
  if (typeof window === "undefined") return;
  seuraavanValmis(pelimuoto);
  const rinnakkainen = rinnakkaisAvain(pelimuoto, kohde);
  /* Sama visa voi olla kesken sekä upotettuna että omalla sivullaan: valmistui se, jossa viimeksi vastattiin. */
  const r = lueKierros(rinnakkainen);
  const y = kaynnissa.get(pelimuoto);
  const upotettu = !!r && (!y || r.t >= y.t);
  const k = upotettu ? r : y;
  talletaKierros(upotettu ? rinnakkainen : pelimuoto, null, upotettu);
  const oikein = tulos?.oikein ?? null;
  const yhteensa = tulos?.yhteensa ?? null;
  void laheta({
    tapahtuma: "valmis",
    kierros_id: k?.id ?? tunnus(),
    ilman_aloitusta: !k,
    ...perusrivi(pelimuoto, kohde),
    laite: laite(),
    oikein: typeof oikein === "number" && oikein >= 0 && oikein <= 1000 ? Math.round(oikein) : null,
    yhteensa: typeof yhteensa === "number" && yhteensa > 0 && yhteensa <= 1000 ? Math.round(yhteensa) : null,
    entry: tulos?.entry ?? null,
    referrer_host: tulos?.referrer_host ?? null,
    landing_path: tulos?.landing_path ?? null,
  });
}

/** Lähdekentät aloitukselle ilman, että tn_last_entry tyhjenee (sen kuluttaa pelin oma tallennus lopussa). */
function seurantaKentatLukematta(): { entry: string | null; referrer_host: string | null; landing_path: string | null } {
  try {
    const viimeisin = sessionStorage.getItem("tn_last_entry");
    const k = seurantaKentat();
    if (viimeisin) sessionStorage.setItem("tn_last_entry", viimeisin);
    return k;
  } catch {
    return { entry: null, referrer_host: null, landing_path: null };
  }
}

/** Pelikerta-taulun rivistä pelimuoto ja kohde (lib/seuranta.ts lisaaPelirivi kutsuu tätä, joten jokainen peli, joka
 *  tallentaa tuloksensa lisaaPelirivillä, kirjaa valmiin ilman omaa muutosta). null = taulu ei ole pelikerta. */
export function pelimuotoRivista(taulu: string, rivi: Record<string, unknown>): { pelimuoto: string; kohde: string | null; oikein: number | null; yhteensa: number | null } | null {
  const n = (x: unknown) => (typeof x === "number" ? x : null);
  const s = (x: unknown) => (x === null || x === undefined ? null : String(x));
  switch (taulu) {
    case "quiz_plays":
      return { pelimuoto: "tietovisa", kohde: s(rivi.quiz_id), oikein: n(rivi.oikein), yhteensa: n(rivi.kysymyksia) };
    case "pelimuoto_pelit":
      return { pelimuoto: s(rivi.pelimuoto) ?? "pelimuoto", kohde: s(rivi.avain), oikein: n(rivi.oikein), yhteensa: n(rivi.yhteensa) };
    case "tupla_pelit":
      return { pelimuoto: "tupla", kohde: s(rivi.teema), oikein: n(rivi.oikein), yhteensa: null };
    case "vihjepeli_pelit":
      return { pelimuoto: rivi.aihe === "kelikamera" ? "kelikamera" : "mika_maa", kohde: s(rivi.kohde), oikein: rivi.oikein === true ? 1 : rivi.oikein === false ? 0 : null, yhteensa: 1 };
    case "rajanaapurit_pelit":
    case "kuntaliitos_pelit":
    case "junankuljettaja_pelit":
    case "vaalipiiriketju_pelit":
      return { pelimuoto: taulu.replace(/_pelit$/, ""), kohde: s(rivi.paivan_reitti ?? rivi.siemen), oikein: rivi.oikein === true ? 1 : rivi.oikein === false ? 0 : null, yhteensa: 1 };
    default:
      return null;
  }
}
