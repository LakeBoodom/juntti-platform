"use client";
// KARTTAPELIT-HUBIN SELAINOSA (pelimuotojen vaihe 5): Karttapassi, päivän karttapeli, korttien tilat, paluurivi ja päivän vaihtuminen
// keskiyöllä. Palvelin piirtää pelaamattoman tilan, joten sivu pysyy välimuistissa. Merkinnät: lib/karttapassi.ts.
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import AlyDialogi from "@/components/tn20/alypelit/AlyDialogi";
import Nostokortti from "@/components/tn20/hubi/Nostokortti";
import Paluurivi from "@/components/tn20/hubi/Paluurivi";
import KuvaAlue from "@/components/tn20/promo/KuvaAlue";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import "@/components/tn20/promo/pelipromo.css";
import "@/components/tn20/promo/pelipromo-hubit.css";
import { helsinginPaiva } from "@/lib/aika";
import { kirjaaKartta, onMitattava, type KarttaTapahtuma } from "@/lib/karttamittaus";
import { passinMerkinnat, pelinMerkinta, type PassiMerkinta, type PassiPeli } from "@/lib/karttapassi";
import { lueTila } from "@/lib/kelikamera/kelikamera";
import { useNayttoMittaus } from "@/lib/nostoMittaus";
import type { Pelipromo as PelipromoData } from "@/lib/promo/tyypit";

export type HubinPeli = { peli: string; nimi: string; href: string };
/** Kelikameran pelattavat kierrokset (uusin ja arkisto) ja seuraavan kameran päivä. */
export type Kamerat = { kierrokset: string[]; seuraava: string };

const mittaa = (tapahtuma: KarttaTapahtuma, peli: string) => { if (onMitattava(peli)) kirjaaKartta(tapahtuma, { peli }); };

/** Passin merkinnät ja se, onko Kelikamerassa tässä selaimessa vielä pelaamaton kierros (oletus kyllä: palvelimen piirto). */
function usePassi(kk: Kamerat | null) {
  const [m, setM] = useState<Partial<Record<PassiPeli, PassiMerkinta>>>({});
  const [uusiKamera, setUusiKamera] = useState(true);
  const avain = kk?.kierrokset.join() ?? "";
  useEffect(() => {
    const lue = () => {
      setM(passinMerkinnat());
      setUusiKamera(!avain || avain.split(",").some((iso) => !lueTila(iso)?.loppu));
    };
    lue();
    /* Paluu toisesta välilehdestä tai selaimen takaisin-napilla (bfcache): passi luetaan uudelleen. */
    const nakyy = () => { if (!document.hidden) lue(); };
    window.addEventListener("tn-karttapassi", lue);
    window.addEventListener("pageshow", nakyy);
    document.addEventListener("visibilitychange", nakyy);
    return () => {
      window.removeEventListener("tn-karttapassi", lue);
      window.removeEventListener("pageshow", nakyy);
      document.removeEventListener("visibilitychange", nakyy);
    };
  }, [avain]);
  const merkinta = (peli: string) => pelinMerkinta(m, peli);
  /** Kelikameran kaikki kierrokset on pelattu aiempina päivinä: peli ei ole tänään passin tavoitteessa. */
  const odottaa = (peli: string) => peli === "kelikamera" && !merkinta(peli) && !uusiKamera;
  return { merkinta, odottaa };
}
function laske(pelit: HubinPeli[], { merkinta, odottaa }: ReturnType<typeof usePassi>) {
  return { pelattu: pelit.filter((p) => merkinta(p.peli)).length, koko: pelit.filter((p) => !odottaa(p.peli)).length };
}

/** Päivän karttapelin kortti (kirjaston "hubin päivän peli"). */
export function Karttanosto({ promo, tehty, href, avaa }: { promo: PelipromoData; tehty: boolean; href: string; avaa?: () => void }) {
  return (
    <Nostokortti
      peli={promo.avain} nimi={promo.nimi} merkki="Päivän karttapeli" tila={tehty ? "tehty" : null} href={href} avaa={avaa}
      kuva={<KuvaAlue kuva={promo.kuva} />} nappi={tehty ? "Pelaa muut" : promo.kehote}
    />
  );
}

