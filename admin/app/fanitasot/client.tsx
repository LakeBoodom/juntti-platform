"use client";

import { useState, useTransition } from "react";
import { Check, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { asetaKytkin, ehdotaPuuttuville, hylkaa, hyvaksy } from "./actions";

export function Kytkin({ paalla }: { paalla: boolean }) {
  const [pending, start] = useTransition();
  const [virhe, setVirhe] = useState<string | null>(null);
  return (
    <label className="flex items-center gap-3 text-sm">
      <input
        type="checkbox"
        className="h-5 w-5"
        checked={paalla}
        disabled={pending}
        onChange={(e) => { const v = e.target.checked; start(async () => { const t = await asetaKytkin(v); setVirhe(t.ok ? null : t.virhe); }); }}
      />
      <span className="font-medium">Tekoäly saa ehdottaa fanitasoja</span>
      <span className="text-muted-foreground">{paalla ? "päällä" : "pois (oletus)"}</span>
      {virhe && <span className="text-red-700">{virhe}</span>}
    </label>
  );
}

export function LuoEhdotuksia({ paalla }: { paalla: boolean }) {
  const [pending, start] = useTransition();
  const [viesti, setViesti] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        size="sm"
        variant="outline"
        disabled={!paalla || pending}
        onClick={() => start(async () => {
          const t = await ehdotaPuuttuville();
          setViesti(t.ok ? `Uusia ehdotuksia ${t.luotu}.${t.virheet.length ? ` ${t.virheet.join(" ")}` : ""}` : t.virhe);
        })}
      >
        <Sparkles /> {pending ? "Luodaan…" : "Ehdota tasot 3 uusimmalle visalle ilman tasoja"}
      </Button>
      {viesti && <span className="text-sm">{viesti}</span>}
    </div>
  );
}

export function EhdotusRivi({ quizId, nimi, tasot: alku, nykyiset, luotu }: {
  quizId: string; nimi: string; tasot: string[]; nykyiset: string[] | null; luotu: string;
}) {
  const [tasot, setTasot] = useState(alku);
  const [pending, start] = useTransition();
  const [virhe, setVirhe] = useState<string | null>(null);
  const rajat = ["0 %", "40 %", "60 %", "80 %", "100 %"];
  return (
    <div className="space-y-2 rounded-lg border p-3 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <a href={`/quizzes/${quizId}`} className="font-medium hover:underline">{nimi}</a>
        <span className="text-xs text-muted-foreground">ehdotettu {luotu}</span>
      </div>
      {nykyiset && <div className="text-xs text-muted-foreground">Nykyiset: {nykyiset.join(" → ")}</div>}
      <div className="grid gap-1 sm:grid-cols-5">
        {tasot.map((x, i) => (
          <label key={i} className="flex flex-col gap-0.5">
            <span className="text-[11px] text-muted-foreground">{rajat[i]}</span>
            <input
              value={x}
              maxLength={28}
              onChange={(e) => setTasot((t) => t.map((y, j) => (j === i ? e.target.value : y)))}
              className="h-8 rounded-md border border-input bg-background px-2 text-sm"
            />
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={pending} onClick={() => start(async () => { const t = await hyvaksy(quizId, tasot); setVirhe(t.ok ? null : t.virhe); })}>
          <Check /> Hyväksy ja tallenna visaan
        </Button>
        <Button size="sm" variant="ghost" disabled={pending} onClick={() => start(async () => { const t = await hylkaa(quizId); setVirhe(t.ok ? null : t.virhe); })}>
          <X /> Hylkää
        </Button>
        {virhe && <span className="text-red-700">{virhe}</span>}
      </div>
    </div>
  );
}
