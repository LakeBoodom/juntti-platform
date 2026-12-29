// KUMPI?-PROMON VAIHTOEHTOJEN KUVAT (brief 27.12.2026 kohta 3), vain palvelimella. Järjestys: henkilön oma kuva, pelipaita
// seuran tai maan väreissä (ei logoja), kohteen oma kuva sivuston kopioista (laji, lippu, vaakuna), muuten tekstilaatta.
// Elokuvien ja sarjojen julisteita ei käytetä. Jos toiselta puuttuu kuva, molemmat ovat tekstilaattoja.
import kuntaAineisto from "../kuntaliitos/kunnat.json";
import maaAineisto from "../rajanaapurit/maat.json";
import { JK_TEAMS } from "@/lib/jaakiekko";
import { vaakunaKuva } from "@/lib/jarjesta/vaakunat";
import { haeKumpiData } from "@/lib/kumpi/data";
import type { KEnt, KumpiKysymys } from "@/lib/kumpi/tyypit";
import lajikuvat from "./lajikuvat.json";
import type { KumpiKohde } from "./tyypit";

/** Henkilökuvien yhteinen rajaus: kasvot ylhäällä. */
const KASVOT = "50% 18%";

const VALKOINEN = "#F4EFE1", MUSTA = "#1B1B1B", PUNAINEN = "#C8201E", SININEN = "#1D4FA8", LAIVASTO = "#16244A", KELTAINEN = "#FFD400", VIHREA = "#0E7A3B";
type Varit = [string, string];
/** Värien nimet kannan attribuutissa `colors` ("sininen, valkoinen"). */
const VARIT: Record<string, string> = {
  valkoinen: VALKOINEN, musta: MUSTA, punainen: PUNAINEN, sininen: SININEN, laivastonsininen: LAIVASTO, keltainen: KELTAINEN,
  kulta: "#D9A520", "vihreä": VIHREA, oranssi: "#F47B20", turkoosi: "#1FB5C9",
};
/** Maajoukkueen tai maan paita: runko ja raita. */
const MAAPAIDAT: Record<string, Varit> = {
  Alankomaat: ["#F47B20", VALKOINEN], Argentiina: ["#75AADB", VALKOINEN], Brasilia: [KELTAINEN, VIHREA], Egypti: [PUNAINEN, VALKOINEN], Englanti: [VALKOINEN, PUNAINEN],
  Espanja: [PUNAINEN, KELTAINEN], Etiopia: [VIHREA, KELTAINEN], "Iso-Britannia": [LAIVASTO, PUNAINEN], Italia: ["#1E63B8", VALKOINEN], "Itävalta": [PUNAINEN, VALKOINEN],
  Jamaika: [KELTAINEN, VIHREA], Kanada: [PUNAINEN, VALKOINEN], Kenia: [PUNAINEN, MUSTA], Monaco: [PUNAINEN, VALKOINEN], Neuvostoliitto: [PUNAINEN, KELTAINEN], Norja: [PUNAINEN, LAIVASTO], Portugali: [PUNAINEN, VIHREA], Puola: [VALKOINEN, PUNAINEN],
  Ranska: ["#21409A", VALKOINEN], Romania: [KELTAINEN, SININEN], Ruotsi: [KELTAINEN, SININEN], Saksa: [VALKOINEN, MUSTA], Suomi: [VALKOINEN, SININEN],
  Sveitsi: [PUNAINEN, VALKOINEN], "Venäjä": [PUNAINEN, SININEN], "Tšekki": [PUNAINEN, SININEN], "Tšekkoslovakia": [PUNAINEN, SININEN], Yhdysvallat: [LAIVASTO, PUNAINEN],
};
/** Kannasta puuttuva kansallisuus (ulkomaiset urheilijat). */
const KANSALLISUUS: Record<string, string> = {
  "Pelé": "Brasilia", Neymar: "Brasilia", "Ayrton Senna": "Brasilia", "Rubens Barrichello": "Brasilia", "Diego Maradona": "Argentiina", "Lionel Messi": "Argentiina",
  "Juan Manuel Fangio": "Argentiina", "Michael Owen": "Englanti", "Alan Shearer": "Englanti", "Thierry Henry": "Ranska", "Alain Prost": "Ranska",
  "Niki Lauda": "Itävalta", "Jackie Stewart": "Iso-Britannia", "Lewis Hamilton": "Iso-Britannia", "Michael Schumacher": "Saksa", "Sebastian Vettel": "Saksa",
  "Robin van Persie": "Alankomaat", "Max Verstappen": "Alankomaat", "Zlatan Ibrahimović": "Ruotsi", "Fernando Alonso": "Espanja",
  "Carlos Sainz Sr.": "Espanja", "Lando Norris": "Iso-Britannia", "Charles Leclerc": "Monaco", "Harry Kane": "Englanti", "Erling Haaland": "Norja", "Kylian Mbappé": "Ranska",
  "Mohamed Salah": "Egypti", "Cristiano Ronaldo": "Portugali", "Wayne Gretzky": "Kanada", "Mario Lemieux": "Kanada", "Connor McDavid": "Kanada", "Mark Messier": "Kanada",
  "Sidney Crosby": "Kanada", "Gordie Howe": "Kanada", "Auston Matthews": "Yhdysvallat", "Michael Jordan": "Yhdysvallat", "LeBron James": "Yhdysvallat", "Larry Bird": "Yhdysvallat",
  "Shaquille O'Neal": "Yhdysvallat", "Jaromír Jágr": "Tšekki", "Otakar Janecky": "Tšekki", "Aleksandr Ovetškin": "Venäjä",
};

