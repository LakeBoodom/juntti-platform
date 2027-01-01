// Etusivu — Päivän pelit, kolmas paikka reittipelille (viikkokierto lib/paivanPaikka.ts, Heikki 14.12.2026) muodossa "rivi" (PeliRivi,
// 1.1.2027): Rajanaapurit, Kuntaliitos, Junankuljettaja ja Kartanlukija. Kuvassa viikon reitin lähtö ja maali (ei ratkaisua), päivän
// junavuoron päätepisteet tai päivän ensimmäisen paikan viitta, joten kortti vaihtuu ilman kuvatuotantoa.
import type { CSSProperties } from "react";
import type { ReittiNosto as Nosto } from "@/lib/paivanPaikka";
import PeliRivi from "./PeliRivi";

/* eslint-disable @next/next/no-img-element */
export default function ReittiNosto({ slug, nimi, href, reitti, kuva, juna }: Nosto) {
  const lataus = { alt: "", loading: "lazy", decoding: "async" } as const;
  return (
    <PeliRivi href={href} entry={`etusivu:paivan-${slug}`} data-paivan-peli="slotti" vari="#E8A320" kuvanTausta={slug === "kartanlukija" ? "#8fcae4" : "#faf7f0"}
      nimi={nimi} otsikko={reitti} nappi="Pelaa"
      kuva={juna ? (
        <span className="tn-ri-juna" aria-hidden="true" style={{ "--lw": Math.max(7, juna.lahto.length, juna.maaranpaa.length) } as CSSProperties}>
          <b>{juna.lahto}</b><i>?</i><b>{juna.maaranpaa}</b>
          <span><img src="/20/junankuljettaja/hero-juna.svg" width={700} height={100} {...lataus} /></span>
        </span>
      ) : kuva && slug === "kartanlukija" ? <img className="tn-ri-viitta" src={kuva} width={1200} height={900} {...lataus} />
      : kuva && (
        /* Pystyrajaus tietokoneen sivupalstaan, neliö puhelimeen: molemmissa vain tunnukset, nimet ovat otsikossa. */
        <picture>
          <source media="(min-width: 1100px)" srcSet={kuva.replace("/nosto?", "/pysty?")} />
          <img src={kuva.replace("/nosto?", "/ruutu?")} width={400} height={400} {...lataus} />
        </picture>
      )} />
  );
}
