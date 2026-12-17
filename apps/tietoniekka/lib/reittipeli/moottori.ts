// REITTIPELIEN MOOTTORI — Kuntaliitos (kunnat) ja Rajanaapurit (valtiot), 27.9.2026.
// Yhteinen reitin arvonta ja kartan rajaus palvelimella. Pelikohtainen aineisto on
// generoitu JSON (scripts/kuntaliitos-data.mjs, scripts/rajanaapurit-data.mjs), jossa jokaisella
// alueella on projisoitu karttapolku (d), nastan paikka (p) ja rajauslaatikko (b).
// Selaimelle lähtee vain yksi reitti ja sen alueen kartta.

import { satunnainen } from "@/lib/tuplaTaiKuitti";
import { KL_KUNTIA, pariAvain, type KlKunta, type KlReitti } from "@/lib/kuntaliitos";

type Laatikko = [number, number, number, number];
/** Pelin alue (kunta tai valtio). m = näkyvä ryhmä kortissa, r = valikon ryhmä (oletus m),
    rr = useampi ryhmä (mannertenväliset maat), s = karttasävy, a = pinta-ala (yksikkö²). */
export type RpAlue = { k: string; n: string; m: string; r?: string; rr?: string[]; v: string | null; p: [number, number]; b: Laatikko; d: string; s?: number; a?: number };
/** Kartan taustalle piirrettävä muu alue (esim. saarivaltio tai valtion kaukainen osa). */
export type RpTausta = { k: string; b: Laatikko; d: string; s: number };
export type RpData = { lahde: string; alueet: RpAlue[]; rajat: Array<[string, string, number, string]>; tausta?: RpTausta[] };

export type RpAsetukset = {
  /** Satunnaislukujen etuliite — muuttaminen vaihtaa kaikki reitit (myös päivän reitit). */
  nimi: string;
  /** Arvonnassa vain maarajat, joiden pituus on vähintään tämä (m). Tarkistus hyväksyy kaikki rajat. */
  arvontaMinM: number;
  /** Nastoille jätettävä reunatila ja kartan vähimmäiskoko aineiston yksiköissä. */
  minPad: number;
  minLeveys: number;
  minKorkeus: number;
  /** Aineiston napsautusruudukko (yksiköissä); iso alue karkeistetaan tätä karkeammaksi. */
  ruutu: number;
  /** Kartan tarkkuus: ruutuja kartan korkeudella (oletus 700). Pienempi = kevyempi sivu. */
  solut?: number;
  /** Valikon ryhmät järjestyksessä; oletus kaikki ryhmät aakkosjärjestyksessä. */
  ryhmat?: string[];
  /** Ryhmät, joista reittiä ei voi arpoa (esim. Ahvenanmaa). */
  eiValikkoon?: string[];
  /** Kartan kuvasuhde (leveys / korkeus), oletus 4 / 5 — sama kuin pelin .kl-kartta-alue CSS:ssä. */
  suhde?: number;
  /** Pikkualueiden katkoviivarengas: alue saa renkaan, jos se on kartalla alle rajaPx2 px²,
      kun kartan leveys on karttaPx (CD Rajanaapurit v0.2 3c: 70 px², mobiilikartta ~366 px). */
  pikkuRengas?: { karttaPx: number; rajaPx2: number; maxAla: number };
};


/** Pelilaudan kartan kuvasuhteet, joille polut riittävät: leveä puhelin ja korkea desktop-palsta. */
const PELIKARTTA_LEVEIN = 2.4;
const PELIKARTTA_KORKEIN = 1;

const tunnus = (m: string) => m.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/å/g, "a").replace(/[^a-z]+/g, "-");

function sekoita<T>(a: T[], r: () => number): T[] {
  const o = a.slice();
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [o[i], o[j]] = [o[j], o[i]];
  }
  return o;
}

/** Polku uudelleen karkeampaan ruudukkoon. Sama napsautus kaikille alueille → naapurien
    yhteiset reunat pysyvät identtisinä, eikä kartalle synny rakoja. */