const LIIGA = new Map(JK_TEAMS.map((t) => [t.name, t.varit]));
const LIPUT = new Map((maaAineisto.alueet as { k: string; n: string }[]).map((m) => [m.n, `/20/rajanaapurit/liput/${m.k.toLowerCase()}.webp`]));
const VAAKUNAT = new Map((kuntaAineisto.kunnat as { n: string; v: string }[]).map((k) => [k.n, k.v]));

function seuranPaita(nimi: string, liiga: boolean, varit?: string): Varit | null {
  const oma = liiga ? LIIGA.get(nimi) : undefined;
  if (oma) return oma;
  const [a, b = "valkoinen"] = (varit ?? "").split(",").map((v) => VARIT[v.trim()]).filter(Boolean);
  return a ? [a, b.startsWith("#") ? b : VALKOINEN] : null;
}

/** Pelaajan paita: seura, jossa hänellä on eniten Liiga-otteluita, muuten maajoukkueen paita. Kannassa
 *  kansallisuus puuttuu vain suomalaisilta pelaajilta. */
function pelaajanPaita(e: KEnt): Varit | null {
  const [seura] = [...e.seurat].sort((x, y) => (e.s[y]?.liiga_games ?? 0) - (e.s[x]?.liiga_games ?? 0)).filter((s) => LIIGA.has(s));
  return seura ? LIIGA.get(seura)! : MAAPAIDAT[e.t.nationality ?? "Suomi"] ?? null;
}

function kuvaksi(e: KEnt, henkilot: Map<string, string>, pelaajat: Map<string, KEnt>): Pick<KumpiKohde, "kuva" | "paita"> {
  const kasvot = e.kuva ?? (["player", "artist"].includes(e.kind) ? henkilot.get(e.nimi) : undefined);
  const tunnus = (src: string | null | undefined) => (src ? { kuva: { src, tunnus: true as const } } : {});
  const paita = (v: Varit | null | undefined) => ({ ...(kasvot && { kuva: { src: kasvot, pos: KASVOT } }), ...(v && { paita: v }) });
  switch (e.kind) {
    case "player": return paita(pelaajanPaita(e));
    case "team": return paita(seuranPaita(e.nimi, e.ryhma === "liiga", e.t.colors));
    case "person": return pelaajat.has(e.nimi) ? paita(pelaajanPaita(pelaajat.get(e.nimi)!)) : e.ala === "urheilu" ? paita(MAAPAIDAT[KANSALLISUUS[e.nimi] ?? e.t.nationality ?? (e.suomalainen ? "Suomi" : "")]) : paita(null);
    case "species": return e.nimi in lajikuvat ? { kuva: { src: lajikuvat[e.nimi as keyof typeof lajikuvat] } } : {};
    case "country": return tunnus(LIPUT.get(e.nimi));
    case "city": return tunnus(VAAKUNAT.get(e.nimi));
    case "region": return tunnus(vaakunaKuva(e.nimi));
    default: return paita(null);
  }
}

