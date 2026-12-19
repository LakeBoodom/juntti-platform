"use client";
// KAHVITAUKO 1.1 — adminin näkymän vuorovaikutteinen osa.
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle, Ban, Check, CheckCircle2, ChevronDown, Clock, ExternalLink, Eye, Lock, OctagonAlert, Pause, Play,
  Send, ShieldCheck, Unlock, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EhdotusRivi, KahvitaukoNakyma as Data, ValmiusPaiva } from "@/lib/kahvitauko";
import {
  asetaKorvaustenEsto, asetaLukitus, asetaUutisajo, hyvaksyValitut, kuittaaHalytys, vieEhdotus, type EraTulos,
} from "./actions";

type Tulos = { ok: true } | { ok: false; error: string };

const VP = ["su", "ma", "ti", "ke", "to", "pe", "la"];
const pvmT = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${VP[d.getUTCDay()]} ${d.getUTCDate()}.${d.getUTCMonth() + 1}.`;
};
const kello = (iso: string | null) => (iso ? new Intl.DateTimeFormat("fi-FI", {
  timeZone: "Europe/Helsinki", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit",
}).format(new Date(iso)) : "–");
const usd = (x: number | null | undefined) => (x == null ? "tuntematon" : `${x.toFixed(x < 1 ? 4 : 2).replace(".", ",")} $`);

const AJON_TILA: Record<string, { nimi: string; vari: string }> = {
  kaynnissa: { nimi: "Käynnissä", vari: "bg-sky-100 text-sky-900" },
  valmis: { nimi: "Valmis", vari: "bg-emerald-100 text-emerald-900" },
  epaonnistui: { nimi: "Epäonnistui", vari: "bg-red-100 text-red-900" },
  pysaytetty: { nimi: "Pysäytetty", vari: "bg-zinc-200 text-zinc-900" },
  kulukatto: { nimi: "Kulukatto", vari: "bg-amber-100 text-amber-900" },
  ohitettu: { nimi: "Ohitettu", vari: "bg-zinc-100 text-zinc-800" },
};
const AJON_TYYPPI: Record<string, string> = { uutisajo: "Uutisajo", varmistus: "Iltavarmistus", valinta: "Valinta", varapainos: "Varapainos" };
const KYTKIN_NIMI: Record<string, string> = {
  nakyvyys: "Pilotin näkyvyys", uutisajo: "Uutisajo", automaattivalinta: "Automaattinen valinta", etusivun_nosto: "Etusivun nosto",
};
const EHDOTUKSEN_TILA: Record<string, string> = { ehdotus: "Ehdotus", hylatty: "Hylätty", valittu: "Automaatin valinta", viety: "Viety", vanhentunut: "Vanhentunut" };
const YHDISTELMA: Record<string, string> = { alkuperainen: "Alkuperäinen (0 vaihtoa)", vaihto1: "Vaihto 1", vaihto2: "Vaihto 2", molemmat: "Molemmat" };

function Merkki({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${className}`}>{children}</span>;
}

