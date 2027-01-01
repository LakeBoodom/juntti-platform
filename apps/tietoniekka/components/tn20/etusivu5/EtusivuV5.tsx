// ETUSIVU v5 — näkymä (design Tietoniekka_Etusivu_v5: 5a desktop 1440, 5b mobiili 390, 5c promopaikka; Heikki 28.10.2026).
// v7 (CD "TN Etusivu mobiili v7", Heikki 30.10.2026): Päivän visa kuvakorttina, Synttärit A (iso ikä), aiheet 16:10-kuvina
// kolmeen sarakkeeseen, juhlabanneri, Lapsille C (kuva pelistä). 1.1.2027: peliperheet pelikorttien tilalla, Kokeile heti, Lasten visat ja Porukalle-banneri.
// Desktop johdettu mobiilista (ei erillistä CD-mallia).
// Data: lib/etusivu5.ts. CSS: app/(tn20)/etusivu-v5.css (luokat .tn-es-*, mobile-first).
// Seuranta: jokainen osio kantaa data-tn-entry="etusivu:<osio>" (lib/seuranta.ts).
// Ei aputekstejä: otsikko, kortti, nappi (poikkeus: Lapsille-esittely, Heikki 30.10. v9). Osio-otsikon yläpuolella vain kicker-määrä.
import type { CSSProperties } from "react";
import { preload } from "react-dom";
import type { EtusivuData, TiesitkoKohde } from "@/lib/etusivu5";
import PelattuTanaan from "./PelattuTanaan";
import SaaniekkaKortti from "./SaaniekkaKortti";
import PaivanVisaV5 from "./PaivanVisaV5";
import Juhlabanneri from "./Juhlabanneri";
import IkaLaskuri from "./IkaLaskuri";
import MikaMaaBanneri from "./MikaMaaBanneri";
import KelikameraNosto from "./KelikameraNosto";
import ReittiNosto from "./ReittiNosto";
import { kuvanSrcSet } from "@/lib/kuvaVariantit";
import { Kuva, KUVA_SIZES, lw, pisin } from "./osat";
import HakuLaatikko from "@/components/tn20/haku/HakuLaatikko";
import KerrostaloKortti from "./KerrostaloKortti";
import { kerrostaloNakyvissa } from "@/lib/alypelit/pelit";
import Hubibanneri from "@/components/tn20/hubi/Hubibanneri";
import Perhekortti from "@/components/tn20/hubi/Perhekortti";
import { ETUSIVUN_PERHEET, peliperhe } from "@/lib/peliperheet";
import SynttariTila from "./SynttariTila";
import Promorivi from "@/components/tn20/promo/Promorivi";
import AikamatkaNosto from "@/components/tn20/aikamatka/AikamatkaNosto";

type D = NonNullable<EtusivuData>;

/** Synttärit ovat visa: sama nimi rivissä ja isossa kortissa (Heikki 1.1.2027). */
const SYNTTARIVISA = { vakio: "Päivän synttärivisa", pyorea: "Pyöreiden synttärivisa", muisto: "Muistopäivän visa" };