function karkeista(d: string, g: number): string {
  const osat: string[] = [];
  for (const rengas of d.split("z")) {
    const m = rengas.match(/^M(-?\d+) (-?\d+)l?(.*)$/);
    if (!m) continue;
    let x = +m[1], y = +m[2];
    const pisteet: Array<[number, number]> = [[x, y]];
    const luvut = (m[3].match(/-?\d+/g) ?? []).map(Number);
    for (let i = 0; i + 1 < luvut.length; i += 2) pisteet.push([(x += luvut[i]), (y += luvut[i + 1])]);
    const p: Array<[number, number]> = [];
    for (const [px, py] of pisteet) {
      const q: [number, number] = [Math.round(px / g) * g, Math.round(py / g) * g];
      if (!p.length || p.at(-1)![0] !== q[0] || p.at(-1)![1] !== q[1]) p.push(q);
    }
    if (p.length > 1 && p[0][0] === p.at(-1)![0] && p[0][1] === p.at(-1)![1]) p.pop();
    if (p.length < 3) continue;
    osat.push(`M${p[0][0]} ${p[0][1]}l` + p.slice(1).map((q, i) => `${q[0] - p[i][0]} ${q[1] - p[i][1]}`).join(" ").replace(/ -/g, "-") + "z");
  }
  return osat.join("");
}