function Kortti({ otsikko, ikoni, children, className = "" }: { otsikko: string; ikoni?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border p-4 ${className}`}>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">{ikoni}{otsikko}</h2>
      {children}
    </section>
  );
}

export function KahvitaukoNakyma({ data }: { data: Data }) {
  const router = useRouter();
  const [kesken, aloita] = useTransition();
  const [virhe, setVirhe] = useState<string | null>(null);
  const [valitut, setValitut] = useState<Set<string>>(new Set());
  const [eraTulos, setEraTulos] = useState<EraTulos[] | null>(null);

  const aja = (f: () => Promise<Tulos>) => aloita(async () => {
    setVirhe(null);
    const r = await f();
    if (!r.ok) setVirhe(r.error);
    router.refresh();
  });

  const PILOTIN_ALKU = data.pilotinAlku;
  const uutisajo = data.kytkimet.find((k) => k.avain === "uutisajo")!;
  const valittavat = data.paivat.filter((p) => p.olemassa && p.tila === "luonnos");
  const vaihda = (pvm: string) => setValitut((s) => { const n = new Set(s); if (n.has(pvm)) n.delete(pvm); else n.add(pvm); return n; });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Kahvitauko</h1>
          <p className="text-sm text-muted-foreground">Toimitus ja pilotin valmius · tänään {pvmT(data.tanaan)}</p>
        </div>
        <nav aria-label="Jakso" className="flex flex-wrap gap-2 text-sm">
          <Link href="/kahvitauko" className={`rounded-md px-3 py-1.5 ${data.alku !== PILOTIN_ALKU ? "bg-foreground text-background" : "border hover:bg-muted"}`}>Seuraavat 14 päivää</Link>
          <Link href={`/kahvitauko?alku=${PILOTIN_ALKU}`} className={`rounded-md px-3 py-1.5 ${data.alku === PILOTIN_ALKU ? "bg-foreground text-background" : "border hover:bg-muted"}`}>Pilotti 24.12.–6.1.</Link>
        </nav>
      </div>

      {virhe && <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{virhe}</p>}

      {/* ── Hälytykset ── */}
      {data.halytykset.length > 0 && (
        <section aria-label="Hälytykset" className="space-y-2">
          {data.halytykset.map((h, i) => (
            <div key={h.id ?? `johdettu-${i}`} role="alert"
              className={`flex flex-wrap items-start gap-3 rounded-lg border px-4 py-3 ${h.taso === "kriittinen" ? "border-red-300 bg-red-50 text-red-900" : "border-amber-300 bg-amber-50 text-amber-900"}`}>
              {h.taso === "kriittinen" ? <OctagonAlert className="mt-0.5 h-5 w-5 shrink-0" /> : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{h.otsikko} · {pvmT(h.pvm)}</p>
                <p className="text-sm">{h.viesti}</p>
              </div>
              {h.id != null && (
                <Button size="sm" variant="outline" disabled={kesken} onClick={() => aja(() => kuittaaHalytys(h.id!))}>Kuittaa</Button>
              )}
            </div>
          ))}
        </section>
      )}

      {/* ── Yhteenveto ── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Huominen p={data.huominen} />
        <ViimeisinAjo ajo={data.viimeisinAjo} />
        <KulutKortti k={data.kulut} />
        <Kortti otsikko="Kytkimet" ikoni={<ShieldCheck className="h-4 w-4" />}>
          <div className="mb-3 flex items-center justify-between gap-2 rounded-md border p-2">
            <div>
              <p className="text-sm font-medium">Uutisajo</p>
              <p className="text-xs text-muted-foreground">{uutisajo.paalla ? "Käynnissä" : "Pysäytetty"}{uutisajo.muuttaja ? ` · ${uutisajo.muuttaja}` : ""}</p>
            </div>
            {uutisajo.paalla ? (
              <Button size="sm" variant="destructive" disabled={kesken} onClick={() => aja(() => asetaUutisajo(false))}><Pause /> Pysäytä</Button>
            ) : (
              <Button size="sm" variant="outline" disabled={kesken} onClick={() => aja(() => asetaUutisajo(true))}><Play /> Käynnistä</Button>
            )}
          </div>
          <ul className="space-y-1 text-sm">
            {data.kytkimet.filter((k) => k.avain !== "uutisajo").map((k) => (
              <li key={k.avain} className="flex items-center justify-between gap-2">
                <span>{KYTKIN_NIMI[k.avain]}</span>
                <Merkki className={k.paalla ? "bg-emerald-100 text-emerald-900" : "bg-zinc-100 text-zinc-700"}>{k.paalla ? "Päällä" : "Pois"}</Merkki>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">Muut kytkimet muutetaan erillisellä julkaisupäätöksellä.</p>
        </Kortti>
      </div>

      {/* ── Valmius ── */}
      <section className="rounded-lg border">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
          <h2 className="text-sm font-semibold">Valmius {pvmT(data.paivat[0].pvm)}–{pvmT(data.paivat[13].pvm)}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="ghost" disabled={!valittavat.length}
              onClick={() => setValitut(valitut.size ? new Set() : new Set(valittavat.map((p) => p.pvm)))}>
              {valitut.size ? "Poista valinnat" : "Valitse kaikki luonnokset"}
            </Button>
            <Button size="sm" disabled={kesken || !valitut.size} onClick={() => aloita(async () => {
              setVirhe(null);
              setEraTulos(await hyvaksyValitut([...valitut]));
              setValitut(new Set());
              router.refresh();
            })}><Check /> Hyväksy valitut ({valitut.size})</Button>
          </div>
        </div>
        {eraTulos && (
          <ul aria-live="polite" className="space-y-1 border-b bg-muted/40 p-4 text-sm">
            {eraTulos.map((t) => (
              <li key={t.pvm} className="flex gap-2">
                {t.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />}
                <span><b>{pvmT(t.pvm)}</b> {t.viesti}</span>
              </li>
            ))}
          </ul>
        )}
        <ul className="divide-y">
          {data.paivat.map((p) => (
            <ValmiusRivi key={p.pvm} p={p} valittu={valitut.has(p.pvm)} onValitse={() => vaihda(p.pvm)} kesken={kesken}
              onEsto={(esto) => aja(() => asetaKorvaustenEsto(p.pvm, esto))}
              onLukitus={(nro, l) => aja(() => asetaLukitus(p.pvm, nro, l))} />
          ))}
        </ul>
      </section>

      {/* ── Ehdotukset ── */}
      <Ehdotukset data={data} kesken={kesken} onVie={(id) => aja(() => vieEhdotus(id))} onLukitus={(nro, l) => aja(() => asetaLukitus(data.ehdotusPvm, nro, l))} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Kortti otsikko="Lukitut kohdat" ikoni={<Lock className="h-4 w-4" />}>
          {data.lukitut.length ? (
            <ul className="space-y-2 text-sm">
              {data.lukitut.map((l) => (
                <li key={`${l.pvm}-${l.nro}`} className="flex items-center justify-between gap-2">
                  <span><b>{pvmT(l.pvm)}</b> kysymys {l.nro}{l.aihe ? ` · ${l.aihe}` : ""}</span>
                  <Button size="sm" variant="outline" disabled={kesken} onClick={() => aja(() => asetaLukitus(l.pvm, l.nro, false))}><Unlock /> Avaa</Button>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted-foreground">Ei lukittuja kohtia.</p>}
        </Kortti>
        <Ajoloki ajot={data.ajot} />
      </div>
    </div>
  );
}

// ── Yhteenvetokortit ─────────────────────────────────────────────────────────────────────────────────────────────────

function Huominen({ p }: { p: ValmiusPaiva }) {
  const valmis = p.tila === "julkaistu" && p.tarkistettu === 7 && !!p.painos;
  return (
    <Kortti otsikko={`Huomisen varapainos · ${pvmT(p.pvm)}`} ikoni={valmis ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertTriangle className="h-4 w-4 text-amber-600" />}
      className={valmis ? "" : "border-amber-300"}>
      <p className={`text-lg font-semibold ${valmis ? "text-emerald-700" : "text-amber-700"}`}>{valmis ? "Valmis" : !p.olemassa ? "Päivä puuttuu" : "Ei valmis"}</p>
      <ul className="mt-1 space-y-0.5 text-sm">
        <li>Hyväksytty: {p.tila === "julkaistu" ? "kyllä" : "ei"}</li>
        <li>Tarkistettu: {p.tarkistettu}/7</li>
        <li>Painos: {p.painos ? <code className="text-xs">{p.painos.slice(0, 8)}</code> : "–"}</li>
      </ul>
      {p.olemassa && <Link href={`/paivan-visa/paiva/${p.pvm}`} className="mt-2 inline-block text-sm underline">Avaa päivä</Link>}
    </Kortti>
  );
}

function ViimeisinAjo({ ajo }: { ajo: Data["viimeisinAjo"] }) {
  if (!ajo) return <Kortti otsikko="Viimeisin uutisajo" ikoni={<Clock className="h-4 w-4" />}><p className="text-sm text-muted-foreground">Ei ajoja.</p></Kortti>;
  const t = AJON_TILA[ajo.tila];
  const tiedot = ajo.tiedot as { valittu?: string };
  return (
    <Kortti otsikko="Viimeisin uutisajo" ikoni={<Clock className="h-4 w-4" />}>
      <div className="flex flex-wrap items-center gap-2">
        <Merkki className={t.vari}>{t.nimi}</Merkki>
        <span className="text-sm">{pvmT(ajo.pvm)} · {kello(ajo.alkoi)}</span>
      </div>
      <ul className="mt-2 space-y-0.5 text-sm">
        <li>Aineisto: {ajo.aineisto === "tallennettu" ? "tallennettu" : "elävä"} · malli: {ajo.malli ?? "ei kutsuja"}</li>
        <li>Kutsuja {ajo.kutsuja} · hakuja {ajo.hakuja} · {ajo.kesto_ms ?? 0} ms</li>
        {tiedot.valittu && <li>Valinta: {YHDISTELMA[tiedot.valittu] ?? tiedot.valittu}</li>}
      </ul>
      {ajo.virhe && <p className="mt-2 rounded bg-muted px-2 py-1 text-xs">{ajo.virhe}</p>}
    </Kortti>
  );
}

function Mittari({ nimi, arvo, katto }: { nimi: string; arvo: number | null; katto: number }) {
  const osuus = arvo == null ? 0 : Math.min(1, arvo / katto);
  return (
    <div>
      <div className="flex justify-between text-sm"><span>{nimi}</span><span className="tabular-nums">{usd(arvo)} / {usd(katto)}</span></div>
      <div className="mt-1 h-1.5 overflow-hidden rounded bg-muted" aria-hidden="true">
        <div className={`h-full origin-left ${osuus > 0.8 ? "bg-red-500" : "bg-emerald-500"}`} style={{ transform: `scaleX(${osuus})` }} />
      </div>
    </div>
  );
}

function KulutKortti({ k }: { k: Data["kulut"] }) {
  return (
    <Kortti otsikko="Kulut" ikoni={<span aria-hidden="true" className="text-xs font-bold">$</span>}>
      <div className="space-y-2">
        <Mittari nimi="Viimeisin ajo" arvo={k.viimeisinAjo} katto={k.katto.ajoUsd} />
        <Mittari nimi={`Päivä ${pvmT(k.paiva.pvm)}`} arvo={k.paiva.usd} katto={k.katto.paivaUsd} />
        <Mittari nimi={`Kuukausi ${Number(k.kuukausi.kk.slice(5))}/${k.kuukausi.kk.slice(0, 4)}`} arvo={k.kuukausi.usd} katto={k.katto.kuukausiUsd} />
        <Mittari nimi="Pilotti 24.12.–6.1." arvo={k.pilotti} katto={k.katto.pilottiUsd} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Hinnasto {new Date(`${k.hintatietoPvm}T12:00:00Z`).toLocaleDateString("fi-FI")} · enintään {k.katto.kutsujaAjossa} kutsua ajossa, {k.katto.ehdokkaitaPaikalle} ehdokas paikkaa kohden
        {k.tuntemattomia > 0 && <> · <b>{k.tuntemattomia} ajoa tuntemattomalla kululla</b></>}
      </p>
    </Kortti>
  );
}

// ── Valmiusrivi ──────────────────────────────────────────────────────────────────────────────────────────────────────

const RUUTU = { tarkistettu: "bg-emerald-500", luonnos: "bg-amber-400", tyhja: "bg-zinc-200" } as const;

function ValmiusRivi({ p, valittu, onValitse, kesken, onEsto, onLukitus }: {
  p: ValmiusPaiva; valittu: boolean; onValitse: () => void; kesken: boolean;
  onEsto: (esto: boolean) => void; onLukitus: (nro: number, lukittu: boolean) => void;
}) {
  const [auki, setAuki] = useState(false);
  const julkaistu = p.tila === "julkaistu";
  const lukittuja = p.kysymykset.filter((k) => k.lukittu).length;
  return (
    <li className="p-3 sm:px-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <label className="flex min-h-[44px] min-w-[44px] items-center justify-center">
          <input type="checkbox" className="h-4 w-4" checked={valittu} disabled={!p.olemassa || julkaistu} onChange={onValitse}
            aria-label={`Valitse ${pvmT(p.pvm)} hyväksyttäväksi`} />
        </label>
        <Link href={`/paivan-visa/paiva/${p.pvm}`} className="w-20 font-semibold hover:underline">{pvmT(p.pvm)}</Link>
        {!p.olemassa ? <Merkki className="bg-zinc-100 text-zinc-700">Valmisteltava</Merkki>
          : julkaistu ? <Merkki className="bg-sky-100 text-sky-900"><Check className="h-3 w-3" /> Hyväksytty</Merkki>
            : <Merkki className="bg-amber-100 text-amber-900">Luonnos</Merkki>}
        {p.olemassa && (
          <span className="flex items-center gap-1.5 text-sm tabular-nums" title={`Tarkistettu ${p.tarkistettu}/7`}>
            <span className="flex gap-0.5" aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => {
                const k = p.kysymykset.find((x) => x.nro === i + 1);
                return <span key={i} className={`h-3 w-2 rounded-sm ${RUUTU[k?.tila ?? "tyhja"]} ${k?.lukittu ? "ring-1 ring-foreground" : ""}`} />;
              })}
            </span>
            {p.tarkistettu}/7
          </span>
        )}
        {p.olemassa && (
          <span className={`text-xs ${p.kohdistus.tila === "virhe" ? "text-red-700" : "text-muted-foreground"}`}>
            Kohdistus: {p.kohdistus.teksti}
          </span>
        )}
        {p.painos && <code className="text-xs text-muted-foreground" title={p.painos}>painos {p.painos.slice(0, 8)}</code>}
        {p.korvaukset_estetty && <Merkki className="bg-zinc-800 text-white"><Ban className="h-3 w-3" /> Korvaukset estetty</Merkki>}
        {lukittuja > 0 && <Merkki className="bg-zinc-100 text-zinc-800"><Lock className="h-3 w-3" /> {lukittuja} lukittu</Merkki>}
        {p.olemassa && !julkaistu && p.estot.length > 0 && (
          <span className="text-xs text-muted-foreground" title={p.estot.join("\n")}>{p.estot.length} estettä hyväksynnälle</span>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {p.esikatselu && (
            <a href={p.esikatselu} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs hover:bg-muted">
              <Eye className="h-3.5 w-3.5" /> Esikatselu
            </a>
          )}
          {p.olemassa && !julkaistu && (
            <Button size="sm" variant="outline" disabled={kesken} onClick={() => onEsto(!p.korvaukset_estetty)}>
              {p.korvaukset_estetty ? "Salli korvaukset" : "Estä korvaukset"}
            </Button>
          )}
          {p.olemassa && (
            <Button size="sm" variant="ghost" aria-expanded={auki} onClick={() => setAuki(!auki)}>
              Kysymykset <ChevronDown className={auki ? "rotate-180" : ""} />
            </Button>
          )}
        </div>
      </div>
      {auki && (
        <ol className="mt-2 space-y-1 border-l-2 pl-3 text-sm sm:ml-[3.25rem]">
          {p.kysymykset.map((k) => (
            <li key={k.nro} className="flex flex-wrap items-center gap-2">
              <span className="w-5 font-semibold tabular-nums">{k.nro}</span>
              <span className="min-w-0 flex-1 truncate">{k.aihe ?? "–"}{k.kysymys ? ` · ${k.kysymys}` : ""}</span>
              {!julkaistu && (
                <Button size="sm" variant="ghost" disabled={kesken} onClick={() => onLukitus(k.nro, !k.lukittu)}
                  aria-label={`${k.lukittu ? "Avaa" : "Lukitse"} kysymys ${k.nro}`}>
                  {k.lukittu ? <><Unlock /> Avaa</> : <><Lock /> Lukitse</>}
                </Button>
              )}
              {julkaistu && k.lukittu && <Lock className="h-3.5 w-3.5" aria-label="Lukittu" />}
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}

// ── Ehdotukset ───────────────────────────────────────────────────────────────────────────────────────────────────────

type Sisalto = { aihe?: string | null; juonto?: string | null; kysymys?: string | null; vaihtoehdot?: string[] | null; oikea?: number | null; selitys?: string | null; lahde_nimi?: string | null; lahde_url?: string | null };

function KysymysTeksti({ s, vertaa }: { s: Sisalto; vertaa?: Sisalto }) {
  const muuttui = (a: keyof Sisalto) => vertaa && JSON.stringify(vertaa[a] ?? null) !== JSON.stringify(s[a] ?? null);
  const kor = (a: keyof Sisalto) => (muuttui(a) ? "bg-amber-50" : "");
  return (
    <div className="space-y-1.5 text-sm">
      {s.aihe && <p className={`text-xs uppercase tracking-wide text-muted-foreground ${kor("aihe")}`}>{s.aihe}</p>}
      {s.juonto && <p className={`italic ${kor("juonto")}`}>{s.juonto}</p>}
      <p className={`font-medium ${kor("kysymys")}`}>{s.kysymys ?? "–"}</p>
      <div className="flex flex-wrap gap-1.5">
        {(s.vaihtoehdot ?? []).map((v, i) => (
          <span key={i} className={`rounded border px-2 py-0.5 ${s.oikea === i ? "border-emerald-500 bg-emerald-50 font-semibold text-emerald-900" : ""}`}>{v}</span>
        ))}
      </div>
      {s.selitys && <p className={`text-muted-foreground ${kor("selitys")}`}>{s.selitys}</p>}
      <p className="text-xs">Lähde: {s.lahde_url ? <a href={s.lahde_url} target="_blank" rel="noreferrer" className="underline">{s.lahde_nimi ?? s.lahde_url}</a> : s.lahde_nimi ?? "–"}</p>
    </div>
  );
}

function Lahteet({ e }: { e: EhdotusRivi }) {
  if (!e.lahteet.length) return null;
  return (
    <details className="rounded-md border p-2 text-sm">
      <summary className="cursor-pointer font-medium">Lähteet ({e.lahteet.length}) · {e.riippumattomia} riippumatonta vahvistusta</summary>
      <ul className="mt-2 space-y-2">
        {e.lahteet.map((l, i) => (
          <li key={i} className="rounded bg-muted/50 p-2">
            <p className="flex flex-wrap items-center gap-2">
              <a href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium underline">{l.nimi}<ExternalLink className="h-3 w-3" /></a>
              {l.ensisijainen && <Merkki className="bg-sky-100 text-sky-900">Ensisijainen</Merkki>}
              {l.tila && <Merkki className="bg-zinc-100 text-zinc-800">{l.tila}</Merkki>}
            </p>
            <p className="text-xs text-muted-foreground">Alkuperä {l.alkupera} · julkaistu {kello(l.julkaistu_at)} · haettu {kello(l.haettu_at)} · tapahtuma {kello(l.tapahtuma_at)}</p>
            <p>Väite: {l.vaite}</p>
            <p className="text-xs">Vahvistava kohta: “{l.kohta}”</p>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Ehdotukset({ data, kesken, onVie, onLukitus }: { data: Data; kesken: boolean; onVie: (id: string) => void; onLukitus: (nro: number, l: boolean) => void }) {
  const avoimet = data.ehdotukset.filter((e) => e.tila === "ehdotus" || e.tila === "valittu" || e.tila === "viety");
  const hylatyt = data.ehdotukset.filter((e) => e.tila === "hylatty");
  const julkaistu = data.ehdotusPaiva?.tila === "julkaistu";
  const estetty = data.ehdotusPaiva?.korvaukset_estetty;
  return (
    <section className="rounded-lg border">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
        <h2 className="text-sm font-semibold">Ehdotukset · {pvmT(data.ehdotusPvm)}</h2>
        {data.ehdotusPaivat.length > 0 && (
          <nav aria-label="Ehdotusten päivä" className="flex flex-wrap gap-1.5 text-xs">
            {data.ehdotusPaivat.slice(0, 10).map((p) => (
              <Link key={p} href={`/kahvitauko?ehdotukset=${p}${data.alku === data.pilotinAlku ? `&alku=${data.alku}` : ""}`}
                className={`rounded px-2 py-1 ${p === data.ehdotusPvm ? "bg-foreground text-background" : "border hover:bg-muted"}`}>{pvmT(p)}</Link>
            ))}
          </nav>
        )}
      </div>
      <div className="space-y-4 p-4">
        {data.yhdistelmat.length > 0 && (
          <div className="flex flex-wrap gap-2 text-xs">
            {data.yhdistelmat.map((y) => (
              <span key={y.yhdistelma} title={y.virheet.join("\n")}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 ${y.yhdistelma === data.valittuYhdistelma ? "border-emerald-500 bg-emerald-50 font-semibold" : ""}`}>
                {y.kelvollinen ? <Check className="h-3 w-3 text-emerald-600" /> : <X className="h-3 w-3 text-red-600" />}
                {YHDISTELMA[y.yhdistelma]}{y.kelvollinen && y.yhdistelma !== "alkuperainen" ? ` (${y.arvo > 0 ? "+" : ""}${y.arvo})` : ""}
                {!y.kelvollinen && y.virheet[0] && <span className="font-normal text-muted-foreground"> · {y.virheet[0]}</span>}
              </span>
            ))}
          </div>
        )}
        {julkaistu && <p className="text-sm text-muted-foreground">Päivä on hyväksytty: ehdotuksia ei voi viedä (painos ei muutu).</p>}
        {estetty && <p className="text-sm text-muted-foreground">Päivän korvaukset on estetty.</p>}
        {!avoimet.length && <p className="text-sm text-muted-foreground">Ei avoimia ehdotuksia tälle päivälle.</p>}
        {avoimet.map((e) => {
          const alk = data.alkuperaiset.find((a) => a.nro === e.nro);
          const lukittu = !!alk?.lukittu;
          return (
            <article key={e.id} className="rounded-lg border p-3">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background">{e.nro}</span>
                <Merkki className={e.tila === "valittu" ? "bg-emerald-100 text-emerald-900" : e.tila === "viety" ? "bg-sky-100 text-sky-900" : "bg-zinc-100 text-zinc-800"}>{EHDOTUKSEN_TILA[e.tila]}</Merkki>
                {e.pisteet != null && <span className="text-xs text-muted-foreground">pisteet {e.pisteet}</span>}
                {e.yhdistelma && <span className="text-xs text-muted-foreground">· {YHDISTELMA[e.yhdistelma]}</span>}
                <span className="text-xs text-muted-foreground">· {kello(e.created_at)}</span>
                <div className="ml-auto flex flex-wrap gap-2">
                  {alk && !julkaistu && (
                    <Button size="sm" variant="ghost" disabled={kesken} onClick={() => onLukitus(e.nro, !lukittu)}>
                      {lukittu ? <><Unlock /> Avaa kohta</> : <><Lock /> Lukitse kohta</>}
                    </Button>
                  )}
                  {e.tila !== "viety" && (
                    <Button size="sm" disabled={kesken || julkaistu || estetty || lukittu}
                      title={lukittu ? "Kohta on lukittu" : undefined} onClick={() => onVie(e.id)}><Send /> Vie ehdotus</Button>
                  )}
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-md bg-muted/40 p-3">
                  <p className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide">Alkuperäinen {lukittu && <Lock className="h-3 w-3" aria-label="lukittu" />}</p>
                  {alk ? <KysymysTeksti s={alk} /> : <p className="text-sm text-muted-foreground">Ei kysymystä</p>}
                </div>
                <div className="rounded-md border border-amber-200 p-3">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide">Ehdotus</p>
                  <KysymysTeksti s={e.sisalto as Sisalto} vertaa={alk ?? undefined} />
                </div>
              </div>
              {e.kansi_muutos && (
                <p className="mt-2 rounded bg-muted/40 px-2 py-1 text-xs">Kansimuutos: <code>{JSON.stringify(e.kansi_muutos)}</code></p>
              )}
              <div className="mt-2"><Lahteet e={e} /></div>
              {e.tila === "viety" && <p className="mt-2 text-xs text-muted-foreground">Viety {kello(e.viety_at)} · {e.vieja} · tarkista ja hyväksy päivä 2.0-näkymässä.</p>}
            </article>
          );
        })}
        {hylatyt.length > 0 && (
          <details className="rounded-lg border p-3">
            <summary className="cursor-pointer text-sm font-medium">Hylätyt ({hylatyt.length})</summary>
            <ul className="mt-2 divide-y text-sm">
              {hylatyt.map((e) => (
                <li key={e.id} className="space-y-1 py-2">
                  <p className="flex flex-wrap items-center gap-2">
                    <b>Paikka {e.nro}</b>
                    <span>{String(e.tarkistukset.otsikko ?? e.sisalto.aihe ?? "")}</span>
                    <span className="text-xs text-muted-foreground">{e.riippumattomia} riippumatonta · {kello(e.created_at)}</span>
                  </p>
                  <p className="text-red-800">{e.hylkays}</p>
                  <Lahteet e={e} />
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}

// ── Ajoloki ──────────────────────────────────────────────────────────────────────────────────────────────────────────

function Ajoloki({ ajot }: { ajot: Data["ajot"] }) {
  return (
    <Kortti otsikko="Ajoloki" ikoni={<Clock className="h-4 w-4" />}>
      {!ajot.length ? <p className="text-sm text-muted-foreground">Ei ajoja.</p> : (
        <ul className="divide-y text-sm">
          {ajot.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <span className="w-28 tabular-nums text-muted-foreground">{kello(a.alkoi)}</span>
              <span className="w-24">{AJON_TYYPPI[a.tyyppi]}</span>
              <span className="w-16">{pvmT(a.pvm)}</span>
              <Merkki className={AJON_TILA[a.tila].vari}>{AJON_TILA[a.tila].nimi}</Merkki>
              <span className="text-xs text-muted-foreground">{a.kutsuja} kutsua · {usd(a.hinta_usd == null ? null : Number(a.hinta_usd))}</span>
              {a.virhe && <span className="w-full text-xs text-muted-foreground">{a.virhe}</span>}
            </li>
          ))}
        </ul>
      )}
    </Kortti>
  );
}
