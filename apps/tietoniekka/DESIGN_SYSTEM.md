# Tietoniekka — design system (komponentit ja säännöt)

> Luotu 18.10.2026 (UI-laatu, kokoelmasivut kierros 1, T9). Ilme on lukittu (Neon Night: `#131109`,
> lime `#B6FF3C`, kulta `#E8A320`). Tämä tiedosto kirjaa jaetut komponenttiluokat ja käyttösäännöt.
> UI-laadun yleissäännöt: `CLAUDE.md` → UI-LAATUSÄÄNNÖT ja skilli `tietoniekka-ui-laatu`.
> Tyylit: `app/(tn20)/tn20.css`, ellei toisin mainita. Puhdas CSS, ei Tailwindia.
>
> **Ylläpito (Heikki 16.12.2026):** jokainen merkittävä käyttöliittymäuudistus päivittää tämän tiedoston samassa haarassa
> (ks. `CLAUDE.md` → DESIGN_SYSTEM.md ajan tasalla). Vanhentunut kohta korjataan tai poistetaan, ei jätetä rinnalle.

## Toimintakehotteet

| Luokka | Mihin | Muoto |
|---|---|---|
| `.tn-cta-lime` | Sivun **yksi** ensisijainen toiminto (hero, poimintakortti, pelin "Aloita visa" / "Seuraava") | Lime-pilleri, tumma teksti, versaali. Koko ja fontti tulevat kortin omasta luokasta; tämä omistaa värin, muodon ja hoverin. |
| `.tn-card-cta` | Kokoelmasivujen **korttikehote** listakorteissa | Teksti aina **"Pelaa →"**. 13 px, paino 700, versaali, `letter-spacing: .06em`. Väri `var(--teema-aksentti, var(--tn-lime))`. Ei taustaa, ei pilleriä. `<span>` kortin sisällä — kortti itse on linkki, ei sisäkkäistä `<a>`:ta. |

**Sääntö:** kokoelmasivujen korttikehote on aina `.tn-card-cta` ("Pelaa →"). Lime-pilleri vain sivun
yhdelle ensisijaiselle toiminnolle. Teemaväri asetetaan kortin omassa säännössä muuttujalla
`--teema-aksentti` (esim. `.tnu-start { --teema-aksentti: color-mix(in srgb, currentColor 75%, #fff); }`),
ei `color`-ominaisuudella. Kuvan päälle tulevaan tekstikorttiin ei lisätä kehotetta, jos siinä ei sitä jo ole.
Tila "Tulossa" (ei pelattavissa) on metarivi, ei kehote.

## Metarivi

| Luokka | Mihin | Muoto |
|---|---|---|
| `.tn-card-meta` | Vuosi, maa, aihe, stadion, rooli. **Kysymysmäärä vain, kun se poikkeaa kymmenestä** (Megavisat 20–50, viikkovisa 15, "Kuka sanoi?" 15 — Heikki 19.10.2026). Vaikeustasoa ei näytetä koskaan. | 12 px, paino 600, `var(--tn-text-muted)`, ei versaalia. |

Kortin oma metaluokka (esim. `.tnk-cardmeta`, `.tnh-quiz-meta`) saa määrittää vain asettelun
(flex, gap); typografia tulee `.tn-card-meta`:sta.

## Tietovisan suositukset (Heikki 15.–16.12.2026)

Pääsuositus `components/tn20/suositukset/Suositukset.tsx` (+ `suositukset.css`). Suosittelu: `lib/seuraavaksi/pilotit.ts`,
toimituksellinen ohjaus `lib/seuraavaksi/toimitus.ts`, mittaus `lib/seuraavaksi/siirto.ts`. Mittarit ja jatkokehitys:
`docs/SUOSITUKSET_1_2.md`. Tarkistus: `scripts/suositukset-tarkistus.ts`.

- **Käyttö:** Visasivu 3:n tulos (alla), myös Päivän visa (27.12.2026). Vanha `TulosNakyma12` ja visasivun vanhat ristiinnostot on
  poistettu koodista. Kuvavisat ja viikkovisa käyttävät pelien tulosrunkoa (2.1.2027).
- **Pääsuositus:** otsake "Seuraava visa" → visan nimi → visan ensimmäinen kysymys vastausvaihtoehtoineen. Vastaus aloittaa visan
  suoraan (`?aloita=1&k=…&sk=…`). Jos sopivaa visaa ei ole, otsake "Seuraava peli" ja Pelaa-nappi (lime). Vaihtoehdot kahteen
  sarakkeeseen vain ≥ 380 px ja kun jokainen sana ≤ 15 merkkiä.
- **Ei kampanjanostoja** (visapaketit, juhlanostot) tuloksen alla: ne kilpailevat suositusten kanssa.
- **Pääsuosituksen alla** (Heikki 1.1.2027): oman kokoelman banneri → Kokeile heti → Ajankohtaista nyt → Lisää pelattavaa. Säännöt: Visasivu 3 → Tuloksen nostot.

## Tekstikoot (mobiili)

- Badget, chipit ja versaalimerkinnät ≥ 11 px. Kaikki muu teksti ≥ 12 px. Kontrollit (suodattimet) ≥ 12 px.
- Poikkeus: `aria-hidden`-koristeteksti.

## Henkilökuvat

- Ei kuvia suoraan Wikimediasta. `henkiloKuva(url)` (`lib/henkilokuvat.ts`) palauttaa oman kopion
  (`public/20/henkilot/k/`, 320 px leveä, alkuperäinen kuvasuhde) tai `null` → nimikirjaimet/siluetti.
- Krediitit `lib/henkilokuvalahteet.ts` → `/kuvien-lahteet`. Sallitut lisenssit: CC0, PD, CC BY, CC BY-SA.

## Järjestämispelin saavutettavuusmalli

Reittipelien (Kuntaliitos, Rajanaapurit, Junankuljettaja — `components/tn20/reittipeli/ReittipeliClient.tsx`;
Vaalipiiriketju — `components/tn20/vaalipiiriketju/VpkClient.tsx`) malli. Kaikki tulevat järjestämispelit (Laita järjestykseen, Ikäjärjestys, Järjestä) tehdään tämän mukaan.

1. **Lista:** järjestettävät kortit ovat `role="list"`-säiliössä (`aria-label` = mitä järjestetään),
   jokainen kortti `role="listitem"` + `tabIndex={0}`.
2. **Kuvaava `aria-label` kortille:** nimi, tarkenne ja paikka — esim. "Kiina, Aasia. Paikka 3 / 8.
   Siirrettävä." Lukitut päät: "…Reitin kiinnitetty lähtö, paikka 1 / 8."
3. **Valinta:** Enter/välilyönti valitsee kortin (`aria-pressed`), toinen napautus/Enter vaihtaa paikkaa.
4. **Nuolinäppäimet:** ↑/↓ siirtää fokusoitua korttia yhden paikan; lukittuja päitä ei voi ohittaa.
   Fokus pysyy siirretyssä kortissa (`requestAnimationFrame(() => kortti.focus())`).
5. **`aria-live="polite"`-ilmoitus jokaisesta siirrosta:** "Kiina siirtyi paikalle 3." (näkymätön
   `.kl-sr`-kappale). Tarkistuksen tulos samassa tai `role="status"`-alueessa.
6. **Raahaus on lisä, ei ainoa tapa:** hiiri liikkeestä, kosketus pitkästä painalluksesta. Kaikki onnistuu
   ilman raahausta.
7. Oikein/väärin ei ole pelkkä väri: rinnalla ✓/✗ tai teksti.

## Kokoelmarunko (19.10.2026)

Sivut piirtää nykyään **Kokoelmarunko 3** (oma lukunsa alempana). Ensimmäisen rungon komponentit (`components/tn20/runko/KokoelmaRunko.tsx`,
`runko.css`) poistettiin 27.12.2026, joten alla V1–V7 ovat taustaa: jos ne ja Kokoelmarunko 3 eroavat, Kokoelmarunko 3 voittaa. Voimassa ovat
yhä datakerros ja asetukset: kokoelma on asetus `lib/kokoelmat/<slug>.ts` (tyyppi `lib/kokoelmat/tyypit.ts`), visat tulevat osioihin
`quizzes.section_tags`-tagista (`haeRunkoData`, `lib/kokoelmat/data.ts`). Ei sivukohtaista komponenttia.

- **V1 hero** · eyebrow → h1 (koko pisimmästä sanasta, riviväli 1.04, jotta ääkkösten pisteet eivät osu ylempään riviin) → ingressi (≤ 2 riviä) → tilastorivi → yksi
  `.tn-cta-lime` "Pelaa: <visan lyhyt nimi>" (ajatusviivaa edeltävä osa, enintään 2 riviä 390 px:ssä) ja sen selite napin oikealla puolella pystykeskitettynä.
  **Matala** (Heikki 21.10.2026): desktop ~340 px (h1 enintään 64 px), mobiilin kuva 150 px — ensimmäinen korttirivi kuvineen näkyy 1440 × 900:ssa
  ilman vieritystä. Herokuva `<picture>`: mobiili (< 900 px) `<nimi>-800.webp`, desktop 1600 px, esilataus mediaehdolla.
- **V2 oma edistyminen** · vain `METAPELI_ENABLED`-lipun takana (esikatselussa `?metapeli=1`), samoin
  mestaruusmerkit, tasot ja korttien ✓-tulosmerkki. **Oma eteneminen näkyy aina** (Heikki 20.10.2026):
  osiochipit "Pääkaupunkiseutu 2/3", osion otsikko "12 visaa · 4 pelattu"
  anonyymista pelihistoriasta (`tn_played_quizzes`). Ensikävijällä pelkkä visamäärä.
- **V3 osiochipit** · vain kun osioita ≥ 3; jokaisen osion lopussa "↑ <osioiden nimi>".
- **V4 tunnusosa** · valinnainen, **enintään yksi**. Kolme sallittua tyyppiä:
  1. navigaatio, joka korvaa V3:n (aikajana, nyt vain Kokoelmarunko 3:ssa),
  2. yhdellä silmäyksellä luettava tieto, jota sivulla ei muuten ole (synttärit; Euroviisujen sijoitusnauha on nyt Kokoelmarunko 3:ssa),
  3. **kokoelman ydinpelin kuvabanneri** (Heikki 20.10.2026), kun banneri kertoo pelimuodosta paremmin kuin
     tavallinen pelikortti. Peli pysyy myös pelihyllyssä (V6). Ei käytössä: Vaalit ja Luonto siirtyivät uusiin runkoihin.
- **V5 kortit** · A (kuva 16:10 + teksti) ja C (listarivi). **Ei leveää B-korttia** (Heikki 21.10.2026: leveä ~2:1-kortti rajasi pysty-, neliö- ja 4:3-kuvat kaistaksi, eikä "kuva oikealla" -muunnelma ollut tyylikäs) — osion ensimmäinen tai nostettu visa on vain ensimmäisenä samassa A-koossa. S1: jokainen kuvallinen visa on A-kortti (myös 9. visasta alkaen ja vaikka kuvallisia olisi vain kaksi), C-rivi vain kuvattomalle. S2: täydet rivit — mobiili 6 (2 × 3), tabletti 6 (3 × 2), desktop 8 (4 × 2), sitten "Näytä kaikki N visaa", joka avaa loput kokonaisina kortteina paikallaan. Grafiikka (`kuvaSovitus: "contain"`) kokonaisena vaalealla levyllä.
- **V6 pelit** · `lib/pelimuodot.ts` (pelimuotorekisteri, `serves`).
- **Kumpi?-teemat kokoelmissa** (Heikki 20.12.2026) · valmiit Kumpi?-teemat ovat pelihyllyn kortteja rekisteristä
  `KUMPI_KOKOELMIIN` (`lib/pelimuodot.ts`): Jääkiekko (Suomikiekon legendat, Liiga, Oma seura), Urheilu, Kaupungit (Suomi),
  Matkakohteet (Maailma), Tähdet ja legendat (Ihmiset), Historia (Historia, Suomen historia), Musiikki, Nostalgia, Tiede,
  Kulttuuri (Kirjat), TV (TV-sarjat), Elokuvat (Elokuvat), Jalkapallo (Jalkapallo), Vaalit (Politiikka; neljä viimeistä 24.12.2026). Kuva = Kumpi?-hubin rivikuva. Sama rekisteri syöttää visojen loppunäkymien "sama aihe, toinen pelimuoto"
  -ehdotukset (`serves`), joten jokainen visa voi viedä kokoelman Kumpi?-kierrokseen. Kumpi?-pelistä ei ehdoteta toista
  Kumpi?-teemaa (`pelienJatko.ts`). Kokoelma, jolla on jo Kumpi?-banneri (Nostalgia), ei näytä korttia toiseen kertaan.
  Uusi teema: laatuportti `scripts/kumpi-laatu.ts`, sitten rivi rekisteriin. Vaalit ei saa Ihmiset-teemaa (sekoittaa poliitikot muihin).
- **Järjestä** (yhdistetty peli 31.12.2026): ks. Järjestä · Kortti kerrallaan. Uusi pakka: laatuportti `scripts/jarjesta-laatu.ts`, sitten
  `ryhma` ja tarvittaessa `luettelonimi` (`lib/jarjesta/pakat.ts`). Kortin ja luettelon nimi on lyhyt (`kortti.otsikko`).
- **Pelimuotokortit** (Juhlat 14.12.2026, `components/tn20/pelimuotokortti/`) · pelimuodon tunnistaa väristä ja kuviosta,
  ei valokuvasta: koralli #FF7A59 = Kaksi totta, sininen #45C8F0 = Kumpi?, violetti #A78BFA = Järjestä, lila #B8A6FF = Yhdistä. Värit on varattu
  pelimuodoille; visakortit ja -rivit ovat neutraaleja. Otsikkona pelin kysymys, pelimuodon nimi yläpuolella.
- **Haaste pelimuotokortissa** (Juhlat 14.12.2026, `haaste`-prop, sisältö `lib/jouluhaasteet.ts`) · kortissa on päivän oikea
  väitekolmikko, pari tai rivi, ja napautus avaa pelin samasta kohdasta vastaus annettuna. Väripinta on silloin pieni tunniste.
  Vastaukset ≥ 48 px, reuna pelimuodon värillä. Tiiviissä paikoissa (tulosnäkymä, visapaketti) kortti ilman haastetta.
- **Pelattu-tieto** · visat `tn_played_quizzes` (myös lasten visat 14.12.2026 alkaen), pelit ja visapaketit `tn_pelatut_pelit`
  (`lib/pelatutPelit.ts`). Merkki on kultainen ✓, ei lime.
- **Lasten saareke** tummalla sivulla · `.lps-saareke` + kortit `components/tn20/lapset/LastenKortit.tsx` (samat kuin /lapset):
  #FFFAF0, 2 px #E2D6BF, pyöristys 20 px, teksti #0F1520.
- **V7 lisää kokoelmia** · `related` tai automaattisesti (sama pääteema, sitten suosituimmat; `lib/kokoelmat/rekisteri.ts`).
- **Teemaväri** · `accent` = mestaruuden väri rekisteristä. Isot tekstit (h1-korostus, eyebrow) käyttävät sitä
  sellaisenaan; korttikehote `.tn-card-cta` saa vaalennetun version (`color-mix(… 85 %, #fff)`),
  koska tummimmat teemavärit (Musiikin violetti) jäivät korttipinnalla alle 4,5:1:n.
- **Siirto rungolle** (vaihe 3) · osiotagit migraatiolla nykyisistä käsilistoista, visamäärä tarkistetaan
  ennen/jälkeen; entiset "Tietoniekka suosittelee" -nostot osioiden `featured`-B-korteiksi; vanhat
  `?suodata=`-linkit ohjataan middlewaressa `#osio-<slug>`-ankkuriin.

## Yhtenäisyys ja kuvitus (Heikki 21.10.2026)

**Yhtenäisyys = sama kehys, ei sama minimalismi.** Pelikehys (K1 palkki ja paluu, K4 tulosjärjestys) on yhteinen,
mutta pelin oma selittävä visuaalisuus säilyy: studiokuvat, logot, kasvoketjut, kartat, kuvitukset ja kategoriaruudukot.
**Kuvitusta ei poisteta ilman Heikin hyväksyntää** — yhtenäistämisen nimissä poistettu kuvitus on regressio.
Aloitus, paluu ja tulosjärjestys: ks. seuraava luku.

## Pelikehys: aloitus, paluu ja tulos (päivitetty 16.12.2026)

Pelikehys = `components/tn20/pelikehys/`: K1 `Pelipalkki` (nimi, tila, paluu), K2 `PeliAloitus`, K4 `PeliTulos`.
Kysymys-, vastaus- ja palautenäkymä on Pelinäkymät 1.5 -runko `components/tn20/peli15/` (15.12.2026).
Tarkistus: `scripts/pelikehys-tarkistus.cjs` (aloitus, paluu, palkki, megan tulos) ja `scripts/tulos-tarkistus.cjs`.
`tulos-tarkistus.cjs` ilman osoitetta tarkistaa koodin (jokaisella pelillä seuraava peli), osoitteen kanssa jokaisen pelin tuloksen selaimessa.
Tietovisan tuloksen mittaa `visasivu-asettelu.cjs`.