function PaivanPelit({ d }: { d: D }) {
  const { pvm, visa, mikaMaa, kelikamera, reittipeli, saa, sankari } = d.paivanPelit;
  /* Kolmas paikka: viikkokierto (lib/paivanPaikka.ts). */
  const slotti = kelikamera ? "kelikamera" : reittipeli ? reittipeli.slug : mikaMaa ? "mika-maa" : null;
  const mmPelattava = !!slotti;
  /* "n/3 pelattu tänään" vasta kun päiväpelejä (Päivän visa, Mikä maa?) on ≥ 2 pelattavana; Synttärit ei ole päiväpeli. */
  const paivapeleja = [visa, mmPelattava, saa].filter(Boolean).length;
  const maara = [visa, mmPelattava, saa, sankari].filter(Boolean).length;
  return (
    <section className="tn-es-pp" aria-labelledby="tn-es-pp-h" data-tn-entry="etusivu:paivan-pelit">
      {/* v7: otsikko ja päivämäärä samalla rivillä (päivämäärä ei enää kickerinä otsikon yläpuolella). */}
      <div className="tn-es-pp-paa">
        <h2 id="tn-es-pp-h" className="tn-es-h2 tn-es-h2--iso">Päivän pelit</h2>
        <span className="tn-es-pp-pvm">{pvm.pitka}</span>
        {paivapeleja >= 2 && (
          <PelattuTanaan visaId={visa?.quizId ?? null} sankariId={sankari?.quizId ?? null} slotti={slotti} saa={!!saa} tanaan={d.today.iso} maara={maara} />
        )}
      </div>
      <div className="tn-es-pp-ruudukko">
        {visa && <PaivanVisaV5 k={visa} />}
        <div className="tn-es-pp-sivu" data-yksi={!slotti || undefined}>
          {saa && <SaaniekkaKortti {...saa} entry="etusivu:saaniekka" muoto="rivi" />}
          {/* Synttärit A (v7 1b): iso ikä täyttää oikean puolen. Muistopäivänä "vuotta syntymästä".
              Nappi nimeää visan (31.10.); U+200B yhdysmerkin jälkeen, koska Safari ei katkaise siitä keep-all-tilassa. */}
          {sankari && !saa && (
            <a className="tn-es-synt" href={sankari.playHref} data-tn-entry="etusivu:synttarit" aria-label={`Pelaa ${sankari.nimi} -visa`}>
              <span className="tn-es-synt-kuva">
                <Kuva src={sankari.kuva} pos={sankari.kuvaPos} luokka="tn-es-synt-img" sizes="(min-width: 1100px) 180px, 132px" />
              </span>
              <span className="tn-es-synt-teksti">
                <span className="tn-es-synt-yla">
                  <span className="tn-es-kicker tn-es-kicker--oranssi">
                    {SYNTTARIVISA[sankari.tapaus]}
                  </span>
                  <span className="tn-es-synt-ika">
                    <IkaLaskuri ika={sankari.ika} />
                    <span>{sankari.tapaus === "muisto" ? "vuotta syntymästä" : "vuotta"}</span>
                  </span>
                  <span className="tn-es-synt-h" style={lw(sankari.nimi)}>{sankari.nimi}</span>
                </span>
                {/* Heikki 11.11.: lyhyt "Pelaa visa"; visan nimi linkin aria-labelissa. */}
                <span className="tn-es-nappi tn-es-synt-nappi">Pelaa visa</span>
              </span>
            </a>
          )}
          {kelikamera ? <KelikameraNosto {...kelikamera} entry="etusivu:kelikamera" muoto="rivi" /> : reittipeli ? <ReittiNosto {...reittipeli} /> : mikaMaa && <MikaMaaBanneri href={mikaMaa.href} vihje={mikaMaa.vihje} />}
        </div>
      </div>
      <div className="tn-es-pp-ala">
        {/* Päivän älypeli (Heikki 25.12.2026). */}
        {kerrostaloNakyvissa(d.today.iso) && <KerrostaloKortti iso={d.today.iso} />}
        {/* Siirtymävaiheen kapea Synttärit-rivi (Heikki 14.12.2026), samalla rivimallilla kuin juhlan lasten visa. */}
        {sankari && saa && (
          <a className="tn-es-ljn tn-es-synr" href={sankari.playHref} data-tn-entry="etusivu:synttarit" aria-label={`Pelaa ${sankari.nimi} -visa`}>
            <span className="tn-es-ljn-kuva"><Kuva src={sankari.kuva} pos={sankari.kuvaPos} luokka="tn-es-ljn-img" sizes="96px" /></span>
            <span className="tn-es-ljn-teksti">
              <SynttariTila quizId={sankari.quizId} tanaan={d.today.iso} nimi={SYNTTARIVISA[sankari.tapaus]} />
              <span className="tn-es-ljn-h" style={lw(sankari.nimi)}>{sankari.nimi}, {sankari.tapaus === "muisto" ? `${sankari.ika}\u00a0vuotta syntymästä` : `${sankari.ika}\u00a0vuotta`}</span>
            </span>
            <span className="tn-ri-nappi">Pelaa<span className="tn-es-synr-visa">&nbsp;visa</span></span>
          </a>
        )}
      </div>
    </section>
  );
}

/* Tiesitkö?-kierto (Heikki 31.10.2026): kaikki koukut ovat HTML:ssä, oletus näkyvissä ja muut hidden. Heti korttien
   perässä ajettava skripti arpoo näytettävän ennen piirtoa (ei välähdystä): kävijän näkemättömät ensin (localStorage
   tn_tt_nahty), teemakaudella 70 % teemasta ja 30 % yleispoolista. Kortit ovat staattisia palvelinkomponentteja, joten
   React ei palauta hidden-attribuuttia hydraatiossa (suppressHydrationWarning). Piilotettujen korttien lazy-kuvia ei
   ladata. Mittaus: näyttö (≥ 50 % näkyvissä, kerran) ja klikkaus → kirjaa_nosto, slotti "tiesitko". */