/** Nimi laatassa: "Queen: Don't Stop Me Now" → kappale isolla, esittäjä sen alla. */
function laatta(nimi: string, esittajalla: boolean): KumpiKohde {
  const i = esittajalla ? nimi.indexOf(": ") : -1;
  return i > 0 ? { nimi: nimi.slice(i + 2), lisa: nimi.slice(0, i) } : { nimi };
}

/** Parin vaihtoehdot kuvina tai tekstilaattoina. `seura` = seuran oma peli: molemmilla on sen paita (Heikki 27.12.2026). Visakysymyksellä ei ole kohteita kannassa, joten se on aina laattoina. */
export async function kumpiKohteet(q: KumpiKysymys, seura?: string): Promise<[KumpiKohde, KumpiKohde]> {
  const paita = seura && LIIGA.get(seura);
  if (paita) return [{ nimi: q.vaihtoehdot[0].nimi, paita }, { nimi: q.vaihtoehdot[1].nimi, paita }];
  const data = await haeKumpiData();
  const kohteet = new Map(data?.entities.map((e) => [e.id, e]));
  const pari = q.pari.split("|").slice(1).flatMap((id) => kohteet.get(id) ?? []);
  const henkilot = new Map(data?.entities.flatMap((e) => (e.kind === "person" && e.kuva ? [[e.nimi, e.kuva] as const] : [])));
  const pelaajat = new Map(data?.entities.flatMap((e) => (e.kind === "player" ? [[e.nimi, e] as const] : [])));
  const kuvat = q.vaihtoehdot.map((v) => {
    const e = pari.find((p) => p.id === v.id) ?? pari.find((p) => p.nimi === v.nimi);
    return e ? kuvaksi(e, henkilot, pelaajat) : {};
  });
  const [a, b] = q.vaihtoehdot;
  /* Molemmista kuva tai molemmista paita: valokuvan vierelle ei tule paitaa (brief kohta 3). */
  for (const laji of ["kuva", "paita"] as const) {
    if (kuvat[0][laji] && kuvat[1][laji]) return [{ nimi: a.nimi, [laji]: kuvat[0][laji] }, { nimi: b.nimi, [laji]: kuvat[1][laji] }];
  }
  const esittaja = pari.some((e) => e.kind === "song" || e.kind === "eurovision_entry");
  return [laatta(a.nimi, esittaja), laatta(b.nimi, esittaja)];
}

/** Yksittäisen kohteen kuva tunnisteesta (Yhdistä): valokuva, lippu tai vaakuna, ei paitaa eikä julistetta. */
export function entiteetinKuva(data: Awaited<ReturnType<typeof haeKumpiData>>): (id: string | null) => NonNullable<KumpiKohde["kuva"]> | null {
  const kohteet = new Map(data?.entities.map((e) => [e.id, e]));
  const henkilot = new Map(data?.entities.flatMap((e) => (e.kind === "person" && e.kuva ? [[e.nimi, e.kuva] as const] : [])));
  const pelaajat = new Map(data?.entities.flatMap((e) => (e.kind === "player" ? [[e.nimi, e] as const] : [])));
  return (id) => { const e = id && kohteet.get(id); return (e && kuvaksi(e, henkilot, pelaajat).kuva) || null; };
}