### Aloitus

- **K2-aloitus** (`.pk-aloitus`, lime Aloita) peleissä, joissa valitaan ennen pelaamista: Tupla tai kuitti -aihe, Megavisat.
- **Järjestä alkaa suoraan rivistä** (31.12.2026): ei aloitusnäkymää, ohje on luettelosivun Pelin tausta -kohdassa.
- **Reittipeleillä oma valintanäkymä** (Karttapelit 2.4, 17.12.2026; ent. intro 1.11.2026): Kuntaliitos, Rajanaapurit ja
  Osavaltionaapurit alkavat yhteisestä haasteesta (viikon reitin juliste + lime `.kv-cta`) ja sen alla "Valitse oma alue"
  -pillereistä (`.kv-alueet`) + "Arvo reitti". Junankuljettaja alkaa tasovalinnasta. Ei K2-aloitusta. Ks. Karttapelit 2.4.
- **Vaalipiiriketju alkaa suoraan laudalta** (Heikki 21.10.2026): ketju ja kortit ensimmäisessä ruudussa.
- **Kelikamera 1.5 alkaa suoraan kuvasta** (Heikki 16.12.2026): ei aloitusnäkymää eikä Ohita-nappia; kuva, viisi
  hinnoiteltua vihjenappia (aihe + hinta) ja arvauskenttä ensimmäisessä ruudussa. Desktop ≥ 900 px kaksi saraketta
  (kuva | vihjeet + syöte), 1366 × 768:ssa kuva, vihjeet ja Arvaa näkyvät yhtä aikaa. Sydämet + pisteet `Pelipalkki`n
  tilana. Luovutus on hillitty tekstilinkki vahvistuksella.
- **Kartanlukija alkaa suoraan tienviitasta ja kartasta** (vaihe 5, 31.12.2026): ei aloitusnäkymää, Näin pelaat pelin alla. Ks. Kartanlukija.
- **Pelimuodon hubi ei ole pelin aloitus.** Kumpi?, Yhdistä, Järjestä ja Tupla tai kuitti: Luettelosivu (alla). Karttapelit 2.4: oma
  rakenne. `/megavisat`: HUB-RUNKO (`CLAUDE.md`).

### Järjestä · Kortti kerrallaan (31.12.2026, pelimuotojen vaihe 4)

- **Yksi peli:** entisen Järjestä-pelin aiheet ja entisen Rakenna rivin mekaniikka. Rivissä on kaksi korttia, pelaaja sijoittaa neljä uutta
  oikeaan väliin tai reunalle. Oikea paikka paljastuu heti. Lista ei ole raahattava, joten Järjestämispelin saavutettavuusmalli ei koske sitä.
- **Koodi:** `components/tn20/jarjesta/RiviPeli.tsx`, kysymys ja nappien tekstit `lib/jarjesta/rivipeli.ts`, kierroksen arvonta `lib/jarjesta/rivit.ts`
  ja `kierros.ts`. Samassa rivissä ei ole kahta samaa arvoa. Ikäpakoissa vuosien ero on vähintään viisi (Heikki 31.12.2026).
- **Kausipakat** (joulu, uusivuosi) näkyvät luettelossa ja ehdotuksissa vain kaudella. Osoite toimii ympäri vuoden, kauden ulkopuolella noindex.
- **Vain oman kokoelman pakat** (`ryhma: null` tiedostossa `lib/jarjesta/pakat.ts`, Heikki 31.12.2026): kaupungit asukasluvun mukaan, F1-voitot,
  olympiamitalit ja kolme jalkapallopakkaa. Pelattavissa omassa osoitteessaan, mutta ei luettelossa, hubissa eikä tuloksen aihenapeissa.
- **Poistetut pakat** (16) ja Rakenna rivin vanhat osoitteet ohjataan `next.config.mjs`:ssä (`POISTETUT_PAKAT`, `RAKENNA_RIVI`).
- **Laatuportti** `scripts/jarjesta-laatu.ts`: arvot, vähimmäisero, nimen pituus (enintään 72 merkkiä), koukkupari ja päivän rivi.

### Luettelosivu (Heikki 2.1.2027, CC-brief 2, hyväksytyt mallit Kumpi? ja Järjestä)

Yhden pelimuodon kaikki aiheet: `/kumpi`, `/yhdista`, `/peli/jarjesta`, `/peli/tupla-tai-kuitti` ja `/kokoelma/kuvavisat`. Yksi pohja
`components/tn20/luettelo/Luettelo.tsx`, aiheet `lib/tietopelit/aiheet.ts` (`muodonAiheet`), kuvat, kysymykset ja ryhmät `lib/luettelo/hubi.ts`.
Uusi aihe tai pakka tulee sivulle ilman koodia. Oma luettelo vain, kun aiheita on vähintään kahdeksan (Kaksi totta, yksi tarua jää ilman).

- **Sivuovi, ei välietappi** (Heikki 31.12.2026): pelaajan polku on etusivu → perheen hubi → peli. Luetteloon tullaan hakukoneesta ja linkistä
  Kaikki aiheet, ei pelin nuolesta.
- **Järjestys:** murupolku → yläosa (nimi, arvolupaus, tietorivi aineistosta; vieressä peli auki) → Nyt-ryhmä → aiheryhmät → pelin oma lisäosa
  nappeina (`Nappiryhma`: Oma Liigaseura, liput maanosittain) ja vaikeustasot riveinä aiheittain (`Tasorivit`) → Muut tietopelit → Pelin tausta suljettuna. Ei promoa.
- **Avoin peli** (`AvoinPeli.tsx`): sama tehtävä ja vastaus kuin tuloksen seuraavassa pelissä (`jatko/Tehtavat.tsx`), pelin omalla värillä,
  **ei limeä**. Vastaus vie peliin paljastukseen. Oikeaa vastausta ei lähetetä selaimeen. Ylhäällä oikealla oma tulos tai Ei vielä pelattu.
- **Yläosa** (`Ylapeli.tsx`): Kumpi?-sivulla Päivän Kumpi? ja kuvavisoissa Viikon kuvavisa (`Viikonpeli.tsx`: avoimen pelin kokoinen kortti, kuva, kuvien määrä, aika ja Pelaa; ei kysymystä, koska yrityksiä on yksi viikossa). Kun se on pelattu, merkissä on tulos ja auki on
  seuraava pelaamaton aihe. Yhdistä: Yleisvisa. Järjestä: Päivän rivi. Tupla tai kuitti: päivän aihe ja potti.
- **Ryhmä:** yksi aihe auki (vaihtuu päivittäin), muut kuvakortteina. Nyt-ryhmä vain, kun ajankohtaisia aiheita on vähintään kaksi; yksi
  ajankohtainen aihe on auki omassa ryhmässään. Ainoa aihe on auki koko leveydellä, ei koskaan yksinäistä korttia.
- **Kuvakortti** (`Kuvakortti.tsx`): aiheen kuva, nimi ja esimerkkikysymys oikeasta sisällöstä, pelatulla oma tulos kuvan päällä (`OmaTulos`).
  Sama kuva on sivulla kerran. Ilman omaa kuvaa aiheen kuvake. Yhden henkilön kuva on levennetyssä kortissa tekstin vieressä, jotta kasvot eivät leikkaudu.
- **Rivit täyttyvät** oikeaan reunaan leventämällä kortteja (`lib/luettelo/rivit.ts`): puhelin 2, muut 4 saraketta, avoin peli 2 (≥ 1024 px).
- **Mittaus** (`data-tn-entry`): `<muoto>:auki:<aihe>`, `<muoto>:kortti:<aihe>`, `<muoto>:nappi`, `kumpi:seura`, `kuvavisat:viikko`, `kuvavisat:maanosat`, `kuvavisat:tasot`.
- **Näin pelaat on Pelin tausta -kohdan sisällä,** samoin pelin historia ja hakuteksti. Teksti on sivun HTML:ssä myös suljettuna.

### Tietopelin tulos: toinen aihe (päivitetty 2.1.2027)

- Toinen aihe on auki tuloksen vieressä (Pelin tulos ja seuraava peli, alla). Erillistä Pelaa toinen aihe -laatikkoa ei ole. Aiheiden
  järjestys `lib/tietopelit/toinenAihe.ts`: saman kokoelman aiheet, saman ryhmän aiheet, muut vuorotellen. Kumpi? ja Yhdistä: `lib/kumpi15/muutAiheet.ts`.
- Palautteessa ja tulosotsikossa ei ole huutomerkkiä: Oikein, Täydet pisteet, Hyvin pelattu.

### Ajankohtaisen aiheen sääntö (31.12.2026)

`lib/ajankohtaista.ts`. Sama lista ohjaa Tietopelit-hubin kärkeä ja luettelosivujen Nyt-ryhmää.

1. **Käsinnosto:** ylläpidon Countdownit-rivi, jolla on alkupäivä, loppupäivä ja tagina kokoelman slug (esim. `jaakiekko`). Päättyy itsestään.
2. **Kalenterin tapahtuma,** jonka kokoelma on `TAPAHTUMAT`-taulukossa (Euroviisut, MM-kisat, festarikesä, vappu, juhannus).
3. **Kausi koodissa** (`KAUDET`: joulu ja uusivuosi).
4. **Uusimmat:** kokoelmat, joihin on viimeksi julkaistu visoja. Kärki ei ole koskaan tyhjä.

Kärkeen pääsee ensimmäinen aihe, josta saadaan kolme eri pelimuotoa.

### Kumpi? · Kolme elämää (Heikki 29.12.2026, Claude Design, lukittu)

- **Käytössä kaikissa kokoelmissa** (Heikki 29.12.2026): 18 aihetta (`lib/kumpi15/aiheet.ts`, slug = kokoelma), Yleisvisa ja seurojen omat pelit.
  Vanhat teemaosoitteet ohjautuvat aiheeseen (`VANHAT_OSOITTEET`), Harry Potter on `/kumpi/kulttuuri?pakka=harry-potter`.
  `/kumpi` on luettelosivu. Päivän Kumpi? on vielä vanhaa kymmenen
  kysymyksen peliä (`lib/kumpi/`, `components/tn20/kumpi/`). Juhlat (joulu) näkyy vain joulukaudella. Yli 18 merkin sana ei pääse pariin.
- **Sääntö** (`lib/kumpi15/mitalit.ts`): 15 paria kolmessa erässä (Helppo, Tiukka, Hiuksenhieno), kolme elämää. Pronssi 5, hopea 10, kulta 15.
  Virheetön erä palauttaa yhden elämän (enintään kolmeen). Väärä vastaus vie elämän, ja peli jatkuu seuraavaan pariin.
- **Näkymät** `components/tn20/kumpi15/`: `PeliPalkki`, `KumpiPeli`, `KumpiLoppu` (tulos ja seuraava aihe auki, Pelaa uudelleen ja
  Jaa peli → suosittelumallin ehdotukset), `Kuviot`. Palvelinosa `PelinSivu.tsx`, tyylit `kumpi3.css`. Ei Näin pelaat -osiota eikä ohjetekstejä.
- **Kortin korkeus** seuraa ikkunan korkeutta (`--k3-muu`): pari ja kysymys mahtuvat ruudulle 320 × 568 -koosta alkaen ilman vieritystä.
- **Kuva** (`lib/kumpi15/laatat.ts`): henkilö, lippu, pelipaita, levy tai aiheen kuvake. Ei julisteita, ei seuralogoja.
- **Promo** (`promo/KuvaAlue.tsx`, laji `kumpi15`): pelin ensimmäinen pari, vaihtoehdon napautus aloittaa pelin vastaus annettuna.
- **Ennätys** selaimen muistissa (`lib/kumpi15/tallennus.ts`). Laatuportti `scripts/kumpi15-laatu.ts`.

### Yhdistä · Kolme elämää (Heikki 29.12.2026, Claude Design, lukittu)

- **Sääntö**: 15 paria kolmessa erässä, viisi kohdetta ja 5, 6 tai 7 faktaa. Elämät, mitalit ja ennätys samat kuin Kumpi?-pelissä (`lib/kumpi15/mitalit.ts`).
  Kohteen tai faktan voi valita ensin, pari tarkistetaan heti. Väärä pari vie elämän ja molemmat jäävät pöydälle.
- **Sisältö** tauluissa `yhdista_erat` ja `yhdista_parit`, vain `status = published`, vain palvelimella (`lib/yhdista/`). Kokoelma on pelattavissa,
  kun jokaisella tasolla on erätyyppi, jossa on vähintään seitsemän paria. Yleisvisa ottaa jokaisen erän eri kokoelmasta. Tarkistus: `scripts/yhdista-laatu.ts`.
- **Näkymät**: runko on yhteinen Kumpi?-pelin kanssa (`components/tn20/kumpi15/`: `PeliPalkki`, `Runko`, `KumpiLoppu`), omat osat
  `components/tn20/yhdista/`. Väri lila #B8A6FF, muste #1D1147. Laatassa on sama kuvio ja kuvake kuin Kumpi?-pelin aiheessa.
- **/yhdista** on luettelosivu (31.12.2026).
- **Pitkät sanat**: alle 380 px leveällä vähintään 11 merkin sana Barlow Condensedilla, koko vähintään 12 px, sitten tavutus (`lib/tavuta.ts`).

### Paluu (K1, `Pelipalkki` `koti`) — Heikki 16.12.2026

1. **NUOLISÄÄNTÖ (Heikki 31.12.2026): pelin nuoli vie aina oman perheen hubiin,** kesken pelin ja tuloksesta, myös kun peli aloitettiin
   kokoelmasta tai henkilösivulta. Ei koskaan luettelosivulle. Kohde ja teksti tulevat funktiosta `pelinKoti(peli)` (`lib/peliperheet.ts`),
   ei käsin kirjoitettuna. Tietopelit ja Älypelit käyttävät sitä. Lähtökokoelma ja henkilö ovat linkkinä tuloksen alla ("Takaisin: …").
2. **Kaikki viisi perhettä ovat säännössä** (vaihe 6, 1.1.2027): kuvavisat ja äänivisat → `/peli/kuva-ja-aanivisat`, Megavisat → `/peli/porukalle`. Vaalipiiriketju, Sääniekka ja Mikä maa? Euroviisut siirtyivät vaiheessa 5 (Euroviisut-pelit linkkinä tuloksen alla).
3. Aikamatka → Aikamatkan hubi. Henkilöhaaste (visa) palaa henkilösivulle.
4. **Tavallinen tietovisa palaa kokoelmaansa**: kokoelma on visan hubi.
5. **Pelin aikana puhelimessa on aina tie pois** (Heikki 22.12.2026): `paluuNuoli` jokaisessa pelissä. Peli, joka alkaa suoraan
   ilman aloitusnäkymää ja jolla ei ole palkissa tilaa (Älypelit), näyttää myös tunnuksen: `tunnusAina`.
6. Uusi peli: rivi `PERHEEN_PELIT`-listaan, `koti={pelinKoti("<peli>")}`, ja peli lisätään `pelikehys-tarkistus.cjs`:n PELIT-listaan.

### Tulosnäkymän järjestys (K4) — sama kuin `CLAUDE.md` → PELINÄKYMÄSÄÄNNÖT 5

**Tulos ja seuraava peli auki → pelin oma jälkisisältö (kartta, läpikäynti, ratkaisut) → pelin tuloksen nostot.**
Nostot: Kokeile visaa → kokoelmabanneri → Kokeile heti → Päivän visa → kokoelmat (Heikki 1.1.2027).

**Tietovisa** (Heikki 1.1.2027): tulos ja seuraavan visan kysymys → kokoelmabanneri → Kokeile heti → Ajankohtaista nyt → Lisää pelattavaa.
Sama visa tai peli näkyy tulosnäkymässä vain kerran.

#### Pelin tulos ja seuraava peli (Heikki 2.1.2027, hyväksytyt mallit 1–4)

**Uusi pelimuoto ei ole valmis, ennen kuin sen tuloksessa on seuraava peli auki.** `scripts/tulos-tarkistus.cjs` hylkää pelin, jolla ei ole sitä.

- **Runko** `jatko/Tulosrunko.tsx` (`PeliTulos` käyttää samaa): tiivis tuloskortti pelin omalla värillä ja vieressä seuraava peli. Tietokoneella
  400 px + loput, sama korkeus, molemmat näkyvissä 1440 × 800 ilman vieritystä. Alle 1024 px allekkain, puhelimessa tehtävä alkaa
  ensimmäisessä näkymässä. Reuna on sama kuin ehdotuksilla (`--kr3-reuna`): puhelin ja tabletti 20 px.
- **Seuraava peli** `jatko/SeuraavaPeli.tsx` (palvelin), `SeuraavaKortti.tsx` ja `Tehtavat.tsx` (selain). Kortissa on pelin oikea ensimmäinen tehtävä,
  ja ensimmäinen vastaus avaa pelin paljastuksesta (`?valinta=`). Alla enintään seitsemän aihenappia, jotka vaihtavat tehtävän paikallaan ilman
  hyppyä. Oikeaa vastausta ei lähetetä selaimeen; poikkeuksina selaimessa arvottavat pulmat ja Tähdet.
