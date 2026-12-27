"use client";
// JAON TOIMINNOT ilman ulkoasua: jakotunnus ?j= (lib/jakoseuranta.ts), WhatsApp-linkki, kopiointi ja laitteen jakovalikko.
// Ainoa käyttäjä on JakoIkkuna. Vanha jakolaatikko (Jakoalue) poistettiin 27.12.2026; näkymät käyttävät JaaPainiketta.
import { useEffect, useRef, useState } from "react";
import { jakoviesti } from "@/lib/korttinimi";
import { jakoLinkki, kirjaaJako, uusiJakoId } from "@/lib/jakoseuranta";

export type Jakokanava = "whatsapp" | "facebook" | "kopioi" | "jaa";

export function useJako({ teksti, url: perusUrl, otsikko, onJaettu: kutsujan }: {
  teksti: string;
  /** null = linkki ei ole vielä valmis (napit pois käytöstä). */
  url: string | null;
  /** navigator.sharen otsikko. */
  otsikko?: string;
  onJaettu?: (kanava: Jakokanava) => void | Promise<unknown>;
}) {
  const [tila, setTila] = useState<"kopioitu" | "virhe" | "jakovirhe" | null>(null);
  const [voiJakaa, setVoiJakaa] = useState(false);
  const ajastin = useRef<ReturnType<typeof setTimeout> | null>(null);
  /* Jakotunnus ?j= (lib/jakoseuranta.ts): luodaan selaimessa mountin jälkeen, jotta palvelimen ja selaimen
     HTML on sama. Sama tunnus kaikille tämän näkymän kanaville. */
  const [jakoId, setJakoId] = useState<string | null>(null);
  useEffect(() => { try { setJakoId(uusiJakoId()); } catch { /* ei cryptoa */ } }, []);
  const url = perusUrl ? jakoLinkki(perusUrl, jakoId) : null;
  const onJaettu = (k: Jakokanava) => {
    if (jakoId && url) kirjaaJako(jakoId, url, k);
    return kutsujan?.(k);
  };
  useEffect(() => {
    try { setVoiJakaa(typeof navigator.share === "function"); } catch { /* ei navigatoria */ }
    return () => { if (ajastin.current) clearTimeout(ajastin.current); };
  }, []);
  const nayta = (t: typeof tila) => {
    setTila(t);
    if (ajastin.current) clearTimeout(ajastin.current);
    ajastin.current = setTimeout(() => setTila(null), 3000);
  };
  const viesti = url ? jakoviesti(teksti, url) : teksti;
  function kopioi() {
    if (!url) return;
    if (!navigator.clipboard?.writeText) { nayta("virhe"); return; }
    navigator.clipboard.writeText(viesti).then(() => { nayta("kopioitu"); onJaettu?.("kopioi"); }, () => nayta("virhe"));
  }
  function jaa() {
    if (!url || !navigator.share) return;
    navigator.share({ title: otsikko, text: teksti, url })
      .then(() => onJaettu?.("jaa"))
      .catch((e: { name?: string }) => { if (e?.name !== "AbortError") nayta("jakovirhe"); });
  }
  return {
    valmis: !!url,
    waHref: url ? `https://wa.me/?text=${encodeURIComponent(viesti)}` : undefined,
    kopioi,
    jaa: voiJakaa ? jaa : null,
    kopioitu: tila === "kopioitu",
    /** Jaettava osoite tunnuksineen (Facebook-nappi ja kanavakirjaus). */
    url,
    onJaettu,
    /** Ruudunlukijan tila (role=status). */
    tila: tila === "kopioitu" ? "Linkki kopioitu leikepöydälle."
      : tila === "virhe" ? "Linkin kopiointi ei onnistunut. Yritä uudelleen."
      : tila === "jakovirhe" ? "Jakaminen ei onnistunut. Yritä uudelleen."
      : "",
  };
}