const TT_KIERTO = `(function(){try{
var a=[].slice.call(document.querySelectorAll("a[data-tt]"));if(!a.length)return;
var K="tn_tt_nahty",n=[];try{n=JSON.parse(localStorage.getItem(K)||"[]")}catch(e){}
var id=function(x){return x.getAttribute("data-id")},uusi=function(x){return n.indexOf(id(x))<0};
var t=a.filter(function(x){return x.hasAttribute("data-teema")}),y=a.filter(function(x){return!x.hasAttribute("data-teema")});
var tu=t.filter(uusi),yu=y.filter(uusi);
if(!tu.length&&!yu.length){var v0=n[n.length-1];n=[];var eri=function(x){return a.length<2||id(x)!==v0};tu=t.filter(eri);yu=y.filter(eri)}
var p=tu.length&&(!yu.length||Math.random()<0.7)?tu:yu;var v=p[Math.floor(Math.random()*p.length)];
a.forEach(function(x){x.hidden=x!==v});
n.push(id(v));if(n.length>300)n=n.slice(-300);try{localStorage.setItem(K,JSON.stringify(n))}catch(e){}
var U=__U__,A=__A__;if(!U||!A)return;
var k=function(e){try{fetch(U+"/rest/v1/rpc/kirjaa_nosto",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json",apikey:A,Authorization:"Bearer "+A},body:JSON.stringify({p_slotti:"tiesitko",p_tapahtuma:e,p_quiz:v.getAttribute("data-quiz"),p_kategoria:id(v)})}).catch(function(){})}catch(e){}};
v.addEventListener("click",function(){k("klikkaus")});
if("IntersectionObserver"in window){var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();k("naytto")}},{threshold:.5});o.observe(v)}
}catch(e){}})();`
  .replace("__U__", JSON.stringify(process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""))
  .replace("__A__", JSON.stringify(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""));