- **Valinta** `lib/seuraavapeli/`: saman pelin pelaamaton aihe → uusi kierros samoilla asetuksilla → saman perheen pelaamaton peli → kauimmin sitten
  pelattu. Ei koskaan tyhjä eikä juuri pelattu. Tupla tai kuitti avataan vain oman tuloksensa jälkeen. Uusi peli: rivi `lib/seuraavapeli/data.ts`:ään.
- **Napit tuloskortissa:** uusi kierros ja Jaa peli. **Uuden kierroksen nappia ei ole, kun avoin kortti on jo sama asia** (Mikä maa?, reittipelit,
  Junankuljettaja, Vaalipiiriketju, Kahvisudoku, Kerrostalokyttääjä, Etsi virhe ja muut uuden tehtävän pulmat). Muut linkit pieninä
  nappien alla. Kaikki tietopelit-, karttapelit- ja älypelit-linkkejä ei ole kortissa: seuraavan pelin otsikkorivillä on Kaikki aiheet.
- **Lime** on vain seuraavan pelin kehyksessä. Oikeiden vastausten merkit saavat olla vihreitä.
- **Kirjoitettava vastaus:** puhelimessa ehdotukset yhtenä nappirivinä kentän yläpuolella, 768 px:stä alkaen lista kentän alla. Kenttä ei avaa
  näppäimistöä itse.
- **Kelloa vastaan pelattava peli** (Kuka kuvassa?): kuva ja Aloita-nappi, kello ei käynnisty ennen painallusta.
- **Mittaus:** paikka 14, versio `peli-1.0`.

- **Kelikamera** (Heikki 17.12.2026, runko 2.1.2027): tuloskortissa paikka, pisteet, "Arvauksia 1/3 · Vihjeitä 4/5" ja "Seuraava kelikamera {päivä}".
  Vieressä uusin pelaamaton arkiston kamera. Sen alla kartta, paikan tieto ja alkuperäinen kuva sekä "Pelaa {kunta}-visa", kun kaupungilla on visa.

- **PeliTulos-pelit** (Sääniekka 22.12.2026): `PeliTulos` ottaa propsit `jako` ja `jakolaji` (`JaaPainike`) tai oman `jakoNappi`n sekä `uudelleen` ja `seuraavaPeli`. Sääniekka: viesti
  `SN_JAKO_PERUS`, tuloksen kanssa `snTuloslause` (pisteet + täysosumat) ja haastelinkki `?kierros=…&tulos=…`
  (`lib/karttapelijako.ts`), mittaus `kirjaaKartta` jako_avaus/jako_kanava/jako_vahvistettu.
- **Pelin tuloksen nostot** (Heikki 1.1.2027, kaikki aikuisten pelit paitsi Sääniekka): peli antaa palvelinsivulta propsin
  `jatko={<PelinJalkeen peli="laji:slug" />}` (`jatko/PelinJalkeen.tsx`, selainosa `jatko/PelinNostot.tsx`) ja näyttää sen tuloksen alla,
  pelin omien linkkien jälkeen. Uutta ehdotusosaa tai omaa pelilistaa ei tehdä.
  Järjestys: Kokeile visaa → kokoelmabanneri → Kokeile heti → Päivän visa → kokoelmat linkkeinä.
  - *Kokeile visaa*: tietovisan Seuraava visa -kortti (`PaaSuositus`, muoto `kokeile`) neutraalilla kehyksellä: rivikuva, visan nimi, edistymispalkki, 1. kysymys
    ja vaihtoehdot. Vastaus avaa visan vastattuna. Visa tulee alla olevasta visarivistä, ensimmäinen pelaamaton. Ei limeä: se on
    seuraavan pelin kehyksessä. Kaikki pelattu = ei korttia.
  - *Kokoelmabanneri*: pelin aiheen kokoelma (`pelinBanneri`), ilman aihetta päivän kokoelma. Samat säännöt kuin tietovisan tuloksessa.
  - *Kokeile heti*: aiheen pelit (`pelikaistat.ts`) → aiheen Kumpi? ja Yhdistä → päivän pelit → etusivun kierto. Neljä eri pelimuotoa, ei juuri
    pelattua muotoa. Tupla tai kuitti vain, kun aiheella ei ole muuta peliä.
  - *Päivän visa*: pelattuna tilalle suosittu pelaamaton visa. Sama visa tai peli näkyy vain kerran.
  - *Mittaus*: `seuraavaksi_tapahtumat`, versio `peli-1.0`, lähde = peli, paikat 13 (Kokeile visaa), 11 (banneri) ja 12 (Kokeile heti).
  - *Esikatselu*: jokainen peli avaa esimerkkituloksen osoitteella `?nayta=tulos` (`lib/naytaTulos.ts`) kirjaamatta peliä. Ei toimi tuotannossa.
- **Ehdotusmalli, kierros 2** (Heikki 30.12.2026), nostojen ehdokkaat: yleisen pelin jälkeen ei ehdoteta kapeaa visaa.
  - **Taso** (`lib/suositukset/tasot.ts`): visa on `yleinen` (laji, sarja, maajoukkue, aikakausi, ilmiö) tai `kohde` (seura, henkilö,
    paikka, teos, tapahtuma, eläinlaji). Johdetaan kannan tiedoista; poikkeukset luettelossa `POIKKEUKSET`.
  - **Ankkurit** (`ankkurit.ts`): kokoelman 3–4 yleistä visaa rivin kärjessä, järjestys vaihtuu päivittäin. Juhlissa kauden mukaan.
  - **Visarivi** (`aiheenVisat.ts`, `jatkoValinta.ts` → `koostaRivi`): kohdepelin oma visa ja lähikohteet → alateema (enintään 3) →
    ankkurit → muut yleiset suosion mukaan → enintään 2 kohdevisaa lopussa. Alle 4 yleistä visaa: täyte tunnetuimmista kohteista.
    Suosio järjestää vain saman portaan sisällä. Peli ilman aihetta: vain yleisiä, yksi kokoelmaa kohti. Pelatut ohitetaan.
  - **Pelin aihe** (`pelienJatko.ts`): kokoelma ja tarvittaessa alateema (`TARKAT`). Sama aihe saa saman rivin pelimuodosta riippumatta.
  - **Kaistat** (`pelikaistat.ts`): aiheen pelit: lähin pari (`LAHIN`), sitten aiheen pelimuodot kierrossa. Päivän pelit kierrossa
    (Päivän Kumpi?, Aikamatka, Sääniekka, Kelikamera, Kerrostalokyttääjä), enintään noin neljäsosa riveistä samaa.
    Seuran pelin jälkeen ei muiden seurojen omia visoja.
  - **Laskenta** kerran tunnissa peliä kohti (`jatko.ts`, `unstable_cache`), ei kantakyselyjä joka latauksella.
    Kumpi? vain, kun aiheella ei ole omaa Kumpi?-peliä.
  - **Mittaus vain Sääniekassa:** `kirjaaNosto` slotit `jatko_visa_1–6` ja `jatko_kaista_1–2` → taulu `jatko_tilasto` (migraatio 20261230).
  - Kaikki pelit, tasot (Y/K), varavaihtoehdot ja ankkurit yhdellä sivulla: `/kirjasto/pelien-ehdotukset`.
- **Poikkeukset:** visasivu (Visasivu 3), lasten visat ja henkilöhaaste käyttävät omiaan. Tähdet ja legendat: seuraava peli avataan samalla
  sivulla (`tahdet/Jatko.tsx`, `SeuraavaKortti` prop `tassa`). Aikamatka: "Vuosi 1994 lyhyesti" ehdotusten jälkeen.
- **Sääniekka** (`saaniekka/SaaEhdotukset.tsx`), samat tulossivulla ja hubissa: Säävisat → Kelikamera → Päivän visa ja Kuvavisat
  (Suomen eläimet ensin) → päivän peli, tulossivulla lopuksi kokoelmalinkit.
  Pelaamaton toinen kierros on tekstilinkki tuloksen alla. Eilen Suomessa ei ole ehdotuksena (ei pelattavaa), hubissa se on
  ehdotusten alla. **Näin pelaat vain pelinäkymässä** (poikkeus HUB-RUNKO 6:een).
- **Sääniekan pelinäkymä tietokoneella** (Heikki 29.12.2026): koko peli ja ohjeet näkyvät ilman vieritystä. Kartan leveys
  lasketaan ikkunan korkeudesta, ohjeet ovat oikeassa palstassa ja väistyvät vastauksen, jatkonapin ja uutisen tieltä.
- **Lasten visat** (Heikki 18.12.2026, `LastenPeli`): sama `JakoIkkuna` "Jaa visa" -painikkeesta, `iho="vaalea"`
  (kerma, navy, ei punaista). Nimi `lastenJakonimi()` ("tietovisa" → "visa", "lapsille"/"pienille" säilyy).
  Isommat 8–12: kytkin "Lisää oma tulokseni" (`?tulos=n-N`); jaetun tuloksen avaaja näkee aloituksessa "Kaverisi sai n/N".
  Pienet 4–7: `tulosValinta={false}`, vain pelin jako, ei tulosta eikä haastetta. Jakokuva `/og/visa/{slug}` käyttää
  lasten visan kansikuvaa (`quizzes.image_url`) ja koukkua, jossa lukuääni ei estä kysymystä (`visanKoukku(id, { lapset: true })`).

## Lasten pelinäkymä desktopilla (Heikki 19.12.2026)

- **Koko pelitila mahtuu ilman skrollia** (kysymys, vastauskuvat, Tiesitkö, Seuraava) desktopilla ≥ 1280×800; mitattu
  Chromella ja WebKitillä 1280×800 ja 1440×900. Mobiili (390×844) ennallaan.
- Pienet 4–7: vastausten jälkeen Tiesitkö-kortti oikean vastauskortin **vieressä** (`.lp-vastausalue[data-tiesitko]`, flex), ei alla.
- Matala desktop (`min-height 701px` – `max-height 959.98px`): mitat näkymän korkeudesta muuttujilla `--lp-kortti`
  (min(230px, 25vh)), `--lp-kaista` (31vh), `--lp-alapalkki` (100px) ja `--lp-duo`; kysymys `min(50px, 5.6vh)`.
  Laura & Mikko -kuva pienenee kaistan mukana. Äänikuvaruudukko `min(220px, 20vh)`, äänikortin nappi 76 px.
- Herokuvan rajaus tulee kannasta (`hero_focal_x/y` → `kuvaKohdistus` → `object-position`), kuten aikuisten visoissa.

## Karttapelit 2.4 (17.12.2026, CD-paketti Karttapelit-2.4)

Heikki hyväksyi ilmeen, pelikonseptin ja tumman sinisen pohjan (kokeilu). Tiedostot: hubi `app/(tn20)/peli/karttapelit/page.tsx`
+ `components/tn20/karttapelit/KarttapelitHub.tsx`, pelien tyylit `karttapelit24.css` (reittipelit ja Mikä maa?), karttapassi `lib/karttapassi.ts`, päivän peli ja kärki
`lib/karttapelit.ts` (`KARTTAPELIT_KARKI`), päivän peli etusivun kierrosta (`lib/paivanPaikka.ts`, `hubinPaivanPeli`).

**Teema.** `.kp24` pelien juureen (`PeliKehys`/`.kl`/`.mm`/`.mm-in-sivu`) vaihtaa pohjan sinikartaksi: tausta #081c2e,
palkki #071828, pinta #102c42, viiva #315067, heikko teksti #bad0da, kulta #ffbd48, lime #c0fa46. Ohitukset spesifisyydellä
(`.tn20 .kp24[data-iho]`, `.tn20 .kl.kp24`, `.tn20 .mm.kp24`), ei muutoksia pelien omiin tiedostoihin. Kelikamera pitää
oman 1.6-ilmeensä ja tulosnäkymänsä (ks. Pelikehys → Kelikamera 1.6 -poikkeus); 2.4 lisää siihen vain passimerkinnän ja mittauksen.

**Hubi** siirtyi vaiheessa 5 (31.12.2026) yhteiselle hubipohjalle ilman sinistä teemaa: ks. Hubipohja → Karttapelit-hubi.

**Karttapassi.** Paikallinen (`localStorage` `tn-karttapassi`, ei kantaa): päivä (Suomen aika) → peli → paras tulos + viimeisin.
Merkintä tulee pelin päättyessä (ratkaistu, yritykset loppu tai paljastus), yksi per peli päivässä; ei klikkauksesta eikä vanhan
tuloksen avaamisesta. Vapaa aluepeli, arvottu reitti ja Kelikameran arkistokierros käyvät. Nimittäjä on hubissa näkyvien pelien määrä
(`PERHEEN_PELIT`), joten uusi peli kasvattaa sitä itse. Osavaltionaapurit merkitsee Rajanaapurit (`pelinMerkinta`). Jos
Kelikamerassa ei ole tässä selaimessa pelaamatonta kierrosta, tavoite on yhtä pienempi ja kortissa lukee "Uusi kamera {päivä}".
Merkintä kasvattaa myös karttapelien putkea (`lib/peliputki.ts`). Haasteen ensitulos (`yhteiset`) talteen, säilytys 21 päivää.

**Valintanäkymä (reittipelit ja Mikä maa?).** Yhteinen haaste ylimpänä (juliste + merkki + h1 + lime CTA), sen alla
"Valitse oma alue": Kuntaliitos 18 maakuntaa, Rajanaapurit maanosat, Osavaltionaapurit Länsi/Keskilänsi/Koillinen/Etelä
(`USA_ALUEET`, `?alue=`), Mikä maa? Eurooppa/Aasia/Afrikka/Etelä-Amerikka/Pohjois-Amerikka (sis. Karibian)/Oseania
(`MM_MAANOSAT`, `?maanosa=`). Viimeisenä kultareunainen "Arvo reitti" / "Arvo maa". Amerikka on yksi alue; Ahvenanmaa
puuttuu Kuntaliitoksesta. Alueen valinta arpoo aina uuden reitin (`reitti=uusi`).

