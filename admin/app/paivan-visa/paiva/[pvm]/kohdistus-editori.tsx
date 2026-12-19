"use client";
// KAHVITAUKO 1.1 — kannen kohdistuseditori 2.0-päivänäkymään. Jokaiselle kannen nostolle valitaan kysymys 1–6
// (loppupeli 7 ei ole nosto). Tallennus kansi.kohdistus-kenttään (versio 1). Numeroa ei koskaan päätellä otsikosta tai
// järjestyksestä: ilman kohdistusta pelaaja näkee tavallisen aloitusnapin, joka aloittaa kysymyksestä 1.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Crosshair } from "lucide-react";
import { kohdistuksenVirheet, type Kohdistus, type NostoNro } from "@juntti/kahvitauko";
import { Button } from "@/components/ui/button";
import type { Kansi, Kysymys } from "@/lib/paivan-visa-2-yhteiset";
import { tallennaKohdistus } from "../actions";

type Luonnos = { paajuttu: number | null; nauha: number | null; laatat: Array<number | null> };

const NOSTOT = [1, 2, 3, 4, 5, 6] as const;

export function KohdistusEditori({ pvm, kansi, kysymykset, lukittu }: { pvm: string; kansi: Kansi; kysymykset: Kysymys[]; lukittu: boolean }) {
  const router = useRouter();
  const [kesken, aloita] = useTransition();
  const [virhe, setVirhe] = useState<string | null>(null);
  const k = kansi.kohdistus ?? null;
  const [l, setL] = useState<Luonnos>({
    paajuttu: k?.paajuttu ?? null,
    nauha: k?.nauha ?? null,
    laatat: (kansi.laatat ?? []).map((_, i) => k?.laatat?.[i] ?? null),
  });

  const kohdistus: Kohdistus | null = l.paajuttu == null ? null : {
    versio: 1,
    paajuttu: l.paajuttu as NostoNro,
    ...(kansi.nauha && l.nauha != null ? { nauha: l.nauha as NostoNro } : {}),
    ...(kansi.laatat?.length ? { laatat: l.laatat as NostoNro[] } : {}),
  };
  const virheet = kohdistus ? kohdistuksenVirheet({ ...kansi, kohdistus }) : [];
  const muuttunut = JSON.stringify(kohdistus) !== JSON.stringify(k ?? null);

  const tallenna = (arvo: Kohdistus | null) => aloita(async () => {
    setVirhe(null);
    const r = await tallennaKohdistus(pvm, arvo);
    if (!r.ok) setVirhe(r.error);
    else router.refresh();
  });

  const nimi = (n: number) => {
    const q = kysymykset.find((x) => x.nro === n);
    return `${n}${q?.aihe ? ` · ${q.aihe}` : ""}`;
  };

  const Valinta = ({ otsikko, teksti, arvo, onChange, pakollinen }: {
    otsikko: string; teksti: string; arvo: number | null; onChange: (v: number | null) => void; pakollinen?: boolean;
  }) => (
    <label className="block space-y-1">
      <span className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium">{otsikko}</span>
        <span className="truncate text-muted-foreground">{teksti}</span>
      </span>
      <select className="w-full rounded-md border px-2.5 py-1.5 text-sm" value={arvo ?? ""} disabled={lukittu || kesken}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>
        <option value="">{pakollinen ? "Ei kohdistusta" : "Ei nostoa"}</option>
        {NOSTOT.map((n) => <option key={n} value={n}>Kysymys {nimi(n)}</option>)}
      </select>
    </label>
  );

  return (
    <section className="rounded-lg border p-3" aria-labelledby="kohdistus-otsikko">
      <h2 id="kohdistus-otsikko" className="mb-2 flex items-center gap-2 text-sm font-semibold"><Crosshair className="h-4 w-4" /> Kahvitauko: kannen nostot</h2>
      {!k && (
        <p className="mb-2 rounded-md bg-muted px-2.5 py-1.5 text-sm">
          Ei kohdistusta: pelaaja näkee tavallisen aloitusnapin, joka aloittaa kysymyksestä 1.
        </p>
      )}
      <div className="space-y-2">
        <Valinta otsikko="Pääjuttu" teksti={kansi.paajuttu.rivit?.join(" ") || kansi.paajuttu.karki} arvo={l.paajuttu} pakollinen
          onChange={(v) => setL((x) => ({ ...x, paajuttu: v }))} />
        {kansi.nauha && (
          <Valinta otsikko="Nauha" teksti={kansi.nauha.a} arvo={l.nauha} onChange={(v) => setL((x) => ({ ...x, nauha: v }))} />
        )}
        {(kansi.laatat ?? []).map((laatta, i) => (
          <Valinta key={i} otsikko={`Laatta ${i + 1}`} teksti={laatta.otsikko} arvo={l.laatat[i] ?? null}
            onChange={(v) => setL((x) => ({ ...x, laatat: x.laatat.map((y, j) => (j === i ? v : y)) }))} />
        ))}
      </div>
      {kohdistus && virheet.length > 0 && (
        <ul className="mt-2 space-y-1 text-sm text-red-700">
          {virheet.map((v) => <li key={v} className="flex gap-1.5"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{v}</li>)}
        </ul>
      )}
      {kohdistus && !virheet.length && (
        <p className="mt-2 flex items-center gap-1.5 text-sm text-emerald-700"><Check className="h-4 w-4" />Kohdistus kelpaa. Loppupeli 7 pelataan aina viimeisenä.</p>
      )}
      {virhe && <p role="alert" className="mt-2 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{virhe}</p>}
      {!lukittu && (
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          {k && <Button size="sm" variant="outline" disabled={kesken} onClick={() => tallenna(null)}>Poista kohdistus</Button>}
          <Button size="sm" disabled={kesken || !kohdistus || virheet.length > 0 || !muuttunut} onClick={() => tallenna(kohdistus)}>Tallenna kohdistus</Button>
        </div>
      )}
    </section>
  );
}
