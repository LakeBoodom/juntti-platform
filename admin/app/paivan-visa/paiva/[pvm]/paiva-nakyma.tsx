"use client";
// PÄIVÄN VISA 2.0 — päivänäkymän vuorovaikutteinen osa: paikat, muokkaus, vaihto, kansi ja tarkistukset.
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Info, Lock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  PAIKAN_NIMI, RAJAT, oikeaVastaus,
  type Kysymys, type Paikka, type Peli, type Tarkistus,
} from "@/lib/paivan-visa-2-yhteiset";
import type { PaivaNakyma as Data } from "@/lib/paivan-visa-2";
import {
  asetaTila, haeEhdokkaat, hyvaksyPaiva, luoPaiva, peruHyvaksynta, tallennaKansi, tallennaKysymys, vaihdaKysymys,
  type Ehdokas, type KysymysLomake,
} from "../actions";
import { KohdistusEditori } from "./kohdistus-editori";

const TILAN_NIMI = { tarkistettu: "Tarkistettu", luonnos: "Luonnos", tyhja: "Tyhjä" } as const;
const PISTE = { tarkistettu: "bg-emerald-500", luonnos: "bg-amber-400", tyhja: "bg-zinc-300", julkaistu: "bg-sky-600" } as const;

function Pilleri({ piste, children }: { piste: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium">
      <span className={`h-2 w-2 rounded-full ${piste}`} aria-hidden="true" />{children}
    </span>
  );
}

export function PaivaNakyma({ data, lahteet, kansiUrl }: { data: Data; lahteet: Record<number, string>; kansiUrl: string | null }) {
  const router = useRouter();
  const [kesken, aloita] = useTransition();
  const [virhe, setVirhe] = useState<string | null>(null);
  const [muokattava, setMuokattava] = useState<Kysymys | null>(null);
  const [vaihdettava, setVaihdettava] = useState<Kysymys | null>(null);
  const [kansiAuki, setKansiAuki] = useState(false);

  const aja = (f: () => Promise<{ ok: true } | { ok: false; error: string }>, jalkeen?: () => void) =>
    aloita(async () => {
      setVirhe(null);
      const r = await f();
      if (!r.ok) setVirhe(r.error);
      else { jalkeen?.(); router.refresh(); }
    });

  const { pvm, paiva, kysymykset } = data;
  if (!paiva) {
    return (
      <div className="space-y-3 rounded-lg border p-6">
        <p className="text-sm">Päivää ei ole vielä luotu.</p>
        <Button disabled={kesken} onClick={() => aja(() => luoPaiva(pvm))}>Luo päivä</Button>
        {virhe && <p className="text-sm text-red-700">{virhe}</p>}
      </div>
    );
  }

  const julkaistu = paiva.tila === "julkaistu";
  const laske = (t: string) => kysymykset.filter((k) => k.tila === t).length;
  const estot = data.kannanVirheet;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {julkaistu ? <Pilleri piste={PISTE.julkaistu}>Hyväksytty{paiva.hyvaksyja ? ` · ${paiva.hyvaksyja}` : ""}</Pilleri> : (
          <>
            <Pilleri piste={PISTE.tarkistettu}>{laske("tarkistettu")} tarkistettu</Pilleri>
            <Pilleri piste={PISTE.luonnos}>{laske("luonnos")} luonnosta</Pilleri>
            {laske("tyhja") > 0 && <Pilleri piste={PISTE.tyhja}>{laske("tyhja")} tyhjää</Pilleri>}
          </>
        )}
        <span className="rounded-full border px-2.5 py-0.5 text-xs">
          Kansi: {paiva.kansi ? { taysi: "täysi malli", kaksi: "kaksi juttua", yksi: "yksi juttu" }[paiva.kansi.malli] : "puuttuu"}
        </span>
        <div className="ml-auto flex gap-2">
          {julkaistu ? (
            <Button variant="outline" disabled={kesken} onClick={() => aja(() => peruHyvaksynta(pvm))}>Peru hyväksyntä</Button>
          ) : (
            <Button disabled={kesken || estot.length > 0} title={estot.length ? estot.join("\n") : undefined}
              onClick={() => aja(() => hyvaksyPaiva(pvm))}>Hyväksy päivä</Button>
          )}
        </div>
      </div>
      {virhe && <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{virhe}</p>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-3">
          {kysymykset.map((k) => (
            <Paikkakortti key={k.nro} k={k} lahde={lahteet[k.nro]} oikein={data.oikein[k.nro]}
              jatkoVisa={k.jatko?.quiz_id ? data.visat[k.jatko.quiz_id]?.title ?? null : null}
              lukittu={julkaistu} kesken={kesken}
              onMuokkaa={() => setMuokattava(k)} onVaihda={() => setVaihdettava(k)}
              onTila={(tila) => aja(() => asetaTila(pvm, k.nro, tila))} />
          ))}
        </div>

        <aside className="space-y-4">
          <section className="rounded-lg border p-3">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Kansi</h2>
              {!julkaistu && <Button size="sm" variant="outline" onClick={() => setKansiAuki(true)}>Muokkaa kantta</Button>}
            </div>
            {kansiUrl ? (
              <div className="mx-auto overflow-hidden rounded-md border" style={{ width: 312, height: 675 }}>
                <iframe key={paiva.kansi ? JSON.stringify(paiva.kansi).length : 0} src={kansiUrl} title="Kannen esikatselu"
                  style={{ width: 390, height: 844, transform: "scale(0.8)", transformOrigin: "0 0", border: 0 }} />
              </div>
            ) : <p className="text-sm text-muted-foreground">Kantta ei ole vielä.</p>}
          </section>
          {paiva.kansi && (
            <KohdistusEditori key={JSON.stringify(paiva.kansi.kohdistus ?? null)} pvm={pvm} kansi={paiva.kansi}
              kysymykset={kysymykset} lukittu={julkaistu} />
          )}
          <section className="rounded-lg border p-3">
            <h2 className="mb-2 text-sm font-semibold">Tarkistukset</h2>
            <ul className="space-y-1.5 text-sm">
              {data.tarkistukset.map((t, i) => <TarkistusRivi key={i} t={t} />)}
            </ul>
          </section>
        </aside>
      </div>

      {muokattava && (
        <MuokkaaDialogi k={muokattava} pvm={pvm} onSulje={() => setMuokattava(null)} onTallennettu={() => { setMuokattava(null); router.refresh(); }} />
      )}
      {vaihdettava && (
        <VaihdaDialogi k={vaihdettava} oletusVisa={vaihdettava.quiz_id ?? data.kalenteri?.id ?? null}
          kalenteri={data.kalenteri} onSulje={() => setVaihdettava(null)}
          onValitse={(id) => aja(() => vaihdaKysymys(pvm, vaihdettava.nro, id), () => setVaihdettava(null))} />
      )}
      {kansiAuki && (
        <KansiDialogi pvm={pvm} kansi={paiva.kansi} loppi={paiva.loppi} juhla={paiva.juhla}
          onSulje={() => setKansiAuki(false)} onTallennettu={() => { setKansiAuki(false); router.refresh(); }} />
      )}
    </>
  );
}