function TiesitkoKortti({ t, nakyy, lcp }: { t: TiesitkoKohde; nakyy: boolean; lcp: boolean }) {
  const i = t.kysymys.lastIndexOf(t.korostus);
  const alku = i >= 0 ? t.kysymys.slice(0, i) : t.kysymys;
  const loppu = i >= 0 ? t.kysymys.slice(i + t.korostus.length) : "";
  return (
    <a className="tn-es-tt" href={t.href} data-tn-entry="etusivu:tiesitko" data-tt="" data-id={t.id} data-quiz={t.quizId}
      data-teema={t.teema ? "" : undefined} hidden={!nakyy} suppressHydrationWarning>
      <span className="tn-es-tt-kuva">
        <Kuva src={t.kuva} pos={t.kuvaPos} luokka="tn-es-tt-img" eager={lcp} />
      </span>
      <span className="tn-es-tt-teksti">
        <span className="tn-es-tt-yla">
          <span className="tn-es-tag tn-es-tag--syaani">Tiesitkö?</span>
          <span className="tn-es-tt-kicker">{t.kicker}</span>
        </span>
        <span className="tn-es-tt-h" style={{ "--lw": Math.max(pisin(t.kysymys.replace(/[?.,!:;”"]/g, "")), t.korostus.length + 2) } as CSSProperties}>
          {alku}
          {i >= 0 && <mark>{t.korostus}</mark>}
          {loppu}
        </span>
        {/* v7: ääriviivanappi syaanina — lime on varattu Päivän visalle ja juhlabannerille. */}
        <span className="tn-es-nappi tn-es-tt-nappi">Ota selvää</span>
      </span>
    </a>
  );
}

function Tiesitko({ t, lcp }: { t: NonNullable<D["tiesitko"]>; lcp: boolean }) {
  const oletus = t.kohteet[t.oletus];
  /* Mobiilin LCP (Lighthouse 29.10.): esilataus vain, jos Päivän visa -kortissa ei ole kuvaa (v7: kuvakortti on LCP).
     Kierron takia esiladataan vain oletus; arvottu kortti lataa kuvansa heti näkyviin tultuaan. */
  if (lcp && oletus.kuva) preload(oletus.kuva, { as: "image", fetchPriority: "high", imageSrcSet: kuvanSrcSet(oletus.kuva), imageSizes: KUVA_SIZES });
  return (
    <>
      {t.kohteet.map((k, i) => <TiesitkoKortti key={k.id} t={k} nakyy={i === t.oletus} lcp={lcp && i === t.oletus} />)}
      <script dangerouslySetInnerHTML={{ __html: TT_KIERTO }} />
    </>
  );
}

function Aiheet({ a }: { a: D["aiheet"] }) {
  return (
    <section className="tn-es-osio" aria-labelledby="tn-es-aiheet-h" data-tn-entry="etusivu:kokoelmat">
      <div className="tn-es-otsake">
        <span className="tn-es-kicker">{a.kicker}</span>
        <h2 id="tn-es-aiheet-h" className="tn-es-h2">Pelaa aiheittain</h2>
      </div>
      <div className="tn-es-aiheet">
        {a.tiilet.map((x) => (
          <a key={x.slug} className="tn-es-aihe" href={x.href}>
            <span className="tn-es-aihe-kuva">
              <Kuva src={x.kuva} pos={x.kuvaPos} luokka="tn-es-aihe-img" sizes="(min-width: 1100px) 220px, (min-width: 700px) 25vw, 33vw" />
            </span>
            <span className="tn-es-aihe-nimi" lang="fi">{x.nimi}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* Peliperheet: pelit ovat hubeissaan, joten uusi peli ei pidennä etusivua. */
function ValitsePeli() {
  return (
    <section className="tn-es-osio" aria-labelledby="tn-es-pelit-h" data-tn-entry="etusivu:hubit">
      <h2 id="tn-es-pelit-h" className="tn-es-h2">Valitse peli</h2>
      <div className="hb-perheet hb-perheet--etusivu">{ETUSIVUN_PERHEET.map((p) => <Perhekortti key={p} perhe={peliperhe(p)} />)}</div>
    </section>
  );
}

/* Juhlan lasten visa juhlabannerin alla (Heikki 5.12.2026): HubRivit-mallinen rivi, kuva 96 × 72 + lajimerkki + visan nimi. */
function LastenJuhla({ l }: { l: NonNullable<D["lastenJuhla"]> }) {
  return (
    <a className="tn-es-ljn" href={l.href} data-tn-entry="etusivu:lapset-juhla">
      <span className="tn-es-ljn-kuva">{l.kuva && <Kuva src={l.kuva} pos="72% 55%" luokka="tn-es-ljn-img" sizes="96px" />}</span>
      <span className="tn-es-ljn-teksti">
        <span className="tn-es-ljn-kicker">Lapsille · {l.ika.replace("-", "–")} v</span>
        <span className="tn-es-ljn-h">{l.otsikko}</span>
      </span>
      <span className="tn-es-ljn-nuoli" aria-hidden="true">→</span>
    </a>
  );
}

function Juhla({ b, lapset }: { b: NonNullable<D["juhla"]>; lapset: D["lastenJuhla"] }) {
  return lapset ? (
    <div className="tn-es-jb-ryhma">
      <Juhlabanneri b={b} />
      <LastenJuhla l={lapset} />
    </div>
  ) : <Juhlabanneri b={b} />;
}

function Juontajat({ j }: { j: D["juontajat"] }) {
  return (
    <section className="tn-es-osio" aria-labelledby="tn-es-juontajat-h" data-tn-entry="etusivu:juontajat">
      <div className="tn-es-otsake">
        <span className="tn-es-kicker">Visajuontajat</span>
        <h2 id="tn-es-juontajat-h" className="tn-es-h2">Laura ja Mikko suosittelevat</h2>
      </div>
      <div className="tn-es-juontajat">
        {j.map((h) => (
          <a key={h.key} className="tn-es-juontaja" href={h.href}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="tn-es-juontaja-img" src={h.kuva} alt={h.nimi} loading="lazy" />
            <span className="tn-es-juontaja-teksti">
              {/* v9: yläotsikko "Tietovisa" + visan nimi; koukkukysymys visasta (ei sitaattimerkkejä). */}
              <span className="tn-es-juontaja-otsake">
                <span className="tn-es-juontaja-laji">Tietovisa</span>
                <span className="tn-es-juontaja-h" style={lw(h.visa)}>{h.visa}</span>
              </span>
              <span className="tn-es-juontaja-koukku">{h.koukku ? h.teaser : `”${h.teaser}”`}</span>
              {/* Heikki 11.11.: tumma toissijainen nappi kuten Promo-kortissa; lime vain Päivän visassa (UI-laatusääntö 5). */}
              <span className="tn-es-nappi">Pelaa</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

function Promo2({ p }: { p: NonNullable<D["promo2"]> }) {
  return (
    <div className="tn-es-promo-paikka" data-tn-entry="etusivu:promo2">
      <a className="tn-es-promo tn-es-promo--2" href={p.href} rel="noopener">
        <span className="tn-es-promo-kuva">
          <Kuva src={p.kuva} luokka="tn-es-promo-img" />
        </span>
        <span className="tn-es-promo-teksti">
          <span className="tn-es-kicker">{p.kicker}</span>
          <span className="tn-es-ootko-h">{p.otsikko}</span>
          <span className="tn-es-ootko-cta">{p.cta}</span>
        </span>
      </a>
    </div>
  );
}

/* Puhelimessa kuva pelistä, leveämmillä matala banneri ja Lasten visojen pääkuva. Selain lataa vain näytettävän kuvan. */
const LAPSET_LEVEA = "/20/lapset/aihe-elaimet.webp";
function Lapset({ l }: { l: NonNullable<D["lapset"]> }) {
  return (
    <div className="tn-es-lapset" data-tn-entry="etusivu:lapset">
      <a className="tn-es-lapset-kuva" href={l.href} tabIndex={-1} aria-hidden="true">
        <picture>
          <source media="(min-width: 700px)" srcSet={kuvanSrcSet(LAPSET_LEVEA) ?? LAPSET_LEVEA} sizes="(min-width: 1100px) 420px, 240px" />
          <Kuva src="/20/lapset/etusivu-peli.webp" luokka="tn-es-lapset-img" sizes="132px" />
        </picture>
      </a>
      <div className="tn-es-lapset-teksti">
        {/* v9 (Heikki 30.10.): lyhyt esittelyteksti otsikon alla. */}
        <span className="tn-es-lapset-otsake">
          <a className="tn-es-lp-h" href={l.href}>Tietoniekka lapsille</a>
          <span className="tn-es-lapset-rivi">Kuva- ja äänivisoja <span className="tn-es-ehja">4–12-vuotiaille</span>. Vinkit auttavat, jos vastaus ei heti löydy.</span>
        </span>
        <div className="tn-es-lapset-iat">
          <a className="tn-es-nappi" href={`${l.href}?ika=4-7`}>4–7 v</a>
          <a className="tn-es-nappi" href={`${l.href}?ika=8-12`}>8–12 v</a>
        </div>
      </div>
    </div>
  );
}

/* Neljä hyväksyttyä pelipromoa: puhelimessa vieritettävä rivi, tietokoneella Promorivi. Pelit ja aiheet: lib/promo/kokeile.ts. */
function KokeileHeti({ promot }: { promot: D["kokeile"] }) {
  return (
    <section className="tn-es-osio tn-es-kokeile" aria-labelledby="tn-es-kokeile-h" data-tn-entry="etusivu:kokeile">
      <h2 id="tn-es-kokeile-h" className="tn-es-h2">Kokeile heti</h2>
      <Promorivi promot={promot} entry={(avain) => `etusivu:kokeile:${avain}`} tilat />
    </section>
  );
}

export default function EtusivuV5({ d }: { d: D }) {
  return (
    <div className="tn-es5" data-tn-entry="etusivu:muu">
      {/* Haku (Heikki 16.11.2026): näkyvä kenttä Päivän pelien yläpuolella. */}
      <div className="tn-haku-etusivu"><HakuLaatikko id="tn-haku-etusivu-q" entry="etusivu:haku" /></div>
      <PaivanPelit d={d} />
      <ValitsePeli />
      {d.kokeile.length > 0 && <KokeileHeti promot={d.kokeile} />}
      <Aiheet a={d.aiheet} />
      {d.tiesitko && <Tiesitko t={d.tiesitko} lcp={!d.paivanPelit.visa?.kuva} />}
      {/* Yksi paikka, kaksi sisältöä: juhlan lähestyessä juhlabanneri, muuten Aikamatka. */}
      {d.juhla ? <Juhla b={d.juhla} lapset={d.lastenJuhla} /> : <AikamatkaNosto entry="etusivu:aikamatka" />}
      {d.juontajat.length > 0 && <Juontajat j={d.juontajat} />}
      {d.promo2 && <Promo2 p={d.promo2} />}
      {d.lapset && <Lapset l={d.lapset} />}
      {d.porukalle && <Hubibanneri b={d.porukalle} entry="etusivu" />}
    </div>
  );
}
