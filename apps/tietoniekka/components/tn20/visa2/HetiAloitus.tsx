"use client";
// VISASIVU 2.0 — aloitus, jossa visan 1. kysymys on heti vastattavana. Vastaus aloittaa pelin (GameClient: aloitaVastauksella),
// joten erillistä "Aloita visa" -nappia ei ole. Puhelimessa kuva on matala, jotta neljä vaihtoehtoa mahtuu ruudulle.
import type { ReactNode } from "react";
import type { GameQuiz } from "@/app/(tn20)/peli/GameClient";

const KIRJAIMET = ["A", "B", "C", "D"];

export default function HetiAloitus({ quiz, kaveri, vastaa, lisa }: { quiz: GameQuiz; kaveri: { otsikko: string; rivi: string } | null; vastaa: (i: number) => void; lisa: ReactNode }) {
  const q = quiz.questions[0], hero = quiz.hero;
  const pisin = Math.max(...quiz.title.split(/[\s–—-]+/).map((s) => s.length), 1);
  return (
    <section className="vs2-alku" aria-label="Visan aloitus">
      {hero?.image && (
        <div className="vs2-alku-kuva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={hero.image} srcSet={hero.srcSet ?? quiz.mediaSrcSet ?? undefined} sizes="(min-width: 900px) 560px, 100vw" alt={hero.alt ?? ""}
            fetchPriority="high" decoding="async" style={{ objectPosition: `${Math.round(hero.focalX * 100)}% ${Math.round(hero.focalY * 100)}%` }}
          />
        </div>
      )}
      <h1 className="vs2-h1" style={{ "--vs2-lw": pisin } as React.CSSProperties}>{quiz.title}</h1>
      <div className="vs2-kysymys">
        {kaveri && <p className="vs2-kaveri"><b>{kaveri.otsikko}</b> {kaveri.rivi}</p>}
        <span className="vs2-laskuri">Kysymys 1/{quiz.questions.length}</span>
        <h2 className="vs2-kysymys-h" id="vs2-q">{q.question}</h2>
        <div className="vs2-vaihtoehdot" role="group" aria-labelledby="vs2-q">
          {q.options.map((o, i) => (
            <button key={o} type="button" className="vs2-vaihtoehto" onClick={() => vastaa(i)}>
              <span className="vs2-kirjain" aria-hidden="true">{KIRJAIMET[i]}</span><span>{o}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="vs2-tiedot">
        {quiz.teaser && <p>{quiz.teaser}</p>}
        <nav className="tng-crumbs" aria-label="Murupolku">
          <a href="/">Etusivu</a><span aria-hidden>/</span>
          <a href={quiz.hubHref}>{quiz.collectionLabel}</a><span aria-hidden>/</span>
          <span aria-current="page">{quiz.title}</span>
        </nav>
        {lisa}
      </div>
    </section>
  );
}