function TarkistusRivi({ t }: { t: Tarkistus }) {
  const ikoni = {
    ok: <Check className="h-4 w-4 text-emerald-600" />,
    virhe: <X className="h-4 w-4 text-red-600" />,
    varoitus: <AlertTriangle className="h-4 w-4 text-amber-600" />,
    tieto: <Info className="h-4 w-4 text-sky-600" />,
  }[t.taso];
  return <li className="flex gap-2"><span className="mt-0.5 shrink-0" aria-label={t.taso}>{ikoni}</span><span>{t.teksti}</span></li>;
}

function Paikkakortti({ k, lahde, oikein, jatkoVisa, lukittu, kesken, onMuokkaa, onVaihda, onTila }: {
  k: Kysymys; lahde: string; oikein?: { vastauksia: number; pct: number }; jatkoVisa: string | null;
  lukittu: boolean; kesken: boolean; onMuokkaa: () => void; onVaihda: () => void; onTila: (t: "tarkistettu" | "luonnos") => void;
}) {
  const tyhja = k.tila === "tyhja";
  return (
    <article className={`grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3 rounded-lg border p-3 sm:grid-cols-[2.25rem_minmax(0,1fr)_9rem] ${tyhja ? "border-dashed bg-muted/30" : ""}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background">{k.nro}</div>
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-baseline gap-x-2 text-xs">
          <span className="font-semibold uppercase tracking-wide">{PAIKAN_NIMI[k.paikka]}</span>
          <span className="text-muted-foreground">{lahde}</span>
          {k.aihe && <span className="text-muted-foreground">· {k.aihe}</span>}
          {k.lukittu && <span className="inline-flex items-center gap-1 font-medium" title="Lukittu Kahvitauko-näkymässä: avaa lukitus ennen muokkausta"><Lock className="h-3 w-3" />Lukittu</span>}
        </div>
        {tyhja ? <p className="text-sm italic text-muted-foreground">Tyhjä paikka</p> : (
          <>
            {k.juonto && <p className="text-sm italic">{k.juonto}</p>}
            <p className="font-medium">{k.kysymys}</p>
            <Vaihtoehdot k={k} />
            <p className="text-xs text-muted-foreground">
              Jatko: <b className="text-foreground">{k.jatko ? (jatkoVisa ?? k.jatko.url ?? k.jatko.teksti) : "—"}</b>
              {" · "}oikein-% <b className="text-foreground">{oikein ? `${Math.round(oikein.pct)} % (${oikein.vastauksia})` : "—"}</b>
              {k.kuva && <> · kuva {k.kuva_oikeus ? "✓" : "(oikeudet puuttuvat)"}</>}
            </p>
          </>
        )}
      </div>
      <div className="col-span-2 flex flex-wrap items-start gap-2 sm:col-span-1 sm:flex-col sm:items-stretch">
        <Pilleri piste={PISTE[k.tila]}>{TILAN_NIMI[k.tila]}</Pilleri>
        {!lukittu && (
          <>
            <Button size="sm" variant="outline" onClick={onMuokkaa}>Muokkaa</Button>
            {k.paikka !== "pelimuoto" && <Button size="sm" variant="outline" onClick={onVaihda}>Vaihda</Button>}
            {k.tila === "luonnos" && <Button size="sm" disabled={kesken} onClick={() => onTila("tarkistettu")}>Merkitse tarkistetuksi</Button>}
            {k.tila === "tarkistettu" && <Button size="sm" variant="ghost" disabled={kesken} onClick={() => onTila("luonnos")}>Palauta luonnokseksi</Button>}
          </>
        )}
      </div>
    </article>
  );
}

function Vaihtoehdot({ k }: { k: Kysymys }) {
  const oikea = "border-emerald-500 bg-emerald-50 font-semibold text-emerald-900";
  if (k.paikka === "pelimuoto") {
    if (k.peli?.muoto === "kumpi") {
      const p = k.peli;
      return (
        <div className="flex flex-wrap gap-1.5 text-sm">
          {[p.a, p.b].map((x, i) => (
            <span key={i} className={`rounded border px-2 py-0.5 ${p.oikea === i ? oikea : ""}`}>{x.teksti} <span className="text-muted-foreground">({x.arvo})</span></span>
          ))}
          <span className="self-center text-xs text-muted-foreground">Kumpi?</span>
        </div>
      );
    }
    if (k.peli?.muoto === "jarjesta") {
      return (
        <ol className="flex flex-wrap gap-1.5 text-sm">
          {[...k.peli.kohteet].sort((a, b) => a.sija - b.sija).map((x) => (
            <li key={x.sija} className="rounded border px-2 py-0.5">{x.sija}. {x.teksti} <span className="text-muted-foreground">({x.arvo})</span></li>
          ))}
          <li className="self-center text-xs text-muted-foreground">Järjestä (oikea järjestys)</li>
        </ol>
      );
    }
    return <p className="text-sm text-muted-foreground">Pelin tiedot puuttuvat</p>;
  }
  return (
    <div className="flex flex-wrap gap-1.5 text-sm">
      {(k.vaihtoehdot ?? []).map((v, i) => <span key={i} className={`rounded border px-2 py-0.5 ${k.oikea === i ? oikea : ""}`}>{v}</span>)}
    </div>
  );
}

// ── Muokkaus ──────────────────────────────────────────────────────────────────────────────────────────────────

function Laskuri({ arvo, raja }: { arvo: string | null | undefined; raja: number }) {
  const n = (arvo ?? "").length;
  return <span className={`text-xs tabular-nums ${n > raja ? "font-semibold text-red-600" : "text-muted-foreground"}`}>{n}/{raja}</span>;
}

function Kentta({ nimi, arvo, raja, onChange, rivit }: { nimi: string; arvo: string; raja?: number; onChange: (v: string) => void; rivit?: number }) {
  const luokka = "w-full rounded-md border px-2.5 py-1.5 text-sm";
  return (
    <label className="block space-y-1">
      <span className="flex justify-between text-xs font-medium">{nimi}{raja && <Laskuri arvo={arvo} raja={raja} />}</span>
      {rivit ? <textarea className={luokka} rows={rivit} value={arvo} onChange={(e) => onChange(e.target.value)} />
        : <input className={luokka} value={arvo} onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

const tyhjaPeli = (muoto: "kumpi" | "jarjesta"): Peli => muoto === "kumpi"
  ? { muoto, a: { teksti: "", arvo: "" }, b: { teksti: "", arvo: "" }, oikea: 0 }
  : { muoto, kohteet: [1, 2, 3, 4].map((s) => ({ teksti: "", arvo: "", sija: s })) };

function MuokkaaDialogi({ k, pvm, onSulje, onTallennettu }: { k: Kysymys; pvm: string; onSulje: () => void; onTallennettu: () => void }) {
  const [f, setF] = useState<KysymysLomake>({
    paikka: k.paikka, aihe: k.aihe, juonto: k.juonto, kysymys: k.kysymys,
    vaihtoehdot: k.vaihtoehdot?.length === 4 ? [...k.vaihtoehdot] : ["", "", "", ""], oikea: k.oikea,
    selitys: k.selitys, lahde_nimi: k.lahde_nimi, lahde_url: k.lahde_url,
    kuva: k.kuva, kuva_alt: k.kuva_alt, kuva_oikeus: k.kuva_oikeus,
    jatko: k.jatko ?? { teksti: "", quiz_id: null, url: null },
    peli: k.peli ?? (k.paikka === "pelimuoto" ? tyhjaPeli("kumpi") : null),
  });
  const [virhe, setVirhe] = useState<string | null>(null);
  const [kesken, aloita] = useTransition();
  const aseta = <K extends keyof KysymysLomake>(a: K, v: KysymysLomake[K]) => setF((x) => ({ ...x, [a]: v }));
  const pelimuoto = f.paikka === "pelimuoto";

  const tallenna = () => aloita(async () => {
    setVirhe(null);
    const r = await tallennaKysymys(pvm, k.nro, f);
    if (r.ok) onTallennettu(); else setVirhe(r.error);
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onSulje()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>Kysymys {k.nro}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-medium">Paikka</span>
              <select className="w-full rounded-md border px-2.5 py-1.5 text-sm" value={f.paikka}
                onChange={(e) => aseta("paikka", e.target.value as Paikka)} disabled={k.nro === 7}>
                {(Object.keys(PAIKAN_NIMI) as Paikka[]).filter((p) => (k.nro === 7) === (p === "pelimuoto")).map((p) => <option key={p} value={p}>{PAIKAN_NIMI[p]}</option>)}
              </select>
            </label>
            <Kentta nimi="Aihe (henkilö tai aihe, toistotarkistus)" arvo={f.aihe ?? ""} raja={RAJAT.aihe} onChange={(v) => aseta("aihe", v)} />
          </div>
          <Kentta nimi="Juonto" arvo={f.juonto ?? ""} raja={RAJAT.juonto} onChange={(v) => aseta("juonto", v)} />
          <Kentta nimi={pelimuoto && f.peli?.muoto === "jarjesta" ? "Sääntö" : "Kysymys"} arvo={f.kysymys ?? ""}
            raja={pelimuoto && f.peli?.muoto === "jarjesta" ? RAJAT.saanto : RAJAT.kysymys} onChange={(v) => aseta("kysymys", v)} rivit={2} />

          {pelimuoto ? <PeliKentat peli={f.peli} onChange={(p) => aseta("peli", p)} /> : (
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium">Vaihtoehdot (valitse oikea)</legend>
              {f.vaihtoehdot.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="radio" name="oikea" aria-label={`Vaihtoehto ${i + 1} on oikea`} checked={f.oikea === i} onChange={() => aseta("oikea", i)} className="h-4 w-4" />
                  <input className="flex-1 rounded-md border px-2.5 py-1.5 text-sm" value={v} aria-label={`Vaihtoehto ${i + 1}`}
                    onChange={(e) => aseta("vaihtoehdot", f.vaihtoehdot.map((x, j) => (j === i ? e.target.value : x)))} />
                  <Laskuri arvo={v} raja={RAJAT.vaihtoehto} />
                </div>
              ))}
            </fieldset>
          )}

          <Kentta nimi="Selitys" arvo={f.selitys ?? ""} raja={RAJAT.selitys} onChange={(v) => aseta("selitys", v)} rivit={3} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Kentta nimi="Lähde" arvo={f.lahde_nimi ?? ""} raja={RAJAT.lahde} onChange={(v) => aseta("lahde_nimi", v)} />
            <Kentta nimi="Lähteen osoite" arvo={f.lahde_url ?? ""} onChange={(v) => aseta("lahde_url", v)} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Kentta nimi="Jatkon teksti" arvo={f.jatko?.teksti ?? ""} raja={RAJAT.jatko} onChange={(v) => aseta("jatko", { ...f.jatko, teksti: v })} />
            <Kentta nimi="Jatkon osoite (/polku, jos ei visaa)" arvo={f.jatko?.url ?? ""} onChange={(v) => aseta("jatko", { teksti: f.jatko?.teksti ?? "", quiz_id: f.jatko?.quiz_id, url: v })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Kentta nimi="Kuva (osoite)" arvo={f.kuva ?? ""} onChange={(v) => aseta("kuva", v)} />
            <Kentta nimi="Kuvan alt" arvo={f.kuva_alt ?? ""} raja={RAJAT.kuvaAlt} onChange={(v) => aseta("kuva_alt", v)} />
            <Kentta nimi="Kuvan oikeudet" arvo={f.kuva_oikeus ?? ""} raja={RAJAT.kuvaOikeus} onChange={(v) => aseta("kuva_oikeus", v)} />
          </div>
          {virhe && <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{virhe}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onSulje}>Peruuta</Button>
            <Button disabled={kesken} onClick={tallenna}>Tallenna luonnoksena</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function PeliKentat({ peli, onChange }: { peli: Peli | null; onChange: (p: Peli) => void }) {
  const p = peli ?? tyhjaPeli("kumpi");
  const solu = "rounded-md border px-2 py-1.5 text-sm";
  return (
    <fieldset className="space-y-2 rounded-md border p-3">
      <legend className="px-1 text-xs font-medium">Pelimuoto</legend>
      <select className={solu} value={p.muoto} onChange={(e) => onChange(tyhjaPeli(e.target.value as "kumpi" | "jarjesta"))}>
        <option value="kumpi">Kumpi?</option>
        <option value="jarjesta">Järjestä</option>
      </select>
      {p.muoto === "kumpi" ? (
        (["a", "b"] as const).map((ab, i) => (
          <div key={ab} className="flex items-center gap-2">
            <input type="radio" name="kumpi-oikea" aria-label={`${ab.toUpperCase()} on oikea`} checked={p.oikea === i} onChange={() => onChange({ ...p, oikea: i as 0 | 1 })} />
            <input className={`${solu} flex-1`} placeholder={ab.toUpperCase()} value={p[ab].teksti} onChange={(e) => onChange({ ...p, [ab]: { ...p[ab], teksti: e.target.value } })} />
            <Laskuri arvo={p[ab].teksti} raja={RAJAT.kumpiTeksti} />
            <input className={`${solu} w-28`} placeholder="Arvo" value={p[ab].arvo} onChange={(e) => onChange({ ...p, [ab]: { ...p[ab], arvo: e.target.value } })} />
            <Laskuri arvo={p[ab].arvo} raja={RAJAT.kumpiArvo} />
          </div>
        ))
      ) : (
        p.kohteet.map((x, i) => (
          <div key={i} className="flex items-center gap-2">
            <input className={`${solu} w-14`} type="number" min={1} max={4} aria-label="Sija" value={x.sija}
              onChange={(e) => onChange({ ...p, kohteet: p.kohteet.map((y, j) => (j === i ? { ...y, sija: Number(e.target.value) } : y)) })} />
            <input className={`${solu} flex-1`} placeholder="Kohde" value={x.teksti}
              onChange={(e) => onChange({ ...p, kohteet: p.kohteet.map((y, j) => (j === i ? { ...y, teksti: e.target.value } : y)) })} />
            <Laskuri arvo={x.teksti} raja={RAJAT.kohde} />
            <input className={`${solu} w-28`} placeholder="Arvo" value={x.arvo}
              onChange={(e) => onChange({ ...p, kohteet: p.kohteet.map((y, j) => (j === i ? { ...y, arvo: e.target.value } : y)) })} />
          </div>
        ))
      )}
    </fieldset>
  );
}

// ── Vaihda ────────────────────────────────────────────────────────────────────────────────────────────────────

function VaihdaDialogi({ k, oletusVisa, kalenteri, onSulje, onValitse }: {
  k: Kysymys; oletusVisa: string | null; kalenteri: { id: string; title: string } | null;
  onSulje: () => void; onValitse: (questionId: string) => void;
}) {
  const [visaId, setVisaId] = useState(oletusVisa ?? "");
  const [ehdokkaat, setEhdokkaat] = useState<Ehdokas[] | null>(null);
  const [kesken, aloita] = useTransition();
  const lataa = (id: string) => aloita(async () => setEhdokkaat(id ? await haeEhdokkaat(id) : []));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (oletusVisa) lataa(oletusVisa); }, []);
  const nykyinen = oikeaVastaus(k);

  return (
    <Dialog open onOpenChange={(o) => !o && onSulje()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>Vaihda kysymys {k.nro}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex-1 space-y-1">
              <span className="text-xs font-medium">Visan tunnus</span>
              <input className="w-full rounded-md border px-2.5 py-1.5 font-mono text-xs" value={visaId} onChange={(e) => setVisaId(e.target.value.trim())} />
            </label>
            <Button variant="outline" onClick={() => lataa(visaId)}>Hae</Button>
            {kalenteri && kalenteri.id !== visaId && (
              <Button variant="ghost" onClick={() => { setVisaId(kalenteri.id); lataa(kalenteri.id); }}>Kalenterin visa</Button>
            )}
          </div>
          {kesken && <p className="text-sm text-muted-foreground">Haetaan…</p>}
          {ehdokkaat && ehdokkaat.length === 0 && !kesken && <p className="text-sm text-muted-foreground">Ei kysymyksiä.</p>}
          {ehdokkaat && ehdokkaat.length > 0 && <p className="text-xs text-muted-foreground">{ehdokkaat[0].visa} · helpoimmat ensin</p>}
          <ul className="space-y-1.5">
            {ehdokkaat?.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => onValitse(e.id)} disabled={e.id === k.question_id}
                  className="w-full rounded-md border p-2 text-left text-sm hover:bg-muted disabled:opacity-50">
                  <span className="block font-medium">{e.teksti}</span>
                  <span className="text-xs text-muted-foreground">
                    Oikea: {e.oikea} · oikein-% {e.pct != null ? `${Math.round(e.pct)} % (${e.vastauksia})` : "ei vielä"}
                    {e.id === k.question_id && " · nykyinen"}
                    {e.oikea === nykyinen && e.id !== k.question_id && " · sama vastaus"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Kansi ─────────────────────────────────────────────────────────────────────────────────────────────────────

function KansiDialogi({ pvm, kansi, loppi, juhla, onSulje, onTallennettu }: {
  pvm: string; kansi: unknown; loppi: string[]; juhla: string | null; onSulje: () => void; onTallennettu: () => void;
}) {
  const [json, setJson] = useState(JSON.stringify(kansi ?? {
    malli: "taysi", paajuttu: { karki: "", rivit: [""], tarra: null, kuva: null, kuva_alt: null, kuva_oikeus: null },
    nauha: { a: "", b: "" }, laatat: [], myos: null,
  }, null, 2));
  const [loppiT, setLoppi] = useState(loppi.join("\n"));
  const [juhlaT, setJuhla] = useState(juhla ?? "");
  const [virhe, setVirhe] = useState<string | null>(null);
  const [kesken, aloita] = useTransition();
  return (
    <Dialog open onOpenChange={(o) => !o && onSulje()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>Kansi</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Kentta nimi="Juhla" arvo={juhlaT} raja={RAJAT.juhla} onChange={setJuhla} />
          <label className="block space-y-1">
            <span className="text-xs font-medium">Kannen tiedot</span>
            <textarea className="w-full rounded-md border px-2.5 py-1.5 font-mono text-xs" rows={18} value={json} onChange={(e) => setJson(e.target.value)} />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium">Loppusanat (4–6 riviä, enintään 48 merkkiä)</span>
            <textarea className="w-full rounded-md border px-2.5 py-1.5 text-sm" rows={6} value={loppiT} onChange={(e) => setLoppi(e.target.value)} />
          </label>
          {virhe && <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{virhe}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onSulje}>Peruuta</Button>
            <Button disabled={kesken} onClick={() => aloita(async () => {
              setVirhe(null);
              const r = await tallennaKansi(pvm, json, loppiT, juhlaT);
              if (r.ok) onTallennettu(); else setVirhe(r.error);
            })}>Tallenna</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