export default function KarttapelitHub({ paiva, paivaTeksti, nosto, pelit, kk, muut }: {
  paiva: string; paivaTeksti: string; nosto: PelipromoData;
  /** Passin pelit hubin järjestyksessä. */
  pelit: HubinPeli[];
  kk: Kamerat | null;
  /** Muiden pelien osion ankkuri. */
  muut: string;
}) {
  const router = useRouter();
  const passi = usePassi(kk);
  const [auki, setAuki] = useState(false);
  const { pelattu, koko } = laske(pelit, passi);
  const tehty = !!passi.merkinta(nosto.avain);
  const ref = useNayttoMittaus<HTMLDivElement>(() => mittaa("nosto_naytto", nosto.avain));

  useEffect(() => {
    const tarkista = () => { if (!document.hidden && helsinginPaiva().iso !== paiva) router.refresh(); };
    document.addEventListener("visibilitychange", tarkista);
    window.addEventListener("pageshow", tarkista);
    /* Näkyvissä pidetty sivu keskiyön yli: tarkistus kerran minuutissa. */
    const ajastin = window.setInterval(tarkista, 60_000);
    return () => {
      window.clearInterval(ajastin);
      document.removeEventListener("visibilitychange", tarkista);
      window.removeEventListener("pageshow", tarkista);
    };
  }, [paiva, router]);

  return (
    <>
      <div className="hb-tila">
        <span>{paivaTeksti} · {pelattu}/{koko} pelattu</span>
        <button type="button" className="hb-passi" onClick={() => { setAuki(true); kirjaaKartta("passi_avaus", { passiMaara: pelattu, passiTavoite: koko }); }}>Karttapassi <b>{pelattu}/{koko}</b></button>
      </div>
      <div ref={ref} data-tn-entry="karttapelit:nosto">
        <Karttanosto promo={nosto} tehty={tehty} href={tehty ? `#${muut}` : nosto.href} avaa={() => { if (!tehty) mittaa("nosto_aloitus", nosto.avain); }} />
      </div>
      <AlyDialogi auki={auki} sulje={() => setAuki(false)} otsikko={`Karttapassi ${pelattu}/${koko}`} ala={`Tänään · ${paivaTeksti}`}>
        <p>Pelaa jokainen karttapeli loppuun kerran. Myös itse valitsemasi reitti tai maa käy. Merkinnät säilyvät tässä selaimessa Suomen keskiyöhön asti.</p>
        {pelit.map((p) => {
          const x = passi.merkinta(p.peli);
          return (
            <a key={p.peli} className={`aly-passirivi${x ? " on-pelattu" : ""}`} href={p.href}>
              <span>{p.nimi}</span>
              <strong>{x ? `✓ ${x.teksti}` : passi.odottaa(p.peli) ? `Uusi kamera ${kk?.seuraava}` : "Pelaa →"}</strong>
            </a>
          );
        })}
      </AlyDialogi>
    </>
  );
}

/** Kirjaston pelikortti, jonka tila tulee Karttapassista. Näyttö ja avaus kirjataan. */
export function KarttaKortti({ promo, kk }: { promo: PelipromoData; kk: Kamerat | null }) {
  const { merkinta, odottaa } = usePassi(kk);
  const ref = useNayttoMittaus<HTMLDivElement>(() => mittaa("kortti_naytto", promo.avain));
  const nakyva = odottaa(promo.avain) ? { ...promo, tieto: `Uusi kamera ${kk?.seuraava}`, kehote: "Katso tulos" } : promo;
  return (
    <div ref={ref} className="hb-kortti" onClick={(e) => { if ((e.target as Element).closest("a")) mittaa("kortti_aloitus", promo.avain); }}>
      <Pelipromo promo={nakyva} tila={merkinta(promo.avain) ? "tehty" : undefined} />
    </div>
  );
}

/** Paluurivi: kaikki pelattu, kun passi on täynnä. */
export function KarttapelitPaluu({ pelit, kk }: { pelit: HubinPeli[]; kk: Kamerat | null }): ReactNode {
  const { pelattu, koko } = laske(pelit, usePassi(kk));
  return <Paluurivi perhe="karttapelit" sana="tehtävät" kaikki={pelattu >= koko} />;
}