**Aluereitit** (`arvoUusiReitti`, `lib/reittipeli/moottori.ts`): 1) koko 8 paikan reitti alueen sisällä (tiukka kävely,
enintään 3000 yritystä), 2) jos sellaista ei ole, vanha moottori, joka alkaa alueelta ja voi kulkea naapurialueen kautta.
Lyhyempiä reittejä (alle 8 paikkaa) ei tehty: ne muuttaisivat pisteytyksen (maksimi 70 p), tekstien luvut ("Kuusi
välimaata") ja tilastot, joten asia on Heikillä päätettävänä (`docs/TEHTAVALISTA.md`). Kuntaliitoksessa 8 paikan reittiä ei
löydy alueen sisältä: Etelä-Karjala, Kainuu, Kanta-Häme, Keski-Pohjanmaa, Kymenlaakso, Päijät-Häme (rajan yli). Vähän
vaihtelua: Etelä-Savo, Pohjois-Karjala, Pohjanmaa, Satakunta. Osavaltionaapureissa Koillinen ylittää aina rajan;
Keskilänsi ja Länsi toistuvat (4 reittiä).

**Tulosnäkymä** (reittipelit ja Mikä maa?): tulos + pisteet → kartta ja oikea reitti → vertailu omaan reittiin (Junankuljettaja:
Yrityksesi) → lime "Uusi reitti · {alue} →" / "Arvo uusi reitti →" / "Uusi maa · {maanosa} →" / "Arvo uusi vuoro →" →
tekstilinkit Vaihda aluetta · Jaa peli · Kaikki karttapelit → suosittelumallin ehdotukset. Vanha WhatsApp-jakolaatikko poistettu.
Pisteet ja merkinnät samalla periaatteella (Heikki 17.12.2026): jokainen todellinen yhteinen raja (Junankuljettajassa
peräkkäiset asemat) on oikein, vaikka paikka eroaisi malliratkaisusta. "Sinun reittisi" -ketjussa risti tulee palaan, jolla ei
ole rajaa edelliseen palaan, ja otsikko kertoo väärien rajojen määrän ("6 rajaa väärin" = 1/7). Oikea reitti piirtyy kartalle
raja kerrallaan (~3,6 s, liikettä vähentäessä heti) kaikissa lopetuksissa: alueet, nimet ja yhdistävä viiva.
Kelikamera pitää 1.6-tulosnäkymänsä.

**Haastelinkit ja pysyvyys.** Jaettu linkki avaa aina saman reitin tai maan, vaikka arvontalogiikka muuttuisi:
- Uusi reitti tallentuu osoitteeseen tunnisteena `h1…` (`lib/reittipeli/haaste.ts`): lähtö, maali ja välipaikat
  järjestämättöminä, peitettynä (ei salausta, mutta vastaus ei näy osoitteessa). Järjestys ratkaistaan palvelimella
  (`jarjestaReitti`, ainoa mahdollinen järjestys). ≤ 40 merkkiä, kelpaa vanhaan `siemen`-sarakkeeseen.
- Mikä maa?: `m1…` (maan tunnus peitettynä). Jos tunniste on vastaanottajan päivän maa, hän pelaa päivän pelin.
  `?pvm=` näyttää "Päivän maa {pvm}" myöhemmin avattuna.
- Viikon reitti (`?reitti=viikko-…`), päivän reitti ja vanhat siemenet käyttävät vanhaa arvontaa (`arvoReitti`)
  muuttumattomana; Junankuljettajan siemen on jo suora (`seinajoki-jyvaskyla-a3`).
- Kantaa ei muutettu. **Tuleva lyhytlinkki** (ei toteutettu): `tietoniekka.fi/j/Ab3kP7` → kannan taulu (tunnus → peli +
  tunniste + tulos), kun linkkejä halutaan lyhyemmiksi tai mitata osumia palvelimella.

**Jakotekstit** (`lib/karttapelijako.ts`, ohittaa `lib/korttinimi.ts`:n v4-tekstit karttapeleissä): kuva = kiinnostus
(kartta, ei ratkaisua), otsikko = haaste taivutettuna ("Belgiasta Turkkiin – Rajanaapurit", sanasto
`lib/reittipeli/sijamuodot.ts`, puuttuva nimi → "A → B"), kuvaus = mekaniikka ("Kuusi välimaata. Kolme yritystä. Löydätkö
oikean reitin?"), viesti = haaste vastaanottajalle ("Pääsetkö perille? 🌍"). Tulosversiot: täydellinen, onnistunut,
luovutus, nolla ja osittain.

**Jakokuvat** (1200 × 630, JPEG, koko pinta, pieni TIETONIEKKA | PELI -merkki `app/og/karttamerkki.tsx`, ei pitkää tekstiä,
ei ratkaisua eikä tulosta): reittipelit `/og/reitti/<peli>?…` (teemakartta, lähtö ja maali, loitonnus 1,3), Junankuljettaja
`/og/junankuljettaja?reitti=` (hubin junakuva + lähtö–maali), Mikä maa? `/og/mika-maa` (tutka), Kelikamera ennallaan (1.6).
Koot 19–142 kt.

**Mittaus** (`karttapelit_tapahtumat`, `lib/karttamittaus.ts`, sama malli kuin `seuraavaksi_tapahtumat`: vain insert,
testiliikenne `testi = true`, vierailu = `vierailu()`): nosto/kortti näyttö ja aloitus, passi_avaus (määrä/tavoite),
valinta (yhteinen/alue/satunnainen + alue), aloitus ja valmis (tapa, alue), saapuminen jaetusta linkistä, jako_avaus,
jako_kanava, jako_vahvistettu (+ tulos mukana). Päämittari näkymässä `karttapelit_vierailut`: `osuus_2plus_pct` (vierailut,
joissa ≥ 2 eri karttapeliä valmiiksi) ja `eri_peleja_ka`; erittely `karttapelit_mittarit`.

**Seuraava tehtävä: Mikä maa? 2.0** — ks. `docs/TEHTAVALISTA.md`.

**Nimi.** USA-variantti on kaikkialla "Osavaltionaapurit" (osoite `/peli/rajanaapurit/osavaltiot` ennallaan).

**Kartanlukija** ks. oma luku alla.

**KORTTISÄÄNTÖ-kalibroinnit.** `.kv-h1`: min(CD-koko, säiliö / (pisin sana × 0,6)), pisin sana CSS-muuttujana
(`--kv-lw`). Mitattu 0
ylivuotoa: Chromium 320–2450 ja laitekoot 375/430/768/852/1366/1440, WebKit 320/375/390/430 (17.12.2026).


## Kartanlukija (31.12.2026, pelimuotojen vaihe 5, prototyyppi Kartanlukija 1.2)

`/peli/kartanlukija`: "Missä Mikko on?" Kolme paikkaa päivässä, 1 000 p/paikka, yksi arvaus. Säännöt ja tallennus
`lib/kartanlukija/kartanlukija.ts`, päivän paikat `kierros.ts`, näkymä `components/tn20/kartanlukija/`, tyylit `kartanlukija.css`.

- **Järjestys** puhelimessa ja iPadissa pystyssä: kysymys ja pisteet → tienviitta → ostetut vihjeet → kartta → Osta vihje → lime
  lukitusnappi alareunassa. ≥ 900 px viitta ja vihjeet vasemmalla, kartta ja nappi oikealla, kaikki yhdellä näytöllä. Paljastuksessa viitta
  väistyy puhelimessa, jotta kartta näkyy heti.
- **Tienviitta** (`Tienviitta.tsx`) on kuvitusta: ajomatka Mikon luota. Ostetut rivit keltaisina. Ensimmäinen viitta on ilmainen.
- **Vihjeet** missä järjestyksessä tahansa: Etäisyys A 110, Etäisyys B 140, Ilmansuunta 130, Maakunta 220, Tuntomerkki 260 p.
- **Kartta** (`Kartta.tsx`): SVG, zoom 1–24 nipistämällä, rullalla, painikkeilla ja näppäimillä. Nimi tai piste valitsee kaupungin, vapaa
  merkki tarttuu 5 km:n säteellä. Lukitusnappi kertoo valitun paikan nimen. Koko Suomen näkymässä vain suurimmat kaupungit ja Lapin kunnat.
- **Väärä arvaus** saa sitä enemmän pisteitä, mitä lähempänä se on (`osuus`). Tulos: "Löysit Mikon 2/3", paikat, omat linkit, `PelinJalkeen`.
- **Kaupunkisivun linkki** ("Jyväskylä-visat") näkyy vasta lukitsemisen jälkeen ja vain, jos sivu on olemassa. Tavallinen `<a href>`.
- **Paikat** (`paikat.ts`): 54 paikkaa kolmessa tasossa (17, 18 ja 19), yksi joka tasosta päivässä. Koska luvut ovat keskenään jaottomia, sama
  kolmikko toistuu vasta 5 814 päivän ja sama paikka aikaisintaan 17 päivän päästä. Uuden paikan jälkeen
  `node scripts/run-ts.cjs scripts/kartanlukija-tarkistus.ts`.
- **Etusivun kolmas paikka** (`lib/paivanPaikka.ts`, Heikki 31.12.2026, alkaa 7.1.2027): ma Rajanaapurit ja Kuntaliitos vuoroviikoin, ti ja
  to Kelikamera, ke ja su Kartanlukija, pe Junankuljettaja, la Mikä maa?. Periaate: paikalla on peli, jonka sisältö on uusi samana päivänä.
- **Linkit:** `?pvm=` avaa sen päivän kierroksen, `&tulos=` näyttää kaverin tuloksen. Jakoteksti ei kerro paikkoja. Ajomatkat Overture Maps
  -tieverkosta, kartta Natural Earth (`lib/kuvalahteet.ts`).

## Älypelit 1.0 (18.12.2026, paketti Alypelit-1.0, proto 1.4)

- **Rakenne:** hubi `/peli/alypelit` (PELIMUOTOHUBIT → sivuston navi) ja pelit `/peli/alypelit/<peli>` (Pelipalkki, `koti` = perheen hubi, nuolisääntö). Pelit (`ALYPELIT`, näkyvät `alypelitNyt()`): Kerrostalokyttääjä, Sanaetsivä, Sanasokkelo, Kahvisudoku ja Kuka istuu missä? sekä Tietopelit-hubiin 31.12.2026 siirretyt Etsi virhe, Löydä yhteys ja Kuka kuuluu joukkoon?, joiden osoitteet ovat ennallaan. Siirretyt eivät kerrytä Älypassia. Hubi on yhteisellä hubipohjalla (ks. Hubipohja): päivän älypeli vaihtuu joka päivä viiden pelin kesken (`paivanNosto`), muut neljä ovat listassa.
- **Ilme (pelisivut; hubi on hubipohjan lämpimän tumma):** tummanvioletti `#110e1c`, teksti `#fff8e9`, lime vain päätoimintoon (`.aly-cta`), pelien tunnusvärit `--c` (`lib/alypelit/pelit.ts`). Tyylit rajattu `.aly`-luokkaan (`app/(tn20)/peli/alypelit/alypelit.css`); muilla sivuilla nosto `AlypelitNosto` + `alypelit-nosto.css`.
- **Pelinostot:** kuva + oikea HTML-teksti (`AlyTeaser`, `nostoTeksti`). Ratkaisu ei saa näkyä kuvassa, alt-tekstissä, tiedostonimessä, jakokuvassa (`/og/sivu/alypelit-<peli>` = vain pelin nimi ja teemakuva) eikä jakotekstissä.
- **Tehtävän osoite:** `?t=` vakaa tunniste (kohteiden id:t), joten pakan päivitys ei muuta lähetettyä haastetta; `?pv=` pitää hubin päivän version keskiyön yli; `?aihe=&k=` vapaa peli. Virheellinen `t` → päivän tehtävä ja ilmoitus. Parametriversiot noindex, canonical perusosoite.
- **Ei aloitusvalikkoa:** lauta alkaa heti (`.aly-lauta`, pelikehys-tarkistus tyyppi `lauta`). Tuloksen järjestys PELINÄKYMÄSÄÄNTÖJEN mukaan: tulos → Katso ratkaisut → lime jatko samassa pelissä → Vaihda aihetta/tasoa, Jaa peli, Kaikki älypelit, Älypassi → suosittelumallin ehdotukset.
- **Älypassi:** `localStorage tn-alypassi`, ei kirjautumista, Suomen päivä, yksi merkintä per peli (Sanasokkelossa yksi ratkaistu taso riittää), uusinta ei kasvata lukua.
- **Mittaus:** `alypelit_tapahtumat` (`lib/alypelit/mittaus.ts`); lähde `?l=hubi|nosto|tulos|kokoelma:<slug>`.
- **Päivä 0 ja kokoelmapaluu (18.12.2026 kierros 2):** päivälaskenta alkaa `ALYPELIT_ALKU` = julkaisupäivä (null ennen julkaisua → aina päivä 0); kierto ankkuroitu `PAIVA_0`-avaimiin (`scripts/alypelit-paiva0.ts`). Kokoelmasta tulleen jatkokierrokset säilyttävät `paluu`-parametrin, joten tuloksen Takaisin-linkki pysyy (nuoli vie hubiin, 31.12.2026). Hubi tarkistaa päivän vaihtumisen myös minuutin välein näkyvällä sivulla.
- **Vapaan pelin varaus (18.12.2026 kierros 3):** Löydä yhteydessä, Joukossa, Leffaillassa ja Sanasokkelossa tämän päivän ja seuraavien 7 päivän päivän tehtävät eivät tule vapaaseen peliin, hubin Toinen tehtävä -linkkiin eivätkä kokoelmanostoon (`vapaatTunnisteet`, `VARAUS_PAIVAT`). Vähäisellä sisällöllä varaus lyhenee kaukaisimmasta päästä; kokoelmanosto piiloutuu mieluummin kuin näyttää varatun. Selain suosii pelaamattomia (`lib/alypelit/nahdyt.ts`, localStorage `tn-alypelit-nahdyt`) ja valitsee `?v=`-parametrin, jonka palvelin hyväksyy vain vapaista. Kun kaikki on pelattu, uusinnat sallitaan. Etsi virhe on rajoittamaton, ja haastelinkki `?t=` avaa aina jaetun tehtävän. Tarkistus: `scripts/alypelit-vapaa.ts`.
- **Kerrostalokyttääjä (22.12.2026):** moottori `lib/alypelit/kerrostalo/moottori.ts` (versioitu, ei muutoksia ilman `MOOTTORIN_VERSIO`n nostoa; tarkistus `scripts/kerrostalo-moottori.ts`), säännöt ja tunniste `peli.ts`, piirto `components/tn20/alypelit/kerrostalo/piirto.ts`. Moottori ja piirto erillään: Mökkirauha tuo oman piirtonsa. Päivän tehtävä = siemen Suomen päivästä, oma joka tasolle, ei kantaa. Arvonta taustasäikeessä. Lauta alle 344 px:n näytöllä reunasta reunaan (7 × 7: ruutu ≥ 44 px). Tulos pistelukeman sijaan: vihreä "Onnistuit luomaan kotirauhan!" ensin, sitten ratkaistu lauta ja pettynyt Mikko (puhelin allekkain, ≥ 600 px rinnakkain). "Näytä ratkaisu" ensimmäisen siirron jälkeen: otsikko "Ratkaisu", ei Mikkoa, ei Älypassimerkintää eikä tuloksen jakoa, tapahtuma `luovutus`.
- **Älypassin koko** = `passinKoko()` pelilistasta, ei kattoa. Ei kirjoiteta lukua teksteihin.
- **Sanaetsivä (31.12.2026):** `/peli/alypelit/sanaetsiva`, viisikirjaiminen sana kuudella yrityksellä. Nimi, värit, tekstit, osoite ja aiheiden kokoelmat yhdessä tiedostossa `lib/alypelit/sanaetsiva/asetukset.ts`; sana `sanakalenteri.json`ista Suomen päivän mukaan (`tehtava.ts`), arvaukset `sanat.ts`, arvio `arvio.ts`. Tarkistus `scripts/sanaetsiva-tarkistus.ts`. Lauta, näppäimistö ja vihje mahtuvat 375 × 667:ään vierittämättä: ruudun koko `--t` lasketaan näytön korkeudesta. Näppäimet n. 30 × 54 px puhelimessa, väli 4 px (hyväksytty poikkeus 44 px:n säännöstä). Oikea ja väärä paikka erottuvat muodosta (täysi ruutu, kehys), ei vain väristä. Tila `localStorage tn-sanaetsiva`. Tuloksessa ensin aiheen kokoelma, muuten muut älypelit. Jako ei paljasta sanaa eikä näytä ruutuja; häviön tuloslause on sama kaikille (`jako.vaarin`). Mittaus: aloitus = ensimmäinen hyväksytty arvaus; valmis: `pisteet` 1/0 = ratkaistu, `max` = käytetyt arvaukset. Kytkin `SANAETSIVA.alku`.
- **Pelipromon tila:** `Pelipromo` `tila="kesken" | "tehty"` (merkki kuva-alueella, tilarivi tietorivin paikalla, kehote Jatka / Katso tulos). Tehty-kortin kuva ei näytä kirjaimia.
- **Kahvisudoku (31.12.2026):** `/peli/alypelit/kahvisudoku`, 6 × 6 (Pieni kuppi) ja 9 × 9 (Iso kuppi), kolme tasoa. Nimi, väri, tekstit, koot ja tasot yhdessä tiedostossa `lib/alypelit/kahvisudoku/asetukset.ts`; kahvinimen alla aina selkokielinen nimi. Moottori `moottori.ts` (versioitu, ei muutoksia ilman `MOOTTORIN_VERSIO`n nostoa; tarkistus `scripts/kahvisudoku-moottori.ts`, lukitut tarkisteet), säännöt ja tunniste `peli.ts`, muisti `tallenne.ts` (`localStorage tn-kahvisudoku`). Päivän tehtävä jokaiselle koolle ja tasolle Suomen päivästä, ei kantaa; yksi ratkaistu päivän sudoku antaa Älypassin merkinnän. 9 × 9 vaikea arvotaan taustasäikeessä. Oma tausta `#1d120b` (`ksu-pk`), lauta paperia, omat numerot `#3a2fc4`, päänappi `#ffcf5c` limen sijaan (Heikin brief 30.12.2026). Sääntörivi ja palaute samassa paikassa laudan alla. Hyväksytyt poikkeukset: 9 × 9 -ruutu noin 40 px puhelimessa. Osoitteen `?koko=&taso=` avaa päivän sudokun, `?t=` jaetun ja `?uusi=1` arpoo uuden viimeksi pelatulla koolla ja tasolla. Mittaus: aloitus = ensimmäinen oma numero, `aihe` = 6 tai 9, `taso`, `vihjeet`, `kesto_s`; `haaste_paiva` erottaa päivän sudokun arvotusta.
- **Kahvisudokun nimitunnus** (viimeinen u on kahvikuppi, `kahvisudoku/Kuvio.tsx`): vain leveässä kortissa ja jakokuvassa, vähintään 40 px, muualla tavallinen teksti. Ruudunlukija lukee "Kahvisudoku".
- **Kytkin `KERROSTALO_ALKU`** (`lib/alypelit/pelit.ts`) avaa yhtä aikaa pelin, passin merkinnän, paikan hubin päivän pelien kierrossa, ja Päivän pelien älypelikortin. null = tuotannossa piilossa.
- **Banneri** (ei etusivulla 1.1.2027 alkaen; `KerrostaloBanneri.tsx`, tausta `#a8430f`, teksti `#fff1d6`): Mikko ja Laura vuorottelevat päivittäin (`paivanKurkkija`), nappi reunaviivalla. Kun päivän tehtävä on ratkaistu, nappi on "Pelaa muut älypelit". Vain tämä banneri: ei muiden osioiden tyyliksi. Mittaus `banneri_klikkaus` (nappi, kuva).
- **Julkaisukytkin:** `ALYPELIT_JULKAISTU` (`lib/alypelit/pelit.ts`). Pois päältä: tuotannossa 404 + noindex, valikko ja nostot piilossa; esikatselussa ja paikallisesti auki.

## Etusivu (Heikki 1.1.2027)

- **Järjestys:** haku → Päivän pelit → Valitse peli → Kokeile heti → Pelaa aiheittain → Tiesitkö? → laskuri (vain kalenterin aikana) → Aikamatka →
  Laura ja Mikko → Promo 2 → Lasten visat → Porukalle-banneri. Näkymä `etusivu5/EtusivuV5.tsx`, data `lib/etusivu5.ts`, tyylit `app/(tn20)/etusivu-v5.css`.
- **Päivän pelit:** Päivän visa on kuvakortti (tietokone 520 px, puhelin 380 px). Muut pelit ovat rivejä (`etusivu5/PeliRivi.tsx`, `rivi.css`):
  kuva vasemmalla, pelin nimi ja koukku oikealla, koko rivi linkkinä. Puhelimessa 116 px ilman nappia, tietokoneen sivupalstassa kaksi
  päällekkäin ja nappi tekstin alla, Päivän älypeli ja Synttärit 112 px:n alarivillä. Kolmannen paikan uusi peli antaa `PeliRivi`lle kuvan,
  nimen ja koukun, omaa korttia ei tehdä. Muoto `tiivis` on vain visasivulla.
- **Valitse peli** on viisi peliperhettä (`ETUSIVUN_PERHEET`), ei yksittäisiä pelejä. Uusi peli lisätään hubiinsa, eikä etusivu pitene.
- **Hubin väri ja kuvake:** `vari`, `teksti` ja `korostus` ovat perheen rivillä (`lib/peliperheet.ts`), kuvake on `hubi/Hubikuvake.tsx`
  ja värit tulevat muuttujina (`perheenVarit`). Samat perhekortissa, ja hubibannerissa. Omia kuvakkeita tai värejä ei tehdä.
- **Kokeile heti** (`lib/promo/kokeile.ts`): neljä hyväksyttyä pelipromoa sellaisinaan, pelkkä otsikko yläpuolella. Paikat: Kumpi?, Yhdistä ja
  kaksi älypeliä. Aihe ja älypelipari tulevat päivän järjestysnumerosta Suomen ajassa, ei satunnaisuutta. Ajankohtainen aihe näkyy
  Kumpi?-kortissa parittomina ja Yhdistässä parillisina päivinä, joten sama aihe ei ole molemmissa eikä kahtena päivänä peräkkäin samassa.
  Älypeliparit muodostetaan listasta, eikä Päivän pelien peliä oteta mukaan. Jos aiheelta puuttuu data, tulee seuraava; alle kolmella
  kortilla osio jää pois. Vähintään 1264 px neljä rinnakkain, 768–1263 px 2 × 2, alle 768 px vieritettävä rivi (kortti 260–292 px, seuraava
  kurkistaa). Mittaus `etusivu:kokeile:<peli>`. Esikatselussa `?kk=2027-01-12` (päivä).
- **Synttärivisa** kertoo, että kyse on visasta: "Päivän synttärivisa", "Pyöreiden synttärivisa" tai "Muistopäivän visa" ja nappi "Pelaa visa"
  (alle 360 px "Pelaa"). Esikatselussa `?sankari=2027-10-02`.
- **Lasten visat** on 700 px alkaen matala banneri koko leveydellä, puhelimessa kortti. Vain näkyvä kuva ladataan (`<picture>`).
- **Porukalle-banneri** on etusivun viimeinen osio ja ainoa hubibanneri etusivulla (`hubi/Hubibanneri.tsx`, data `lib/promo/hubibannerit.ts`).
  Nosto on vuoropäivin päivän visapaketti ja megavisa, esikatselussa `?nosto=1` tai `?nosto=2`. Kauden ulkopuolinen visapaketti (esim. joulu
  tammikuussa) ei näy nostossa eikä Muissa peleissä. Muiden hubien bannereita ei käytetä muualla. Mittaus `etusivu:hubibanneri:porukalle`.
- **Safarin zoomaus:** sivun zoom (esim. 85 %) kutistaa `@container`-kyselyn leveyttä, mutta ei `@media`-leveyttä. Siksi Muut pelit -palstojen
  määrä lasketaan `auto-fit`illä, ei kyselyllä, ja täyttävän kuvan (`.pp-taysi`) alueella on kuvan palkin väri taustana.
- **Pelaa aiheittain** (Heikki 2.1.2027, `etusivu5/Aiheet.tsx`, data `lib/etusivunAiheet.ts`): kokoelmat ryhmissä, ei aakkosjärjestyksessä.
  Ryhmä ja järjestys ovat omana listanaan, ei rekisterin `teema`-kentästä. Ryhmän ensimmäinen aihe on pysyvä nosto.

  | Ryhmä | Viiva | Aiheet |
  |---|---|---|
  | Viihde | `#b87be8` | Musiikki, Tähdet ja legendat, Elokuvat, TV ja suoratoisto, Euroviisut |
  | Urheilu | `#5db8e0` | Urheilu, Jääkiekko, Jalkapallo |
  | Suomi | `#e8a320` | Historia, Nostalgia, Suomen kaupungit, Luonto, Vaalit ja politiikka |
  | Maailma ja kulttuuri | `#ec7a5c` | Maantieto, Juhlat ja pyhät, Kulttuuri, Tiede ja teknologia |
  | Lapsille | `#f4efe1` | Lasten visat, Urheilun alla; ei puhelimessa, jossa Lasten visat on omana osionaan |

  - *Asettelu:* ≥ 1100 px neljä palstaa, 700–1099 px kaksi: nosto isona (16:10), muut riveinä (kuva 92 × 60). Alle 700 px ryhmät allekkain
    ja aiheet kahdessa palstassa (kuva 64 × 50); iso kuva on silloin vain ajankohtaisella aiheella.
  - *Ajankohtainen nosto:* kalenterin aihe nousee ryhmänsä isoksi nostoksi ja saa keltaisen merkin, pysyvä nosto on silloin ensimmäinen rivi.
    Enintään kaksi kerralla ja yksi ryhmässä, aiemmin päättyvä voittaa.
  - *Kuvat:* `scripts/aihekuvat.py` sävyttää rekisterin kuvan ryhmän värillä kansioon `public/20/etusivu/aiheet/`. Ei CSS-suodattimia.
    Sävytetty kuva on vain etusivulla. Lasten visat on omissa väreissään. Kuvassa on yksi selvä kohde keskellä tai ylhäällä, ei kollaasia.
  - *Uusi kokoelma:* slug ryhmään, rivi skriptiin ja skriptin ajo. Koonti epäonnistuu, jos ryhmä tai kuva puuttuu.
  - *Mittaus:* `etusivu:kokoelmat:nosto:<slug>` ja `etusivu:kokoelmat:rivi:<slug>`. Osion summa = kaikki `etusivu:kokoelmat`-alkuiset.
    Klikkaukset (`lib/aihemittaus.ts`) kirjataan tauluun `seuraavaksi_tapahtumat`: lähde `etusivu:kokoelmat`, `kokoelma` = aihe, `porras` =
    nosto tai rivi sen mukaan, mitä kävijä näki (pysyvä nosto on puhelimessa rivi).
- **Kalenteri** (`lib/etusivunTapahtumat.ts`) ohjaa sekä laskuria että aiheiden ajankohtaista nostoa. Juhlien päivät lasketaan tiedostosta
  `lib/juhlat.ts`, muut tapahtumat ovat vuosikohtaisia rivejä. Rivi ilman päiviä ei näy. Esikatselussa `?kk=2027-04-10`.
- **Laskuri** on Juhlabanneri, tunniste datasta (Juhlat, UMK, Vaalit, Euroviisut, Leijonat). Vain isoille tapahtumille. Ei laskuria, jos visa ei
  ole julkaistu. Tapahtumapäivänä "Tänään" ja alla tapahtuman nimi tai juhlan tervehdys, ei sanaa "tänään" kahdesti. Kuvan yläreunassa on tumma
  häivytys: tunniste ja päivämäärä vähintään 4,5:1 kaikilla kuvilla. Tietokoneella laskuri on sivun levyinen. **Aikamatka** on laskurin alla aina.

## Peliperheet ja hubien osat (pelimuotojen vaihe 2, 31.12.2026)

Viisi perhettä (Tietopelit, Älypelit, Karttapelit, Kuva- ja äänivisat, Porukalle) ja niiden pelit ovat tiedostossa `lib/peliperheet.ts`.
Uusi peli on yksi rivi `PERHEEN_PELIT`-listaan. Kaikilla viidellä perheellä on oma hubi (vaiheet 3–6).

- **Päivän pelin kortti** on tavallinen pelipromo: `alypeliPromo(peli, iso, lahde)` (`lib/promo/alypelit.ts`). Hubissa `PaivanPromo`, joka
  lukee tilan selaimessa, joten sivu pysyy välimuistissa.
- **Kuva ei paljasta ratkaisua.** Löydä yhteys näyttää eilisen ruudukon, Etsi virheessä koholla on aina neljäs kortti ja Sanasokkelossa
  näkyvät lähtö, ensimmäinen askel ja maali.
- **Tila:** pelaamaton, Kesken ("Jatka") tai Tehty tänään ("Arvo uusi …", `UUSI_KEHOTE`), joka arpoo joka kerralla uuden tehtävän.
  Sanaetsivän ja Kahvisudokun kehotteet ovat pelien asetuksissa (`tilaKehote`). Hero ja kortit lukevat tilan samasta paikasta
  (`lib/alypelit/tila.ts`). Sanasokkelo ja Kuka istuu missä? eivät tallenna keskeneräistä, joten niillä ei ole Kesken-tilaa.
- **Ei "Älypeli · ei vaadi tietoa" -riviä.** Hubin ulkopuolella kortin nimen yllä on perheen nimi (`perhe`).
- **Hubin puhelinlista:** kaksi saraketta, kortti 134–219 px, ei arvolupausta. Asettelu tulee kortin leveydestä.
- **Perhekortti** ja **paluurivi** (`components/tn20/hubi/`). Putki on perhekohtainen ja selaimen muistissa samalla mallilla kuin Päivän
  putki. Älypassin merkintä kasvattaa perheen putkea (`lib/alypelit/passi.ts` → `kasvataPeliputki`).

### Hubipohja (vaihe 3, 31.12.2026)

`components/tn20/hubi/Hubipohja.tsx` ja `hubipohja.css`. Kaikki perhehubit käyttävät samaa pohjaa, eikä hubi tee omia versioita osista.

- **Nuolisääntö:** jokaisen perheen pelin nuoli vie tähän hubiin (`pelinKoti`, ks. Paluu). Koskee myös vaiheiden 5 ja 6 hubeja.

- **Järjestys (Heikki 1.1.2027):** murupolku → hero (`HubiHero`) → paluurivi → hubin omat pelit (`HubiOsio`) → kokoelmabanneri ja Kaikki kokoelmat
  (`HubinKokoelma`) → Muut pelit (`MuutPelit`) → Aikamatka (`AikamatkaNosto`) → Näin pelaat ja Lähteet suljettuina viimeisenä. Hubissa ei ole Laura ja
  Mikko suosittelevat -osiota eikä Tupla tai kuitti -promoa.
- **Hero puhelimessa:** koukku, päiväys ja passi, päivän peli, teksti. Päivän pelin painike näkyy ensimmäisellä ruudulla (375 × 667).
  Tietokoneella teksti ja pelien laatat vasemmalla, päivän peli oikealla. Peliä ei toisteta listassa.
- **Päivän pelin kortti:** `hubi/Nostokortti.tsx`, tilat ja kuva perheen selainosasta (`AlypelitHub.tsx`, `KarttapelitHub.tsx`), tilat pelaamatta, kesken ja tehty. Koko ja taso valitaan kortin
  alta; uudelle pelaajalle helpoin, muille viimeksi pelattu. Tehtynä kortti vie muihin pulmiin.
- **Sanaetsivä ei tuo päivän sanaa hubiin:** kesken olevasta näkyvät vain pelaajan omat arvaukset ilman värejä.
- **Lista:** kaksi saraketta puhelimessa, neljä ≥ 768 px. Kahvisudoku ja Kerrostalokyttääjä eivät ole vierekkäin
  (`lib/peliperheet.ts`, tarkistus `scripts/alypelit-paiva0.ts`).
- **Pituus 375 px:llä enintään noin 3 700 px.** Sivu tulee välimuistista, ja selain lukee tilat omasta muististaan.
- **Lime ei kuulu hubiin:** päivän pelin painike on reunaviivalla, korostus on kultaa.

### Kokoelmabanneri (1.1.2027)

`components/tn20/kokoelma/Kokoelmabanneri.tsx`, data `lib/promo/kokoelmabannerit.ts`. Yhden visakokoelman esittely ja kahdeksan sen visaa. Komponentti ei
tunne paikkaansa; `hubi/HubinKokoelma.tsx` kytkee sen hubiin ja `visa3/TuloksenNostot.tsx` tietovisan ja `jatko/PelinNostot.tsx` pelin tulokseen (yhteiset osat `jatko/Nostot.tsx`). Sivulla on yksi banneri.

- **Koot bannerin omasta leveydestä:** ≥ 800 px väriosa 38,5 % vasemmalla ja visat 4 × 2, korkeus 315–348 px. Alle 800 px väriosa ylhäällä, nappi koko
  leveydellä ja visat vieritettävänä rivinä, kortti 136 px.
- **Väri** on kokoelman `aksentti`, teksti `#131109`, nappi tumma. Ei limeä. Nimi mitoitetaan kuten otsikkonauhassa (`nimenRivit`, `leveinRivi`).
- **Visan nimi** on enintään kaksi riviä: koko lasketaan parhaasta rivijaosta (`--lw`), alle 132 px:n kortissa Barlow Condensed.
- **Kierto:** `HUBIEN_KOKOELMAT`, vaihtuu Suomen keskiyöllä. Vaalit, Euroviisut ja Juhlat näkyvät vain ikkunassaan, joka toinen päivä; ikkunat lasketaan
  `VAALIPAIVA`-, `EUROVIISU_LASKURIT`- ja juhlakausitiedoista. Ylläpidon käsinnosto (Countdownit: alku, loppu ja kokoelman slug tagina) on ajankohtainen
  niissä hubeissa, joiden listassa kokoelma on. Kalenterin automaattiset tapahtumat eivät vaikuta banneriin.
- **Visat:** 24 suosituinta, vähintään kolmesta osiosta, kun osioita on. Ei lasten visoja, kymppiä, kauden ulkopuolisia, Vaalien henkilöosioita
  (`kasvot-`) eikä visoja, joiden nimi ei mahdu kahdelle riville (`bannerinNimi.ts`). Alle 8 → 4, alle 4 → listan
  seuraava kokoelma.
- **Henkilökuvat** kohdistetaan kasvoihin: `lib/promo/henkilorajaus.json`. Uusien henkilökuvien jälkeen aja `scripts/henkilorajaus.py`.
- **Uusi kokoelma:** rivi `KOKOELMAT`-tauluun ja slug hubin listaan. Koonti epäonnistuu, jos avoin kokoelma puuttuu.
- **Vain julkaistut visat**, myös esikatselussa: luonnokset eivät ole bannerissa (`julkaistutVisat`).
- **Mittaus:** `<hubi>:kokoelmabanneri:<kokoelma>` (tuloksessa `tulos:…`), napissa pääte `:nappi` ja visoissa `:visat`.
- **Esikatselu:** `?kokoelma=<slug>` ja `?pvm=2027-02-20` (vain banneri). Kierron tarkistus: `node scripts/run-ts.cjs scripts/kokoelmabanneri-kierto.ts`.

### Karttapelit-hubi (vaihe 5, 31.12.2026)

`/peli/karttapelit`, sama hubipohja. Uusi karttapeli = rivi `PERHEEN_PELIT`-listaan ja haara `lib/promo/karttapelit.ts`:ään; hubi ja passin luku
seuraavat listaa. Heron teksti on haaste ilman pelien nimiä tai määriä (Heikki 1.1.2027); "Karttapelit" on yläotsikkona.

- **Järjestys:** hero (koukku, päiväys ja Karttapassi, päivän peli, teksti) → paluurivi →
  Muut karttapelit (myös Osavaltionaapurit, passissa Rajanaapureiden rivillä) → Pelaa aiemmat paikat (Kelikameran arkisto päivämäärinä, paikkaa ei paljasteta) → Samasta aiheesta →
  kokoelmabanneri → Muut pelit → Aikamatka → Näin pelaat ja Lähteet suljettuina. Ei suodattimia. Peli on sivulla kerran.
- **Banneri ja kortit ovat Karttapelit 2.4:n omat** (`Karttabanneri`, `Karttakortit`, `karttapelit/hubikortit.css`; Heikki 31.12.2026), eivät
  kirjaston pelipromoja: otsikko ja kuva näyttävät nyt auki olevan tehtävän (viikon reitti kartalla, päivän vuoro, uusin kamera). Data
  `lib/promo/karttapelit.ts`. Bannerin nappi on lime (poikkeus hubipohjan lime-sääntöön). Vaalipiiriketjulla on kirjaston ketjukuva. Kartanlukijan banneri ja
  kortti: pelin tienviittakuva, jossa on päivän ensimmäisen paikan ajomatkat (`/og/kartanlukija/<päivä>`; Heikki 1.1.2027). Uusi peli on listan ensimmäinen kortti (`KARTTAPELIT_KARKI`).
- **Ei valokuvaa herossa** (Heikki 1.1.2027): sama rakenne kuin Älypeleissä. Tietokoneella teksti ja pelien laatat (`karttapelit/Laatat.tsx`)
  vasemmalla, passi ja banneri 540 px:n palstassa oikealla (kuva 44 %, reittipeleissä oma pysty `juliste_hero`, Kartanlukijassa `?koko=pysty`). Puhelimessa
  banneri on heti passin alla, ja matalassa näytössä lupausrivi jää pois, jotta nappi mahtuu ensimmäiselle ruudulle.
- **Lista:** puhelimessa kaksi rinnakkain, kuva ylhäällä 16:15 kuten Älypeleissä (Heikki 1.1.2027), 851 px:stä kolme; neljä, jos viimeiselle riville jäisi yksi kortti.
- **Mittaus:** `onMitattava` rajaa pelit, jotka kannan rajoite sallii. Vaalipiiriketju lisätään, kun migraatio on ajettu.

### Tietopelit-hubi (vaihe 4, 31.12.2026)

`/peli/tietopelit`, sama hubipohja. Pelimuodot, kortin aihe ja aiherivi ovat dataa: `lib/tietopelit/muodot.ts` (uusi pelimuoto = yksi rivi).

- **Järjestys:** hero (päivän tietopulma) → kärki → Pelimuodot → Muut päivän tietopulmat → kokoelmabanneri → Muut pelit → Aikamatka → Lähteet
  suljettuna.
- **Ei valokuvaa herossa** (Heikki 1.1.2027): sama rakenne kuin Älypeleissä. Tietokoneella teksti ja pelimuotojen laatat (`Muotolaatta`)
  vasemmalla, päivän tietopulma oikealla (`hubi/TietopelitHub.tsx` + jaettu `Nostokortti`). Tietopulma vaihtuu joka päivä kolmen pelin kesken.
- **Kärki** on aihe, ei peli: kolme pelimuotoa samasta ajankohtaisesta aiheesta. Aihe ei toistu pelimuodon kortissa eikä aiherivillä.
- **Pelimuoto** (`Muotokortti`): tietokoneella pelirivin kortti (3 + 2), puhelimessa hubin vaakakortti. Alla enintään kolme aihetta ja linkki luetteloon.
- **Muut päivän tietopulmat:** ne kaksi, jotka eivät ole herossa (Löydä yhteys, Etsi virhe, Kuka kuuluu joukkoon?). Puhelimessa vaakaan vieritettävä
  rivi, 768 px:stä kaksi vaakakorttia.
- **Pituus 375 px:llä noin 5 000 px.** Luvut lasketaan aineistosta. Lime ei kuulu hubiin.

### Kuva- ja äänivisat -hubi (vaihe 6, 1.1.2027)

`/peli/kuva-ja-aanivisat`, sama hubipohja. Data `lib/kuvaAani.ts`, heron selainosa `hubi/KuvaAaniHub.tsx`.

- **Järjestys:** hero (Viikon kuvavisa) → kärki → Pelimuodot (Kuvavisa ja Äänivisa vaakakortteina) → kokoelmabanneri → Muut pelit → Aikamatka
  → Näin pelaat ja Lähteet suljettuina.
- **Viikon kuvavisa** on päivän pelin paikalla: viikon numero, päiviä jäljellä, kuvien määrä tai oma tulos. Kortin neljä kuvaa eivät ole viikon
  visassa. Pelattuna nappi on "Katso tuloksesi".
- **Kärki** on ajankohtainen aihe, josta on vähintään kaksi kuvavisaa; muuten Luonto. Kuvavisa-kortin aihe vaihtuu päivittäin eikä toistu aiherivillä.
- **Äänivisan kuva-alue** on pelin oma lintukuva puhekuplineen (`KuvaAlue.tsx`, `laji: "aanivisa"`, kuva ja kuplat `lib/aanivisat.ts`) kaikkialla, myös
  ehdotuksissa. Lähes neliössä alueessa näkyy pystykuva. Laatassa on käki samasta kuvasta (Heikki 1.1.2027).
- **Visapaketin kuva-alue** on paketin oma kuva (`quiz_packs.hero_image`), sama kuin Visapaketit-sivulla ja etusivulla. Ilman kuvaa
  `PAKETTI_KUVA_VARA` (Heikki 1.1.2027).
- **Kuka olen? ei ole hubissa**, ennen kuin peli on tehty.
- **`/kokoelma/kuvavisat` on luettelosivu:** Viikon kuvavisa ylhäällä, aiheet kolmessa ryhmässä, liput maanosittain ja vaikeustasot nappeina, Pelin tausta suljettuna.

### Porukalle-hubi (vaihe 6, 1.1.2027)

`/peli/porukalle`, sama hubipohja. Data `lib/porukalle.ts`: uusi sisältölaji = oma `PorukkaOsio`, uusi megavisa = rivi `MEGAT`-listaan (`lib/megavisat.ts`).

- **Järjestys:** hero → kärki (yksi visapaketti leveänä) → Visapaketit → Megavisat → Näin pelaatte porukalla → kokoelmabanneri → Muut pelit → Aikamatka.
- **Ei päivän peliä:** sen paikalla on läpinäkyvä juontajakuva (`HubiHero` `kuva`), ei valokuvataustaa. Puhelimessa kuva on koukun yläpuolella.
- **Kärki:** kauden paketti, muuten uusin. Osioissa enintään neljä korttia, ajankohtaiset ensin, sitten uusimmat; kärki ei toistu.
- **Näin pelaatte porukalla** on auki (`NainPelaat`): se kertoo porukan tavoista pelata, ei yhden pelin säännöistä.

### Valikko ja sivukartta peliperheistä (vaihe 6c, 1.1.2027)

Perheiden nimet, järjestys, rivit ja osoitteet ovat vain tiedostossa `lib/peliperheet.ts` (`PELIPERHEET`), pelien perhe ja järjestys listassa
`PERHEEN_PELIT`. Niistä tulevat Pelimuodot-valikko (tietokone ja puhelin), alatunniste, `/kokoelmat`-sivun Pelimuodot, hubien Muut pelit ja
sivukartan hubirivit. Järjestys näissä: Tietopelit, Älypelit, Karttapelit, Kuva- ja äänivisat, Porukalle. Valikon pisteet: `PISTE` (`TopBar.tsx`).

- **Valikossa on viisi perhettä**, ei yksittäisiä pelejä. Uusi peli ei tule valikkoon vaan oman perheensä hubiin.
- **Haku** löytää pelit nimellä (`HAUN_PELIT` ja `LISAPELIT`, `lib/haku.ts`): uusi peli lisätään sinne.

## Tähdet ja legendat (julkaistu 20.12.2026, paketti Tahdet-ja-legendat-Claude-1.8, proto 1.7)

- **Korvaa Tunnetut henkilöt -kokoelman** samassa osoitteessa `/kokoelma/tunnetut-henkilot` (Heikki 20.12.2026). Näkyvä nimi on kaikkialla "Tähdet ja legendat" (navigaatio, kokoelmarekisteri, murupolut, paluulinkit, OG-eyebrow, llms.txt). URL, slug, SEO-otsikko (page_content) ja A–Ö-sivun oma nimi "Tunnetut henkilöt A–Ö" pysyvät. Ensimmäinen Kokoelmat 2.0 -sukupolven kokoelma.

- **Rakenne (24.12.2026):** `/kokoelma/tunnetut-henkilot` on kokoelmarunko 3 (asetus `lib/kokoelmat/runko3/tahdet.ts`). Järjestys: sisäänheitto Kuka kuvassa? (päivän kymmenen kasvoa, ensimmäisenä aina tämän päivän artisti tai urheilija listasta `AVAAJAT`) → haku ja ryhmäsirut → Synttärit tällä viikolla → Tähtipelit → henkilöryhmät → suositukset. Tähtipelit: Kuka olen?, päivän teemavisa, Kaksi totta, yksi tarua ja Kumpi? (teema `ihmiset`), kaksi muuta teemavisaa ja sprintti, kaikki pelipromoina. SEO-otsikko ja -kuvaus ennallaan.
- **Pelit sivun sisällä:** `TahdetKehys` avaa pelin hash-osoitteella `#peli-<nimi>` (kuka-olen, kuka-kuvassa, kaikki-kasvot, teema-<slug>). Takaisin-nappi ja selaimen paluu palaavat samaan vierityskohtaan. Pelinäkymässä oma "← Kaikki pelit" -rivi, ei `Pelipalkki`a, ettei yläpalkki tuplaannu. Pelien kortit: `tahtiPromot` (`lib/promo/data.ts`).
- **Ilme:** tyylit rajattu `.tl-*`-luokkiin (`app/(tn20)/tahdet.css`), protot värit ja kuvarajaukset (`kuvaY`, teemojen `zoom`/`pos`). Fontit Archivo + Barlow (proton Georgia ja system-ui korvattu). Lime vain päätoimintoihin.
- **Näkyvyystaso:** `lib/tahdet/nakyvyys.ts` (paikallinen luokittelu nakyvyys.csv:stä, 385 henkilöä, 1 = A, 2 = B, 3 = C, luokittelematon = C). Taso on sisäinen, sitä ei tulosteta. C-henkilöt näkyvät vain haussa, A–Ö:ssä, henkilöryhmissä ja kalenterissa; synttärinostot A ennen B:tä; pelit vain A.
- **Päivän vastaus ei vuoda:** Kuka olen? -päivän henkilö (Helsingin päivä, `arvoitusPaivalle`) on pois sprintistä, kiireettömästä tilasta, minipeleistä ja synttärinostoista.
- **SEO:** jokainen julkaistu henkilö on tavallinen `<a href>`-linkki osioissa `osio-henkilot-<ryhmä>`; loput ovat "Näytä kaikki n" -napin takana mutta sivun HTML:ssä. Vanhat ankkurit avaavat ryhmän. Henkilösivulla kevyt paluu teemaan (`.hs-teemapaluu`, `teemaHenkilolle`: teeman kysymysten henkilöt, jääkiekkoilijat → Leijonalegendat).
- **Kirjaus:** `lib/tahdet/kirjaus.ts` vain tuotannossa; uudet pelimuodot (kuka_olen, kuka_kuvassa, tahtivisa, kumpi_syntyi) lisätty tuotannon CHECKiin migraatiolla `supabase/migrations/20261220_tahdet_pelimuodot.sql` 20.12.2026. visibility_tier-sarake ei ole ajettu (ehdotus `supabase/tahdet/20261219_tahdet_ehdotus.sql`).
- **Pelaamisen jatkuvuus (Heikki 19.12.2026, koko Tietoniekan periaate):** jokaisen pelin tuloksen alla yksi pääsuositus
  `Jatko` (`components/tn20/tahdet/Jatko.tsx`): kuvat (seuraavan sprintin kolme ensimmäistä kasvoa tai teeman kuvat),
  merkki, otsikkona seuraavan pelin kiinnostavin sisältö (sprintti: "Tunnistatko seuraavat 10 tähteä?", visa: sen
  ensimmäinen kysymys, Kuka olen?: ensimmäinen vihje) ja lime-nappi. Nopeuspeli alkaa napista suoraan lähtölaskentaan.
  Kohde: pelaamaton ensin (sessionStorage `tl-pelatut`, Kuka olen? päivän ratkaisusta). Ketju: Kuka olen? → Kuka
  kuvassa? → teemat järjestyksessä → Kuka olen? (jos ratkaisematta) → kaikki kasvot. Pääsuosituksen jälkeen
  toissijaiset rivit (Uusi sprintti, Pelaa uudelleen, muut teemat ilman suositeltua), henkilölinkit ja Kaikki pelit.
- **Seuraava kysymys:** vastauksen jälkeen lime-nappi "Seuraava kysymys"; mobiilissa (< 900 px) kiinteä alapalkki
  `env(safe-area-inset-bottom)`-varalla Safarin alapalkin yläpuolella (sama malli kuin Äänivisassa), desktopilla heti
  palautteen alla. Fokus siirtyy nappiin. Sama oikean ja väärän vastauksen jälkeen; nopeuspeli etenee itse. Minipeleissä
  nappi vieritetään näkyviin (`scroll-margin-bottom`).
- **Lime-napit:** aina tumma teksti `#161510`. Tyylien perusnollaukset (`a`, `button`, otsikot) ovat `:where()`-muodossa,
  jotta ne eivät ohita `.tl-cta`-luokkaa (19.12.2026 bugi: valkoinen teksti limellä ja Seuraava-nappi ilman pilleriä).
- **Mitoitus:** pelin kysymysotsikko `clamp(18px, calc(1.6vw + 13px), 27px)` (KORTTISÄÄNTÖ-kalibrointi tahdet.css:ssä).

## Visasivu 3 (Heikki 25.12.2026, CD-mallit tietoniekka-visasivu-uudistus ja tietokoneella tietoniekka-visasivu-pitka)

Periaate: kun kävijä tulee yhteen visaan, hän tulee Tietoniekkaan. Koskee kaikkia aikuisten visoja (`/visa/…`, `/peli?visa=`);
myös Päivän visaa (`?paivan_visa=1`) ja luonnosten esikatselua (Heikki 27.12.2026). Lasten visat pitävät oman näkymänsä. Koodi: `components/tn20/visa3/`, tiedot `lib/visa3/`.

- **Ennen peliä** (`Alku.tsx`): kapea kuvakaista, aihe, otsikko ja 1. kysymys vaihtoehtoineen. Vastaus aloittaa pelin, ei Aloita-nappia.
  Kolme muotoa: kaista, henkilö (pyöreä kuva) ja kuvaton (aiheen väri). Kysymys ja neljä vaihtoehtoa mahtuvat 375 × 667 -näytölle.
  Haaste (`quizzes.haaste`, enintään 40 merkkiä, saa olla tyhjä; Heikki 27.12.2026): ≥ 768 px iso teksti ja sen yllä pienellä "AIHE · visan
  nimi", puhelimessa yksi rivi visan nimen alla. H1 ja title ovat aina visan nimi. Tyhjänä näkymä on sama kuin ilman kenttää.
  Aikainen napautus ennen sivun valmistumista toimii linkkinä (`?aloita=1&k=…&valinta=…`).
  `?aloita=1` ohittaa tämän näkymän vain, kun vastaus on jo annettu (`k` ja `valinta`, tai tuloksen siirto `sk`). Pelkkä `?aloita=1` avaa
  tämän näkymän. Linkkiin sitä ei enää lisätä, paitsi henkilövisaan, jonka parametriton osoite vie henkilösivulle.
- **Lime** on vain yhdessä paikassa kerrallaan: avauskysymyksen kehys, pelissä Seuraava-nappi, tuloksessa seuraavan visan kehys.
- **Tulos** (`Tulos.tsx`): tulos ja taso → rivi oikein ja väärin → Katso vastaukset, Jaa visa → "Seuraava visa": tunnisterivi (rivikuva 96 × 72, nimi, haaste),
  edistymispalkki ja 1. kysymys → tuloksen nostot → Ajankohtaista nyt → Lisää pelattavaa. Tulos kasvaa ≥ 768 px yhtä korkeaksi kuin seuraavan visan kortti.
  Pelaa uudelleen on Katso vastaukset -näkymässä. Jaa visa on sama `tulos/JaaVisa.tsx` kuin kokoelmasivun
  avausvisassa (`JakoIkkuna`, Heikki 27.12.2026). Tarkistus: `scripts/jako-tarkistus.cjs`.
- **Tuloksen nostot** (`TuloksenNostot.tsx`, Heikki 1.1.2027): kaksi hyväksyttyä osaa, ei uusia versioita.
  - *Kokoelmabanneri*: visan kotikokoelma (`visanKoti`; Euroviisujen omat visat → Euroviisut, artistin tai yhtyeen visa → Musiikki), ilman kokoelmaa Tietopelit-hubin päivän kokoelma.
    Vaalit, Euroviisut ja Juhlat oman visansa jälkeen ympäri vuoden. Palvelin (`tuloksenBanneri`) antaa 24 ehdokasta: ensin suositusmoottorin
    lista, sitten bannerin oma valinta. Selain näyttää kahdeksan pelaamatonta (tai neljä). Vajaat paikat täytetään pelatuilla, kauimmin sitten
    pelattu ensin, merkintä "✓ 7/10". Pois: pelattu visa, seuraavan visan kysymys ja Ajankohtaista nyt -osion visat. Bannerin alla henkilön tai
    kaupungin oma sivu pienenä linkkinä.
  - *Kokeile heti*: `Promorivi` kuten etusivulla. Saman aiheen pelit moottorista (enintään kaksi) → Aikamatka → visan kokoelman oma Kumpi? ja Yhdistä
    (`omanAiheenPelit`) → etusivun kierto (`Paiva3.kokeile`).
    Neljä eri pelimuotoa, ei Ajankohtaista nyt -osion pelejä. Tupla tai kuitti ei ole täytteenä. Puhelimessa vieritettävä rivi.
  - *Mittaus*: `seuraavaksi_tapahtumat`, paikat 11 (banneri) ja 12 (Kokeile heti), sama näkymän tunniste kuin paikassa 7. `saanto`
    `banneri:<kokoelma>:visat|nappi` tai `kokeile:<peli>`. Lähde `tulos:kokoelmabanneri:<kokoelma>:visat|nappi` ja `tulos:kokeile:<peli>`.
  - *Esikatselu*: `/visa/<slug>?nayta=tulos` avaa valmiin esimerkkituloksen kirjaamatta peliä. Ei toimi tuotannossa.
- **Jaettu lohko** (`JaettuLohko.tsx`) ennen peliä; tuloksessa siitä ovat vain Ajankohtaista nyt ja Lisää pelattavaa: Pelaa myös nämä → sisaraiheen visat → Ajankohtaista nyt →
  Tietoniekka suosittelee → Lisää pelattavaa. Kaikki pelikortit ovat pelipromoja (`promo/Pelipromo.tsx`, `Promorivi.tsx`), ei omia versioita (Heikki 27.12.2026).
  - *Pelaa myös nämä*: suositusmoottorin lista (alla). Kuusi ensimmäistä pelaamatonta visaa ja enintään kaksi peliä, yksi kortti per pelimuoto. Ei ehdokkaita = ei osiota.
    Tunniste muuttuu pelipromoksi tiedostossa `lib/suositukset/pelit.ts`. Peli ilman promotekstejä (kuvavisat Liput ja Vaakunat) väistyy
    listan seuraavan tieltä.
  - *Sisaraiheen visat* ("Muuta urheilua", "Muita kaupunkeja ja kohteita"): neljä suosittua visaa samasta kokoelmasta, eri lajista tai aiheesta.
    Otsikot `SISAROTSIKOT` (`lib/visa3/samasta.ts`). Vain täysi rivi, ja vain ≥ 768 px: puhelinnäkymä on hyväksytty ilman osiota.
  - *Ajankohtaista nyt* (`lib/visa3/paiva.ts`): päivän visa, päivän synttärit, enintään kaksi tapahtumaa samoista kokoelma-asetuksista kuin
    kokoelmasivuilla (juhlat, kaudet, lähtölaskennat kahden viikon sisällä), Sääniekka ja Kelikamera.
  - *Tietoniekka suosittelee*: toimituksen lista yhdessä paikassa, `lib/suositukset/suosittelee.ts` (järjestys, voimassaolo). Enintään neljä
    nostoa; peli jää pois, jos se on jo Pelaa myös nämä -osiossa. Ei väitä liittyvänsä visaan.
  - Päivän tieto haetaan selaimessa kerran (`/api/visasivu/paiva`) taustalla heti, kun kysymys on näkyvissä, ei vasta vierittäessä (Heikki 27.12.2026,
    `lib/visa3/ennakkohaku.ts`).
    Korkeus varataan ennen hakua: puhelimessa rivien määrä tulee palvelimelta (`tanaanRiveja`). Tietokoneella kortit piirretään, kun
    osio on tulossa näkyviin, jottei sivun paino kasva. Vastaus on kaikille sama ja
    välimuistissa, eli ei kävijäkohtaisia palvelinkutsuja. Tulokset ja pelatut luetaan selaimen muistista.
- **Tavutus** (`lib/kokoelmat/data.ts`, Heikki 27.12.2026): kysymysteksti `katkoKysymys` tavutetaan vasta yli 21 kirjaimen sanoista, muut tekstit
  `katko` yli 14 kirjaimen sanoista. Yhdyssana katkeaa ensin osien rajasta (Talvi-klassikossa). Uusi alkuosa lisätään `ALKUOSAT`-listaan.
- **Asettelu ≥ 768 px (Heikki 27.12.2026):** ei sivupalstaa millään leveydellä. Alku on kaksi yhtä korkeaa palstaa koko leveydellä: kuva, aihe
  ja nimi samalla pinnalla vasemmalla, 1. kysymys oikealla (tuloksessa tulos ja seuraava visa). Muut osiot koko sisältöleveydellä (1184 px)
  allekkain, väli 112 px. Visat 3 + 3, 5 tai 4 rinnakkain, yksi tai kaksi vaakakortteina: rivi on aina täysi. Aiheen pelit vierekkäin.
  Ajankohtaista: ≥ 1200 kolme palstaa (kuvarivit, Sääniekka, Kelikamera), 1024 rivit rinnakkain korttien yllä, 768 allekkain.
  Ennen päivän hakua osiossa on neljän pelin nimet ja osoitteet tavallisina linkkeinä palvelimen HTML:ssä (hakukoneet, Heikki 27.12.2026):
  ei kuvia eikä hakuja. Linkit jäävät, jos haku ei onnistu. Tietoniekka suosittelee on lämmin kaista reunasta reunaan: kultaviivat, keskitetty kultainen otsikko, neljä promoa rivissä.
  **Tyhjän tilan sääntö:** ei tyhjää aluetta, joka on korkeampi kuin osioiden väli ja leveämpi kuin yksi korttipalsta. Tarkistus
  `scripts/visasivu-asettelu.cjs` (verify). Puhelimen näkymä (alle 768 px) on hyväksytty sellaisenaan, eikä sitä muuteta tietokoneen mukana.
- **Seuran oma Kumpi?** (`kumpi:seura-*`): molemmilla vaihtoehdoilla on seuran paita (`kumpiKohteet`, Heikki 27.12.2026).
- **Suositusmoottori:** `quiz_aiheet` (visojen ja pelien aiheet painoineen) → `laske_suositukset()` joka yö (pg_cron) → `quiz_suositukset`.
  Sivu vain lukee valmiin listan (`lib/suositukset/lista.ts`). Harvinainen yhteinen aihe painaa eniten, eikä eri lajin visaa tai peliä
  ehdoteta. Seuravisa ei ehdota kilpailijan visaa, pelaajaa eikä peliä (oman seuran derby käy), ja seuran Kumpi? vaatii saman seuran tai
  jääkiekon. Seuravisa ei nouse muun kuin urheiluvisan ehdotukseksi pelkän paikkakunnan takia, mutta kaupunkivisa
  (`category` = kaupungit) saa ehdottaa oman kaupunkinsa seuroja ja derbyä. Urheilija, jonka seuraa ei tiedetä, ei nouse
  seuravisaan pelkän lajin ja paikkakunnan takia, jos paikkakunnalla on useampi seura. Henkilö kytkeytyy visaan mainintana vain, kun `celebrity_related_quizzes.score` ≥ 1. Tasapisteissä ja täytteessä lähin juhla
  tai kausi ensin; täytettä samasta kokoelmasta tulee vain, kun omia ehdotuksia ei ole yhtään (Heikki 27.12.2026). Tuloksen seuraava visa on listan ensimmäinen pelaamaton. Käsin: aihe tauluun `quiz_aiheet` (`kasin`), kiinnitys ja esto tauluun
  `quiz_suositus_poikkeukset`. Uusi peli = aiherivit kantaan ja tunniste tiedostoon `lib/suositukset/pelit.ts`.
  Tarkistus: `/kirjasto/suositukset` (sisäinen, noindex).
- **Kerrostalokyttääjän lauta** etusivun Päivän pelit -osiossa (`etusivu5/KerrostaloKortti.tsx`, `visa3/KerrostaloLauta.tsx`, muoto `rivi`) piirretään pelin moottorista päivän Helppo-tasolla. Tilat: aloittamatta, kesken
  (talot laudalla), tehty. Moottorin asetuksia ei muuteta kortin takia: muutos vaihtaisi päivän tehtävän.
- **Pelipalkki:** tunnus keskellä visasivulla.
- **Mittaus:** pelin lähde `visasivu3:<osio>:alku` tai `:tulos`, osiot `samasta-visa`, `samasta-peli`, `ajankohtaista-<kohde>`, `suosittelee-<kohde>`; seuraava visa `tulos:seuraava`.
- **Paino:** puhelimessa enintään noin 1 Mt. Kaistan ja korttien kuvista pienet kopiot (`scripts/pienet-kuvat.py`), ajettava uusien kuvien jälkeen.
- **Kuva ja 1. kysymys kuuluvat yhteen (Heikki 22.12.2026).** Ne näkyvät vierekkäin, joten kuvassa ei saa olla eri rakennus, eläin tai henkilö
  kuin se, josta kysytään, eikä kuva saa paljastaa vastausta. Korjaus: kuvan aiheesta kertova kysymys ensimmäiseksi.
- **Visasivu 2.0:n alaosa** (`visa2/VisaAla.tsx`, `lib/visa2/koostaja.ts`) on käytössä enää Kelikamerassa.
- **Lasten visasivu 2.0** (`LAPSET2` tiedostossa `lib/lapset/data.ts`, 7 visaa): isommilla (8–12) 1. kysymys heti pelinäkymässä, ei Aloita-nappia;
  ääni alkaa ▶-napista tai vastauksesta. Pienillä (4–7) Aloitetaan-nappi pysyy, koska puhelin sallii äänen vasta napautuksesta.
  Alla ja tuloksessa `LisaaVisoja.tsx`: **vain lasten visoja**, ei koskaan aikuisten sisältöä. Kortin vastaus vie visaan (`?valinta=`).
  **Lasten visat pysyvät nykyisellään** (Heikki 27.12.2026): 7 visaa tällä versiolla, muut 8 entisellä, eikä niitä siirretä aikuisten visojen malliin.
  `LastenPeli` on vain lasten visoille (`scripts/vanhat-nakymat-tarkistus.cjs`).

## Luonto 2.0:n osat, jotka ovat yhä käytössä (25.12.2026)

Luonnon kokoelmasivu siirtyi Kokoelmarunkoon 3 (aalto 3). Luonto 2.0:n sivurakennetta ei enää ole, mutta nämä osat elävät muualla:

- **Pelattava kortti `KorttiVisa`** (`components/tn20/luonto2/`) · Visasivu 2.0 ja Päivän visa. Sama visa on sivulla yhdessä pelitilassa
  (sessionStorage `ln2:visa:<slug>`), vaihtoehdot kahteen sarakkeeseen vain, kun sanat ≤ 12 merkkiä (`kaksiSaraketta`).
- **Kuvapeli `KuvaPeli`** ja reitit `/api/luonto/{visa,kuvat,mega}` · Visasivu 2.0. Sisäänheitto hakee loput kysymykset `/api/luonto/visa`sta.

## Kokoelmarunko 3 (seitsemäntoista kokoelmaa, 25.12.2026)

Uusi kokoelmasivun runko, joka alkaa pelattavalla kysymyksellä. Käytössä: Musiikki (pilotti), Kulttuuri, Nostalgia, Tiede ja teknologia,
TV ja suoratoisto, Elokuvat (aalto 1), Maantieto, Vaalit, Juhlat, Tähdet ja legendat sekä Suomen kaupungit (aalto 2), Historia sekä Jääkiekko, Urheilu, Luonto, Euroviisut ja Jalkapallo (aalto 3). Sivu on aina `<Runko3Sivu asetus={…} />` (`components/tn20/runko3/Runko3Sivu.tsx`) ja metatiedot,
eikä vanhaa runkoa ole enää varalla. Muut kokoelmat siirtyvät aalloittain Heikin luvalla, ja siihen asti niitä koskee luku Kokoelmarunko.

- **Rakenne** · `components/tn20/runko3/KokoelmaRunko3.tsx`, tyylit `runko3.css` (`kr3-`). Kokoelma on asetus
  `lib/kokoelmat/runko3/<slug>.ts` (tyyppi `tyypit.ts`), data `data.ts`. Ei sivukohtaista komponenttia.
- **Järjestys** (Heikki 30.12.2026, sama puhelimessa ja tietokoneella) · sivun alkuosa pysyy kokoelman omassa aiheessa: otsikkonauha →
  kymppikortti (sisäänheitto) → ensimmäinen osio → kokoelman omat pelit → toinen osio → Ajankohtaista nyt → loput osiot, joiden väleissä ovat toisen aiheen promot →
  Laura ja Mikko suosittelevat → muualla. Tunnusosien paikat: haku heti sisäänheiton alla, valitsin ja vuosikymmenet ensimmäisen osion alla,
  aikajana osioidensa ympärillä (ensimmäinen osio ja pelit ovat nauhan alla), sijoitusnauha ennen toista osiota.
  - **Toisen aiheen promot** (`promojenPaikat`, `lib/kokoelmat/runko3/rivit.ts`): enintään kolme, aikaisintaan toisen osion jälkeen, tasaisesti osioiden
    väliin ja viimeinen ennen suosituksia. Kahden osion sivulla promoja on yksi, kolmen osion sivulla kaksi.
  - **Poikkeavat paikat ovat asetuksia**, ei kokoelmakohtaista koodia: `karki` (ensimmäinen osio), `jarjestys.ajankohtaista` ja `jarjestys.promot` (minkä
    osion jälkeen, 1 = toisen) ja `jarjestys.ekaPromo` (aina ensimmäisessä promopaikassa). Nyt Elokuvat (kotimaiset ensin, promot kolmannen osion jälkeen,
    Mikä maa? ensin) ja Musiikki (Ajankohtaista neljännen osion jälkeen, Kelikameran perässä).
  - Kierto valitsee päivän promot, ja ne ovat sivulla `promot`-listan järjestyksessä. Siksi Kulttuurissa Kelikamera ja Tieteessä Sääniekka on aina
    juuri ennen Mikä maa? -promoa, kun molemmat ovat vuorossa.
- **Yläosa: otsikkonauha ja kymppikortti** (30.12.2026, `Otsikkonauha.tsx`, `otsikkonauha.css`, laskenta `lib/kokoelmat/runko3/nauha.ts`) ·
  kaikilla kokoelmasivuilla paitsi Lasten visoissa.
  - **Nauha** on kokoelman aksentin värinen. Siinä on kokoelman nimi (sivun ainoa h1), koukku myyntitekstinä ja pelimuotorivi. Ei muita tekstejä,
    paitsi Vaalien laskuri ja Juhlien haastepalkki koukun alla. Teksti #131109, kontrasti aksentilla vähintään 4,5:1.
  - **Nimen koko** lasketaan leveimmästä rivistä (`nimenRivit`, `leveinRivi`), enintään 210 px (tietokone) ja 96 px (puhelin). Pitkä nimi jakautuu kahdelle
    riville. Rivi, jolla on Ä, Ö tai Å, saa lisätilaa pisteille (`data-pisteet`).
  - **Pelimuotorivi** (`pelimuotorivi`) syntyy sivun osioista samassa järjestyksessä kuin osiot. Linkki vie osioon tai pelikorttiin. Alle kahden
    pelimuodon riviä ei näytetä. Puhelimessa ja tietokoneella on oma rivi, koska päivän pelien paikka on eri.
  - **Kymppikortti** on sisäänheittovisa: kerma pohja, tumma reuna, kova varjo, nauhan alareunan päällä (88 px, puhelimessa 44 px).
    Aihepillerit tulevat vain visan alaotsikosta (`aihepillerit`, 2–3 lyhyttä, vain tietokoneella); jos niitä ei synny, ne jäävät pois.
  - **Tulosnauha** (`Tulosnauha`, `.on-tulos`, Heikki 30.12.2026) on kortin yläreunassa vasta, kun visa on pelattu loppuun: merkki, visan nimi,
    tulos kultaisena ja Jaa visa. Kortti on kokonaan seuraavan visan. Nauha näyttää viimeksi pelatun visan, kunnes seuraava on pelattu loppuun,
    myös kun kävijä palaa sivulle samalla istunnolla. Nimi enintään kaksi riviä, koko pisimmästä sanasta (`nauhanNimi`). Alle 390 px:n puhelimessa ei merkkiä.
    Kortin yläreuna pysyy paikallaan. Nauha 240 ms, pelattu visa pois 170 ms.
  - **Nimi "<kokoelma genetiivissä> kymppi"** (Musiikin kymppi). Sanaa sekavisa ei näytetä missään; slugit ovat ennallaan. Juhlissa kortti pitää
    kauden visan oman nimen. Nimet ovat kannassa (`supabase/migrations/20261230_kymppinimet.sql`).
- **Tietokonenäkymä ≥ 768 px** (Heikki 25.12.2026, `runko3-tietokone.css`; puhelimen tyylit `runko3.css`) ·
  - **Promokaista** (`Kaista.tsx`): koko leveyden kaista osioiden välissä, ei koskaan osion sisällä. Siinä on yksi leveä promo (Sääniekka,
    Kerrostalokyttääjä, Tupla) tai kaksi vaakakorttia. Paikat ovat samat kuin puhelimen
    mainospaikat (`promojenPaikat`).
    Pelit valitsee `paivanKaistat` (`promot.ts`) samasta päivän kierrosta kuin puhelimessa; sama peli on sivulla kerran. Maantiedossa
    Aikamatkan pari on Kumpi? (`kaistapari`).
  - **Visarivi on aina täysi** (`laskeRivit`): enintään 6 (≥ 1200), 5 (≥ 1024) tai 4 (≥ 768) korttia, jotka levenevät. Peräkkäiset lyhyet
    osiot jakavat rivin omilla otsikoillaan. Kun rivillä on 1–2 visaa, kortti on vaakaan. Kuva enintään 2:1. Yli 300 px leveä kortti hakee
    640 px:n kuvan, muut 360 px:n.
  - **Pelirivi**: yhteinen pelipromo, ks. Pelikortit alla. Megavisa on rivillä kortti muiden joukossa.
  - **Ajankohtaista nyt**: enintään kolme laatikkoa rinnakkain. Paikka on sama kuin puhelimessa (ks. Järjestys).
  - **Tarkistus**: `scripts/kokoelma-tietokone.cjs` (verify). **Promokirjasto**: `/kirjasto`, `lib/promokirjasto.json`.
- **Kärkiosio** (asetus `karki: {osio, kaudet?}`, Heikki 25.12.2026; Jääkiekko, Urheilu, Jalkapallo, Euroviisut) · sivulla, jolla on seura- tai lajivalitsin,
  sisäänheiton jälkeen tulee ensin yksi kuvallinen visaosio ja vasta sen alle valitsin: sisäänheitto → kärkiosio → valitsin → pelit →
  toinen osio. 30.12.2026 alkaen jokainen sivu alkaa näin, ja `karki` valitsee osion, kun se ei ole järjestyksen ensimmäinen. Paikka on toimituksellinen: osio vaihdetaan asetuksesta, ja `kaudet` (`{kausi, osio}`)
  vaihtaa sen päivän mukaan itsestään. Osio ei näy sivulla toista kertaa alempana. Nyt Jääkiekko `liigan-kohokohdat`, Urheilu `talviurheilu`,
  Jalkapallo `maajoukkueet`, Euroviisut (ei valitsinta) `euroviisut-suomi-umk`, Elokuvat `kotimaiset-elokuvat`. Ei koske Tähtien ja Kaupunkien hakukenttiä.
- **Kumpi?-nosto** · parin molemmat nimet ovat laajasti tunnettuja (Heikki 25.12.2026, kaikki kokoelmat). `nostoKysymys` (`lib/kumpi/sivu.ts`)
  hylkää muut parit listan `lib/kumpi/tunnetut.ts` perusteella. Uusi Kumpi?-teema tarvitsee nimensä listaan. Itse peli käyttää kaikkia pareja.
- **Pienet kuvat ja sivun paino** · tavoite noin 1 Mt puhelimessa koko sivu vieritettynä. Visakortit, suositukset ja juontajat käyttävät
  `pieniKuva(src, "360"|"640"|"240")`-kopioita (`public/20/pieni/`). Uuden kuvan jälkeen: `python3 scripts/pienet-kuvat.py http://localhost:3100`
  sivuston ollessa käynnissä. Kuva ilman kopiota näkyy alkuperäisenä.
- **Tunnusosa aikajana** (`Aikajana.tsx`, asetus `aikajana: [osioiden slugit]` ja `aikajananNimi`, käytössä Historiassa ja Juhlissa) · vieritettävä sirunauha: sirussa on
  vuosiväli ja nimi, jotka tulevat kokoelman osiosta (`vuodet`, `chip`). Napautus vie osioon, ja nauha pysyy ruudun
  yläreunassa (72 px) aikakausiosioiden ajan. Sivuston yläpalkki vierii sivun mukana pois, joten nauha ei jätä sille tilaa. Osio
  korostuu, kun sen otsikko tulee ruudun yläkolmannekseen (Heikki 24.12.2026); napautettu siru pysyy valittuna, kunnes pelaaja vierittää. Osio, joka ei ole
  listassa (Historian teemat), tulee viimeisenä ilman sirua. Sirut ovat ankkurilinkkejä. Sirusta avatun osion visat kirjautuvat lähteellä `tunnusosa`.
  Aikakausissa on usein 1–3 visaa: puhelimessa yksinäinen kortti ja kolmas kortti ovat vaakakortteja.
- **Tunnusosa vuosikymmenet** (`Osat.tsx` `Vuosikymmenet`, asetus `vuosikymmenet: {alku, loppu}`, käytössä Nostalgiassa) · laatat
  Aikamatkan vuosikymmenille. Vain vuosikymmenet, joilta on pelattava vuosi. Lähde `kokoelma:<slug>:vuosikymmen`.
- **Tunnusosa päivän pelit** (`PaivanPelit.tsx`, asetus `paivanPelit`, Maantiedossa "Tänään kartalla") · samat hyväksytyt
  300 × 250 -promot kuin mainospaikassa (`Promokortti`), vierekkäin tai rivittyen (tietokoneella vaakakortit). Ei omia korttiversioita. Peli, jota ei voi
  pelata, jää pois. Näitä pelejä ei näytetä sivulla promoina. Lähde `kokoelma:<slug>:tunnusosa`.
- **Lähtölaskenta otsikkonauhassa** (asetus `laskuri: {pvm, teksti, tanaan}`, Vaaleissa) · luku nauhassa koukun alla. Tapahtumapäivänä teksti
  `tanaan`, sen jälkeen laskuri poistuu itsestään. Teema vaihtuu asetuksesta (koukku, laskuri, sisäänheitto).
- **Kaudet** (`lib/kokoelmat/runko3/juhlat.ts`) · asetus voi olla funktio päivästä (`AsetusTaiPaivasta`). Juhlissa kausi vaihtaa koukun, aksentin,
  haastepalkin, sisäänheiton, pelit ja ensimmäisen osion; kausien välissä arkitila. Kausi alkaa n päivää ennen juhlaa ja loppuu juhlan viimeisenä
  päivänä (`lib/juhlat.ts`), joten vuosia ei päivitetä. Poikkeus: joulupelien `JOULUKAUSI` (`lib/jouluJulkaisu.ts`). Esikatselussa `?pvm=2027-04-28`.
- **Haastepalkki** (asetus `haaste: {nimi, osio}`) · koukun alla nimi, palkki ja "3/13": osion visat ja niistä tässä selaimessa pelatut. Alle kahden
  visan osiosta palkkia ei näytetä.
- **Yhden visan osiot aikajanalla** ovat puhelimessa allekkain vaakakortteina, tietokoneella yhteisellä rivillä.
- **Ajankohtaista** · otsikko asetuksesta (`otsikko`, Juhlat "Seuraavaksi kalenterissa").
- **Joulupelit** · `pelit.haasteet`: samat pelimuotokortit (`PelimuotoKortit`) kuin visapaketissa ja jouluvisan tuloksessa. Visapaketti on linkki korttien alla (`kaikki`).
- **Jatkot** · lasten visa ei tule aikuisten visan perään. `jatkotOsioittain`: lähimmän osion visat ensin.
- **Henkilökortit** (`Osat.tsx` `Henkiloosio`, osion asetus `henkilot: true`, Vaaleissa) · pyöreä kuva ja nimi, kolme rinnakkain (tietokoneella kuusi), kortti vie
  henkilösivulle. Näkyvissä yksi rivi eli kolme henkilöä (tietokoneella kuusi), loput
  "Näytä kaikki n" -napista. Nimen alla on sama Pelaa-kehote kuin visakorteissa (Heikki 24.12.2026). Kuvaton henkilö saa nimikirjaimet.
- **Tunnusosa haku** (`Haku.tsx`, asetus `haku`) · hakukenttä ja sirut heti sisäänheiton alla. `mista: "henkilot"` (Tähdet) etsii henkilökorteista, ja sirut
  rajaavat ryhmään; `mista: "visat"` (Kaupungit) etsii visakorteista, ja sirut ovat linkkejä. Haku etsii sivulla jo olevista korteista, joten se ei tee pyyntöjä.
- **Tunnusosa seuravalitsin** (`Seuravalitsin.tsx`, asetus `seurat: {nimi, ryhmat, tiedot}`, Jääkiekossa ja Jalkapallossa) · kärkiosion alla. Sirut (sama tyyli
  kuin haussa) vaihtavat ryhmää, ja ryhmä on kokoelman osio, joten seurat tulevat datasta. Kortissa on seuran nimi ja kaksivärinen palkki
  (`tiedot`: nimi ja värit visan slugista), ei logoja eikä kuvia. Kortti avaa seuran visan. Seuraosio ei näy enää osioissa, mutta sen visat ovat
  sisäänheiton jatkoissa. Kaikki ryhmät ovat HTML:ssä. Lähde `kokoelma:<slug>:tunnusosa`.
- **Tunnusosa lajivalitsin** (`Lajivalitsin.tsx`, asetus `lajit: {nimi, omatSivut}`, Urheilussa) · kärkiosion alla kuvake (SVG, `KUVAKKEET` osion
  slugista) ja lajin nimi. Lajit ovat sivun osiot, ja kortti vie osioon; nuoli vain lajilla, jolla on oma kokoelmasivu (`omatSivut`). Valitsimesta avatun
  osion visat kirjautuvat lähteellä `tunnusosa`. Uusi laji-osio tarvitsee kuvakkeen, muuten se saa mitalin.
- **Tunnusosa sijoitusnauha** (`Sijoitusnauha.tsx`, Euroviisuissa) · Suomen sijoitukset vuosittain datasta (`haeNauha`), vaakaan vieritettävä. Vuosi on
  linkki, kun edustajalla on henkilösivu tai vuosikymmenellä julkaistu visa. Lähde `kokoelma:<slug>:tunnusosa`.
  Lähtölaskennan rivejä on Ajankohtaisessa yksi kerrallaan: UMK-finaaliin asti UMK, sen jälkeen Euroviisujen finaali.
- **Äänikysymys sisäänheitossa** (`Soitin.tsx`, Luonnossa) · soitin kysymyksen yllä. Ääni alkaa vain painalluksesta, ja soiva aalto on sivun ainoa looppi.
- **Lajin henkilöt** (asetus `henkilot: {otsikko, lajit}`, Jääkiekossa, Jalkapallossa ja Urheilussa "Tähdet ja legendat") · lisää `Henkiloosio`n lajin urheilijoista.
- **Kortti vie visan aihesivulle** (asetus `kortit`, Kaupungit) · visan id:stä kortin nimi ja osoite. Kaupunkivisan kortti vie kaupunkisivulle; tunturivisalla
  ei ole kaupunkisivua, joten kortti avaa visan. Sisäänheiton jatkot pelaavat silti itse visan, ja sisäänheittovisan kortti pysyy osiossaan.
- **Kuvakysymys sisäänheitossa** · `sisaanheitto` voi olla funktio, joka antaa valmiin visan (Tähdet: `paivanKasvot`). Kuvallisen kysymyksen
  vaihtoehdot ovat kahdessa sarakkeessa, jotta kaikki mahtuu ruudulle 375 × 667. `henkilojatkot` rajaa jatkovisojen määrän.
- **Kokoelman omat pelit** · sivu antaa `omatPelit`-kortit ja asetus `pelit.linkit` muut linkit korttien alle. `synttariTaso` rajaa synttärit.
- **Oma tietolähde** (asetus `kohteet`) · kun kortit eivät tule suoraan visataulusta (Vaalit: visat ja henkilöt `lib/vaalit/data.ts`).
- **Sisäänheitto** (`Sisaanheitto.tsx`) · visa pelataan sivulla samalla logiikalla ja tallennuksella kuin Visasivu 2.0. Tilat:
  kysymys, vastattu, tulos ja seuraavan visan ensimmäinen kysymys. Seuraava on kokoelman suosituin pelaamaton visa. Palaava pelaaja
  näkee tuloksen heti tulosnauhassa. Vain ensimmäisen visan kysymykset tulevat sivun mukana. Vaihto: `sisaanheitto` kokoelman asetuksessa;
  valittu visa ei näy enää osioissa.
  Kirjaa pelit myös esikatselussa (`kirjaa(…, { esikatselussa: true })`), toisin kuin Visasivu 2.0. Lähde annetaan
  kirjaukselle suoraan (`kirjaaLahteella`), joten se ei jää seuraavan pelin lähteeksi.
  Ulkoasu on kymppikortti (ks. Yläosa); lime on vain Seuraava-napissa.
- **Pelikortit** (`Pelikortit.tsx`) · osion otsikko on muotoa "Kulttuuripelit", "Tv-pelit". Jokainen peli on **pelipromo**
  (`components/tn20/promo/Pelipromo.tsx`, `pelipromo.css`, Heikki 27.12.2026): kuva-alue (pelin ydinhetki), nimi ja aihetunniste, arvolupaus,
  tietorivi ja pelikohtainen kehote. Koko kortti on yksi linkki, kehote on reunaviivalla (ei limeä).
  - **Koko tulee kortin omasta leveydestä** (container query): pinottu < 440 px, vaaka 440–699, leveä ≥ 700.
  - **Rivi** (`Promorivi.tsx`): yksi peli = leveä, kaksi = vaakakortit, 3–4 = pelirivin kortit, useampi jaetaan tasan riveihin samalla
    säännöllä (7 = 4 + 3). Pelirivin kortti on enintään 400 px, ja rivin kortit ovat keskenään samankokoiset. Puhelimessa allekkain.
  - **Tekstit** `lib/promo/tekstit.ts`, **data** `lib/promo/data.ts` (`haastePromo`, `tuplaPromo` …). Luvut datasta tai pelin vakioista.
    Yksittäisellä pelillä ei ole tekstinappia: vain "Kaikki …-pelit" -hubilinkit ovat rivin alla.
  - **Kumpi?-pari** (`lib/promo/kumpikuvat.ts`): molemmista kuva, molemmista pelipaita tai molemmista tekstilaatta, ei koskaan sekaisin. Kuva on
    henkilön, kohteen tai lajin oma kopio. Elokuvien ja sarjojen julisteita ei käytetä.
  - **Yhdistä-pari** (Heikki 29.12.2026): lila kuva-alue, erän nimi ja kysymys, yksi valmis pari ja kaksi paria ristissä. Kortti avaa saman erän
    (`?sarja=`). Kortti on Järjestä-kortin paikalla, muuten rivin lopussa, kun kokoelma on pelattavissa; muuten Järjestä pysyy (`haePelit`).
    Yli 10 merkin sana vaihtaa alle 760 px:n kortin tekstit Barlow Condensediin.
  - **Järjestys puhelimessa** (Heikki 27.12.2026): ensimmäinen visaosio ennen pelejä. Tietokoneella pelit ovat entisellä paikallaan.
    Pelit ovat siksi sivulla kahtena kopiona, joista toinen on piilossa (`kopio`, `data-ankkuri`).
  - **Pikkukuvat**: `scripts/promo-kuvat.py` → `public/20/promo/`.
- **Sisäänheittovisan kuva ja koti** · kortti- ja jakokuva on rajaus kokoelman pääkuvasta (`<slug>.webp` kokoelman kansiossa). Nostalgian
  sekavisa on kannassa yleistietoa ilman nostalgia-tagia, joten sen koti annetaan koodissa (`NOSTALGIAN_OMAT`, `lib/visanKokoelma.ts`):
  tagi toisi visan sivun osioihin toiseen kertaan.
- **Mainospaikka puhelimessa** (`Mainospaikka.tsx`) · aina 300 × 250. Ennen mainoksia oma promo (`promot.ts`): Aikamatka, Kerrostalokyttääjä,
  Kelikamera, Sääniekka ja Mikä maa?. Joukko siirtyy yhden paikan päivässä (Helsingin päivä), ja kierron alku riippuu kokoelmasta: sama promo on sivulla
  enintään kerran ja käy jokaisessa paikassa. Sama pelimuoto ei ole sivulla
  pelikorttina ja promona: Tupla on promona vain, kun Pelaa-osiossa ei ole Tuplaa, ja silloin kokoelman omalla aiheella (`tuplaPromo`).
  Esikatselussa `?promot=aikamatka,kelikamera` pakottaa promot (ei tuotannossa). Kuvat ovat etusivun
  bannerien kopioita. Sääniekka ja Kelikamera ovat etusivun bannerit muodossa `muoto="mainos"` (`promot/promot.css`) samalla datalla
  ja välimuistilla (`saaniekkaNosto`, `kelikameraNosto`); ilman dataa vakiokuva. Kokoelmasivu ei tee omia hakuja ulkoisiin palveluihin.
- **Ajankohtaista nyt** · enintään 4 riviä, päivitys kerran vuorokaudessa. Synttärit 7 päivän ikkunassa, vain elossa olevat, ja rivi vie
  henkilön visaan (`?aloita=1`); ilman julkaistua visaa riviä ei ole. Muut rivit asetuksesta: `juhlapaivat` (liputuspäivä + visa, sama ikkuna), `aikamatka` (päivän
  vuosi: kiertää annetun välin pelattavat vuodet päivä kerrallaan), `laskennat` ja `kaudet`. Tyhjä osio jää pois.
- **Laura ja Mikko suosittelevat** · Päivän visa, kokoelman käsin valitut (`suositukset`) ja täyttö muista aiheista, yhteensä 4. Oman kokoelman ja
  sivulla jo olevat visat eivät tule mukaan. Kuva on kaikissa kokoelmissa sama iloinen
  `molemmat-innostuneet-800.webp` (Heikki 24.12.2026), ei asetuksessa.
- **Pelattu-merkit** (`Pelattu.tsx`) · "✓ 8/10" ja "2/12 pelattu" selaimen muistista (`lib/visaTulokset.ts`), vasta kun jotain on pelattu.
- **Mittaus** · `quiz_plays.entry` = `kokoelma:<slug>:sisaanheitto|seuraava|pelikortti|ajankohtaista|osio|suositus|vuosikymmen|tunnusosa` ja
  promoilla `kokoelma:<slug>:promo:<tunnus>`.
- **Mitat** · sisältö 1184 px. Archivo on staattinen, joten koukku on painolla 700: 27 px mobiilissa, enintään 54 px.