export function luoReittimoottori(data: RpData, a: RpAsetukset) {
  const ALUEET = data.alueet;
  const TAUSTA = data.tausta ?? [];
  const PER = new Map(ALUEET.map((k) => [k.k, k]));
  const ryhmat = (k: RpAlue) => k.rr ?? [k.r ?? k.m];
  const kuuluu = (k: string, ryhma: string | null) => ryhma != null && ryhmat(PER.get(k)!).includes(ryhma);
  const SUHDE = a.suhde ?? 4 / 5;

  const naapurit = new Map<string, Set<string>>(); // kaikki rajat (tarkistus)
  const arvonta = new Map<string, string[]>(); // selvät maarajat (arvonta)
  for (const [x0, y0, l, t] of data.rajat) {
    for (const [x, y] of [[x0, y0], [y0, x0]]) {
      if (!naapurit.has(x)) naapurit.set(x, new Set());
      naapurit.get(x)!.add(y);
      if (t === "maa" && l >= a.arvontaMinM) arvonta.set(x, [...(arvonta.get(x) ?? []), y]);
    }
  }
  const rajaa = (x: string, y: string) => naapurit.get(x)?.has(y) ?? false;
  const ALOITUS = ALUEET.map((k) => k.k).filter((k) => (arvonta.get(k)?.length ?? 0) > 0);

  /** Sävy: aineiston oma (valtiot) tai ryhmittäin niin, ettei naapuriryhmillä ole samaa (maakunnat). */
  const SAVY = (() => {
    const vierus = new Map<string, Set<string>>();
    for (const [x, y] of data.rajat) {
      const mx = PER.get(x)!.m, my = PER.get(y)!.m;
      if (mx === my) continue;
      for (const [p, q] of [[mx, my], [my, mx]]) vierus.set(p, (vierus.get(p) ?? new Set()).add(q));
    }
    const ryhmat = [...new Set(ALUEET.map((k) => k.m))].sort((p, q) => (vierus.get(q)?.size ?? 0) - (vierus.get(p)?.size ?? 0));
    const s = new Map<string, number>();
    for (const m of ryhmat) {
      const varatut = new Set([...(vierus.get(m) ?? [])].map((x) => s.get(x)));
      s.set(m, [0, 1, 2, 3, 4].find((i) => !varatut.has(i)) ?? 0);
    }
    return s;
  })();
  const savy = (k: RpAlue) => k.s ?? SAVY.get(k.m) ?? 0;

  /** Koko aineiston rajat: kartan näkymä pidetään niiden sisällä (ei tyhjää merta, kun reitti on reunalla). */
  const RAJAT: Laatikko = (() => {
    const b = [...ALUEET, ...TAUSTA].map((k) => k.b);
    return [Math.min(...b.map((x) => x[0])), Math.min(...b.map((x) => x[1])), Math.max(...b.map((x) => x[2])), Math.max(...b.map((x) => x[3]))];
  })();
  /** Näkymän keskipiste yhdellä akselilla: aineiston sisällä, jos mahtuu (muuten aineiston keskellä), mutta
      reitin pisteet (r0–r1) jäävät aina näkyviin. */
  const sovita = (c: number, koko: number, lo: number, hi: number, r0: number, r1: number) => {
    const k = koko >= hi - lo ? (lo + hi) / 2 : Math.min(Math.max(c, lo + koko / 2), hi - koko / 2);
    return Math.min(Math.max(k, r1 - koko / 2), r0 + koko / 2);
  };

  /** Montako järjestystä välialueille muodostaa katkeamattoman ketjun (päätepisteet kiinni). */
  function ratkaisuja(reitti: string[]): number {
    const alku = reitti[0], loppu = reitti.at(-1)!;
    let n = 0;
    const kay = (ed: string, jaljella: string[]) => {
      if (!jaljella.length) { if (rajaa(ed, loppu)) n++; return; }
      for (const x of jaljella) if (rajaa(ed, x)) kay(x, jaljella.filter((y) => y !== x));
    };
    kay(alku, reitti.slice(1, -1));
    return n;
  }

  const kaikkiRyhmat = [...new Set(ALUEET.flatMap(ryhmat))];
  const valikko = (a.ryhmat ?? kaikkiRyhmat.sort((p, q) => p.localeCompare(q, "fi")))
    .filter((m) => kaikkiRyhmat.includes(m) && !a.eiValikkoon?.includes(m))
    .map((nimi) => ({ nimi, tunnus: tunnus(nimi) }));

  /** Itseään välttävä kävely selviä maarajoja pitkin. Uusi alue ei saa rajautua aiempiin
      kuin edelliseen → reitistä muodostuu "käärme", jolla on tasan yksi oikea järjestys.
      Ryhmä valittuna: reitti alkaa ryhmästä ja suosii sen alueita, mutta saa ylittää rajan. */
  function kavele(r: () => number, valittu: string | null, tiukka = false): string[] | null {
    /* tiukka (Karttapelit 2.4): vain valitun ryhmän alueita, lähtö alueelta, jolla on ryhmän sisäinen naapuri. */
    const lahdot = valittu
      ? ALOITUS.filter((k) => kuuluu(k, valittu) && (!tiukka || (arvonta.get(k) ?? []).some((x) => kuuluu(x, valittu))))
      : ALOITUS;
    if (!lahdot.length) return null;
    const reitti = [lahdot[Math.floor(r() * lahdot.length)]];
    while (reitti.length < KL_KUNTIA) {
      const nyk = reitti.at(-1)!;
      const ehdokkaat = (arvonta.get(nyk) ?? []).filter((x) => (!tiukka || kuuluu(x, valittu)) && !reitti.includes(x) && !reitti.slice(0, -1).some((y) => rajaa(x, y)));
      if (!ehdokkaat.length) return null;
      const paino = (x: string) => (kuuluu(x, valittu) ? 6 : 1);
      let arpa = r() * ehdokkaat.reduce((s, x) => s + paino(x), 0);
      reitti.push(ehdokkaat.find((x) => (arpa -= paino(x)) < 0) ?? ehdokkaat.at(-1)!);
    }
    return reitti;
  }

  /** o: jakokuvan ja korttikuvien oma kuvasuhde ja vähimmäiskoko (app/og/reitti). */
  function kartta(reitti: RpAlue[], valittu: string | null, o: { suhde?: number; minLeveys?: number } = {}) {
    const suhde = o.suhde ?? SUHDE, minLeveys = o.minLeveys ?? a.minLeveys, minKorkeus = o.minLeveys ? o.minLeveys / suhde : a.minKorkeus;
    const xs = reitti.map((k) => k.p[0]), ys = reitti.map((k) => k.p[1]);
    let [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    // Reunoille tilaa päätepisteiden merkeille (tunnus + "Lähtö · nimi", 6c: ylä- tai alapuolella)
    const pad = Math.max(a.minPad, 0.2 * Math.max(x1 - x0, y1 - y0));
    const [rx0, ry0, rx1, ry1] = [x0 - pad * 0.6, y0 - pad * 0.6, x1 + pad * 0.6, y1 + pad * 0.6];
    [x0, y0, x1, y1] = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
    let w = Math.max(x1 - x0, minLeveys), h = Math.max(y1 - y0, minKorkeus);
    if (w / h > suhde) h = w / suhde;
    else w = h * suhde;
    const cx = sovita((x0 + x1) / 2, w, RAJAT[0], RAJAT[2], rx0, rx1);
    const cy = sovita((y0 + y1) / 2, h, RAJAT[1], RAJAT[3], ry0, ry1);
    const vb: Laatikko = [Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.round(h)];
    // Iso alue karkeistetaan näytön tarkkuuteen: ~700 ruutua kartan korkeudella.
    const g = Math.max(a.ruutu, Math.round(vb[3] / (a.solut ?? 700)));
    /* Pelilaudan rajaus (UX 2.11.2026): kartan kuvasuhde vaihtuu näytön mukaan (puhelimella leveä, desktopilla korkea).
       tiivis = reitti reunatiloineen ilman kuvasuhdetta, selain sovittaa sen näkyviin ja näyttää ympäriltä lisää karttaa.
       Polut lähetetään siksi leveimmän ja korkeimman näkymän alueelta. Kuvat (o) käyttävät omaa rajaustaan. */
    const minD = Math.min(a.minLeveys, a.minKorkeus);
    const tw = Math.max(x1 - x0, minD), th = Math.max(y1 - y0, minD * 0.55);
    const tcx = (x0 + x1) / 2, tcy = (y0 + y1) / 2;
    const tiivis: Laatikko = [Math.round(tcx - tw / 2), Math.round(tcy - th / 2), Math.round(tw), Math.round(th)];
    const uw = Math.max(tw, th * PELIKARTTA_LEVEIN), uh = Math.max(th, tw / PELIKARTTA_KORKEIN);
    const ala: Laatikko = o.suhde
      ? [vb[0], vb[1], vb[0] + vb[2], vb[1] + vb[3]]
      : [Math.min(vb[0], tcx - uw / 2), Math.min(vb[1], tcy - uh / 2), Math.max(vb[0] + vb[2], tcx + uw / 2), Math.max(vb[1] + vb[3], tcy + uh / 2)];
    const nakyy = (b: Laatikko) => b[2] >= ala[0] && b[0] <= ala[2] && b[3] >= ala[1] && b[1] <= ala[3];
    const polku = (d: string) => (g > a.ruutu ? karkeista(d, g) : d);
    const alueet: KlReitti["kartta"]["alueet"] = [
      ...TAUSTA.filter((t) => nakyy(t.b)).map((t) => ({ k: t.k, d: polku(t.d), s: t.s, t: true as const, ...(valittu ? { u: true } : {}) })),
      ...ALUEET.filter((k) => nakyy(k.b)).map((k) => ({ k: k.k, d: polku(k.d), s: savy(k), ...(valittu && !kuuluu(k.k, valittu) ? { u: true } : {}) })),
    ];
    // Pikkualueet (Liechtenstein, Andorra, Gambia) löytyvät kartalta katkoviivarenkaan avulla.
    const px = a.pikkuRengas ? a.pikkuRengas.karttaPx / vb[2] : 0;
    const renkaat = a.pikkuRengas
      ? ALUEET.filter((k) => k.a != null && k.a < a.pikkuRengas!.maxAla && k.a * px * px < a.pikkuRengas!.rajaPx2 && k.p[0] > ala[0] && k.p[0] < ala[2] && k.p[1] > ala[1] && k.p[1] < ala[3])
          .map((k) => ({ x: Math.round(((k.p[0] - vb[0]) / vb[2]) * 1000) / 10, y: Math.round(((k.p[1] - vb[1]) / vb[3]) * 1000) / 10, ...(valittu && !kuuluu(k.k, valittu) ? { u: true } : {}) }))
      : [];
    return { viewBox: vb, tiivis, alueet, renkaat };
  }

  function arvoReitti(siemen: string, valittu: string | null = null): KlReitti | null {
    const r = satunnainen(`${a.nimi}:${valittu ?? ""}:${siemen}`);
    // Ryhmän kanssa otetaan 40 kelvollisesta ehdokkaasta se, jossa on eniten ryhmän omia
    // alueita (tutuimmat); ilman ryhmää ensimmäinen kelvollinen.
    const tavoite = valittu ? 40 : 1;
    const omia = (x: string[]) => x.filter((k) => kuuluu(k, valittu)).length;
    let reitti: string[] | null = null;
    let loydetty = 0;
    for (let i = 0; i < 2000 && loydetty < tavoite; i++) {
      const ehdokas = kavele(r, valittu);
      if (!ehdokas || ratkaisuja(ehdokas) !== 1) continue;
      loydetty++;
      if (!reitti || omia(ehdokas) > omia(reitti)) reitti = ehdokas;
    }
    if (!reitti) return null;
    return rakenna(reitti, siemen, valittu, r);
  }

  /** Kiinteä reitti (viikon reitti, lib/reittipeli/viikonReitit.ts; haastelinkki): alueet oikeassa järjestyksessä.
      Hylätään, jos jokin pari ei rajaudu tai välialueille on useampi kuin yksi oikea järjestys. ryhma = valittu alue
      (haastelinkin ?maakunta=/?maanosa=/?alue=): kartta himmentää muut kuten arvotulla aluereitillä. */
  function reittiAlueista(ids: string[], siemen: string, ryhma: string | null = null): KlReitti | null {
    if (ids.length !== KL_KUNTIA || ids.some((k) => !PER.has(k))) return null;
    if (ids.slice(1).some((k, i) => !rajaa(ids[i], k)) || ratkaisuja(ids) !== 1) return null;
    return rakenna(ids, siemen, ryhma, satunnainen(`${a.nimi}:kiintea:${siemen}`));
  }

  /** Haastelinkin reitti: lähtö, maali ja välialueet ilman järjestystä (lib/reittipeli/haaste.ts). Oikea järjestys on
      yksikäsitteinen, joten se ratkaistaan tässä; muuten null. */
  function jarjestaReitti(alku: string, loppu: string, valit: string[]): string[] | null {
    if (![alku, loppu, ...valit].every((k) => PER.has(k))) return null;
    const loydetyt: string[][] = [];
    const kay = (polku: string[], jaljella: string[]) => {
      if (loydetyt.length > 1) return;
      const ed = polku.at(-1)!;
      if (!jaljella.length) { if (rajaa(ed, loppu)) loydetyt.push([...polku, loppu]); return; }
      for (const x of jaljella) if (rajaa(ed, x)) kay([...polku, x], jaljella.filter((y) => y !== x));
    };
    kay([alku], valit);
    return loydetyt.length === 1 ? loydetyt[0] : null;
  }

  /** Uusi reitti valitulta alueelta (Karttapelit 2.4, Heikki 17.12.2026): ensin kokonaan alueen sisällä kulkeva reitti;
      jos sellaista ei löydy, kuten ennen (lähtö alueelta, alueen alueet painotettuina, raja saa ylittyä). Palauttaa
      alueet oikeassa järjestyksessä; pelattava reitti rakennetaan haastelinkistä (reittiAlueista), joten tämä logiikka
      saa muuttua ilman, että jaetut linkit muuttuvat. */
  function arvoUusiReitti(siemen: string, valittu: string | null): string[] | null {
    if (valittu) {
      const r = satunnainen(`${a.nimi}:tiukka:${valittu}:${siemen}`);
      for (let i = 0; i < 3000; i++) {
        const ehdokas = kavele(r, valittu, true);
        if (ehdokas && ratkaisuja(ehdokas) === 1) return ehdokas;
      }
    }
    return arvoReitti(siemen, valittu)?.ratkaisu.map((k) => k.k) ?? null;
  }

  function rakenna(reitti: string[], siemen: string, valittu: string | null, r: () => number): KlReitti {
    const alueet = reitti.map((k) => PER.get(k)!);

    // Lähtöjärjestys: välialueet sekaisin niin, että oikeita pareja on korkeintaan kaksi.
    const keski = reitti.slice(1, -1);
    let alku = reitti;
    for (let i = 0; i < 50; i++) {
      const ehdokas = [reitti[0], ...sekoita(keski, r), reitti.at(-1)!];
      const oikein = ehdokas.slice(1).filter((k, j) => rajaa(ehdokas[j], k)).length;
      alku = ehdokas;
      if (oikein <= 2) break;
    }

    const rajat: string[] = [];
    for (const x of reitti) for (const y of reitti) if (x < y && rajaa(x, y)) rajat.push(pariAvain(x, y));

    const { viewBox, tiivis, alueet: karttaAlueet, renkaat } = kartta(alueet, valittu);
    const [vx, vy, vw, vh] = viewBox;
    const ratkaisu: KlKunta[] = alueet.map((k) => ({
      k: k.k, n: k.n, m: k.m, v: k.v,
      x: Math.round(((k.p[0] - vx) / vw) * 1000) / 10,
      y: Math.round(((k.p[1] - vy) / vh) * 1000) / 10,
    }));
    return { siemen, maakunta: valittu, ratkaisu, alku, rajat, kartta: { viewBox: viewBox.join(" "), tiivis: tiivis.join(" "), alueet: karttaAlueet, ...(renkaat.length ? { renkaat } : {}) } };
  }

  /** Reitin kartta kuvaksi (jakokortti 7b, Seuraava peli -kortit 7d): reitin alueet oikeassa järjestyksessä,
      oma kuvasuhde; pisteet prosentteina kuten pelissä. */
  function kuvakartta(ids: string[], ryhma: string | null, o: { suhde: number; minLeveys?: number }) {
    const alueet = ids.map((k) => PER.get(k)!);
    const k = kartta(alueet, ryhma, o);
    const [vx, vy, vw, vh] = k.viewBox;
    return {
      viewBox: k.viewBox, alueet: k.alueet,
      pisteet: alueet.map((x) => ({ k: x.k, n: x.n, v: x.v, x: ((x.p[0] - vx) / vw) * 100, y: ((x.p[1] - vy) / vh) * 100 })),
    };
  }

  /** Kartta mielivaltaisille pisteille (Junankuljettaja 20.11.2026: asemat aineiston koordinaateissa). Rajaus ja
      alueet kuten reitillä; pisteet prosentteina kartan näkymästä (viewBox) kuten KlKunta.x/y. */
  function karttaPisteista(pisteet: Array<[number, number]>) {
    const k = kartta(pisteet.map((p) => ({ p }) as RpAlue), null);
    const [vx, vy, vw, vh] = k.viewBox;
    return {
      kartta: { viewBox: k.viewBox.join(" "), tiivis: k.tiivis.join(" "), alueet: k.alueet },
      pisteet: pisteet.map(([x, y]) => ({ x: Math.round(((x - vx) / vw) * 1000) / 10, y: Math.round(((y - vy) / vh) * 1000) / 10 })),
    };
  }

  /** Reiteille pääsevät alueet (pitkä maaraja naapuriin, ei valikon ulkopuolisesta ryhmästä): hero-luku. */
  const PELATTAVIA = ALOITUS.filter((k) => !ryhmat(PER.get(k)!).some((m) => a.eiValikkoon?.includes(m))).length;

  return {
    arvoReitti,
    arvoUusiReitti,
    jarjestaReitti,
    reittiAlueista,
    kuvakartta,
    karttaPisteista,
    pelattavia: PELATTAVIA,
    valikko,
    ryhmaTunnuksella: (t: string | null | undefined) => valikko.find((m) => m.tunnus === t) ?? null,
    lahde: data.lahde,
  };
}
