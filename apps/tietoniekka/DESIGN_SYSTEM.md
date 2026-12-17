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

## Tietovisan tulosnäkymä 1.2 ja suositukset (Heikki 15.–16.12.2026)

Komponentit: `components/tn20/tulos/TulosNakyma12.tsx` (tulos, vastaukset, toiminnot) ja
`components/tn20/suositukset/Suositukset.tsx` (+ `suositukset.css`). Suosittelu: `lib/seuraavaksi/pilotit.ts`,
toimituksellinen ohjaus `lib/seuraavaksi/toimitus.ts`, mittaus `lib/seuraavaksi/siirto.ts`. Mittarit ja jatkokehitys:
`docs/SUOSITUKSET_1_2.md`. Tarkistus: `scripts/suositukset-tarkistus.ts`.

- **Käyttö:** kaikki tavalliset tietovisat (`/visa/…`). Vanha tulosnäkymä vain henkilöhaasteen pilotissa ja lasten visoissa.
  Muut pelimuodot pitävät oman tulosnäkymänsä (`PeliTulos` ym.); niiden sovitus on erillinen toimeksianto.
- **Järjestys:** tulos (x/y) → "Tarkista vastaukset" (kiinni) → toiminnot (Pelaa uudelleen, Jaa visa, oma linkki:
  henkilö, laji, kaupunki tai kokoelma) → pääsuositus → Pelaa seuraavaksi (Lisää aiheesta, Toimituksen valinta, Suosittu nyt).
  Sama periaate kuin Pelikehyksen K4: omat linkit ennen muita, mutta pääsuositus on ensisijainen jatkotoiminto.
- **Pääsuositus:** kultainen versaaliotsake "Seuraava visa" (`.sks-otsake`, 12 px) → visan nimi ja kysymysmäärä → visan
  ensimmäinen kysymys vastausvaihtoehtoineen. Vastaus aloittaa visan suoraan (`?aloita=1&k=…`). Jos sopivaa visaa ei ole,
  otsake "Seuraava peli" ja Pelaa-nappi (lime). Vaihtoehdot kahteen sarakkeeseen vain ≥ 380 px ja kun jokainen sana ≤ 15 merkkiä.
- **Alemmat kortit:** jaettu `SeuraavaksiRivi`-kortti, merkki (Lisää aiheesta / Toimituksen valinta / Suosittu nyt) ja
  kehote "Pelaa →" kaikissa. Toimituksen valinnalla oma käsin kirjoitettu teksti. Korttia ei näytetä, jos sisältöä ei ole.
- **Ei kampanjanostoja** (visapaketit, juhlanostot) tuloksen alla: ne kilpailevat suositusten kanssa.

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

Kokoelmasivut siirtyvät yhteiselle rungolle (`components/tn20/runko/KokoelmaRunko.tsx`, tyylit
`app/(tn20)/runko.css`). Kokoelma on asetus `lib/kokoelmat/<slug>.ts` (tyyppi `lib/kokoelmat/tyypit.ts`),
visat tulevat osioihin `quizzes.section_tags`-tagista. Ei sivukohtaista komponenttia.

- **V1 hero** · eyebrow → h1 (koko pisimmästä sanasta, riviväli 1.04, jotta ääkkösten pisteet eivät osu ylempään riviin) → ingressi (≤ 2 riviä) → tilastorivi → yksi
  `.tn-cta-lime` "Pelaa: <visan lyhyt nimi>" (ajatusviivaa edeltävä osa, enintään 2 riviä 390 px:ssä) ja sen selite napin oikealla puolella pystykeskitettynä.
  **Matala** (Heikki 21.10.2026): desktop ~340 px (h1 enintään 64 px), mobiilin kuva 150 px — ensimmäinen korttirivi kuvineen näkyy 1440 × 900:ssa
  ilman vieritystä. Herokuva `<picture>`: mobiili (< 900 px) `<nimi>-800.webp`, desktop 1600 px, esilataus mediaehdolla.
- **V2 oma edistyminen** · vain `METAPELI_ENABLED`-lipun takana (esikatselussa `?metapeli=1`), samoin
  mestaruusmerkit, tasot ja korttien ✓-tulosmerkki. **Oma eteneminen näkyy aina** (Heikki 20.10.2026):
  osiochipit "Pääkaupunkiseutu 2/3", osion otsikko "12 visaa · 4 pelattu" ja aikajanan "x/n pelattu"
  anonyymista pelihistoriasta (`tn_played_quizzes`). Ensikävijällä pelkkä visamäärä.
- **V3 osiochipit** · vain kun osioita ≥ 3; jokaisen osion lopussa "↑ <osioiden nimi>".
- **V4 tunnusosa** · valinnainen, **enintään yksi**. Kolme sallittua tyyppiä:
  1. navigaatio, joka korvaa V3:n (Historian aikajana),
  2. yhdellä silmäyksellä luettava tieto, jota sivulla ei muuten ole (Euroviisujen sijoitusnauha, synttärit),
  3. **kokoelman ydinpelin kuvabanneri** (Heikki 20.10.2026), kun banneri kertoo pelimuodosta paremmin kuin
     tavallinen pelikortti (Vaalit: Laita järjestykseen -kasvoketju, Luonto: äänivisa). Peli pysyy myös
     pelihyllyssä (V6). Paikka: `components/tn20/runko/PeliBanneri.tsx`. Jos kokoelmalla on lisäksi laskuri,
     se siirtyy heroon (`heroLisa`, Vaalit).
- **V5 kortit** · A (kuva 16:10 + teksti) ja C (listarivi). **Ei leveää B-korttia** (Heikki 21.10.2026: leveä ~2:1-kortti rajasi pysty-, neliö- ja 4:3-kuvat kaistaksi, eikä "kuva oikealla" -muunnelma ollut tyylikäs) — osion ensimmäinen tai nostettu visa on vain ensimmäisenä samassa A-koossa. S1: jokainen kuvallinen visa on A-kortti (myös 9. visasta alkaen ja vaikka kuvallisia olisi vain kaksi), C-rivi vain kuvattomalle. S2: täydet rivit — mobiili 6 (2 × 3), tabletti 6 (3 × 2), desktop 8 (4 × 2), sitten "Näytä kaikki N visaa", joka avaa loput kokonaisina kortteina paikallaan. Grafiikka (`kuvaSovitus: "contain"`) kokonaisena vaalealla levyllä.
- **V6 pelit** · `lib/pelimuodot.ts` (pelimuotorekisteri, `serves`).
- **Pelimuotokortit** (Juhlat 14.12.2026, `components/tn20/pelimuotokortti/`) · pelimuodon tunnistaa väristä ja kuviosta,
  ei valokuvasta: koralli #FF7A59 = Kaksi totta, sininen #45C8F0 = Kumpi?, violetti #A78BFA = Järjestä. Värit on varattu
  pelimuodoille; visakortit ja -rivit ovat neutraaleja. Otsikkona pelin kysymys, pelimuodon nimi yläpuolella.
- **Haaste pelimuotokortissa** (Juhlat 14.12.2026, `haaste`-prop, sisältö `lib/jouluhaasteet.ts`) · kortissa on päivän oikea
  väitekolmikko, pari tai rivi, ja napautus avaa pelin samasta kohdasta vastaus annettuna. Väripinta on silloin pieni tunniste.
  Vastaukset ≥ 48 px, reuna pelimuodon värillä. Tiiviissä paikoissa (tulosnäkymä, visapaketti) kortti ilman haastetta.
- **Juhlat** · oma sisältö (`components/tn20/juhlat/JuhlatSisalto.tsx`). Joulukausi 1.12.–6.1. (`joulukaudella`): h1 "Joulu",
  päivän joulupeli (`paivanJoulupeli`, TÄNÄÄN-merkki kohteen omassa kortissa), Joulun haaste (pisterivi, kulta) ja joulun osiot;
  sitten 2 seuraavaa juhlaa kortteina ja kaikki juhlat siruina. Muulloin herona lähin juhla, jolla on visa, joulu avattavana korttina.
- **Pelattu-tieto** · visat `tn_played_quizzes` (myös lasten visat 14.12.2026 alkaen), pelit ja visapaketit `tn_pelatut_pelit`
  (`lib/pelatutPelit.ts`). Merkki on kultainen ✓, ei lime.
- **Lasten saareke** tummalla sivulla · `.lps-saareke` + kortit `components/tn20/lapset/LastenKortit.tsx` (samat kuin /lapset):
  #FFFAF0, 2 px #E2D6BF, pyöristys 20 px, teksti #0F1520.
- **V7 lisää kokoelmia** · `related` tai automaattisesti (sama pääteema, sitten suosituimmat; `lib/kokoelmat/rekisteri.ts`).
- **Teemaväri** · `accent` = mestaruuden väri rekisteristä. Isot tekstit (h1-korostus, eyebrow) käyttävät sitä
  sellaisenaan; korttikehote `.tn-card-cta` saa vaalennetun version (`color-mix(… 85 %, #fff)`, runko.css),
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
`tulos-tarkistus.cjs` ei vielä tue henkilöhaasteen pilottivisoja (avoin tehtävä, `docs/TEHTAVALISTA.md`).

### Aloitus

- **K2-aloitus** (`.pk-aloitus`, lime Aloita) peleissä, joissa valitaan ennen pelaamista: Tupla tai kuitti -aihe,
  Järjestä-pakat (ent. Ikäjärjestys), Megavisat.
- **Reittipeleillä oma valintanäkymä** (Karttapelit 2.4, 17.12.2026; ent. intro 1.11.2026): Kuntaliitos, Rajanaapurit ja
  Osavaltionaapurit alkavat yhteisestä haasteesta (viikon reitin juliste + lime `.kv-cta`) ja sen alla "Valitse oma alue"
  -pillereistä (`.kv-alueet`) + "Arvo reitti". Junankuljettaja alkaa tasovalinnasta. Ei K2-aloitusta. Ks. Karttapelit 2.4.
- **Vaalipiiriketju alkaa suoraan laudalta** (Heikki 21.10.2026): ketju ja kortit ensimmäisessä ruudussa.
- **Kelikamera 1.5 alkaa suoraan kuvasta** (Heikki 16.12.2026): ei aloitusnäkymää eikä Ohita-nappia; kuva, viisi
  hinnoiteltua vihjenappia (aihe + hinta) ja arvauskenttä ensimmäisessä ruudussa. Desktop ≥ 900 px kaksi saraketta
  (kuva | vihjeet + syöte), 1366 × 768:ssa kuva, vihjeet ja Arvaa näkyvät yhtä aikaa. Sydämet + pisteet `Pelipalkki`n
  tilana. Luovutus on hillitty tekstilinkki vahvistuksella.
- **Pelimuodon hubi ei ole pelin aloitus** (`/peli/tupla-tai-kuitti`, `/megavisat`, `/peli/karttapelit`, `/peli/jarjesta`,
  `/kumpi`): hubit tehdään HUB-RUNGON mukaan (`CLAUDE.md` → HUB-RUNKO). Poikkeus: Karttapelit 2.4 (alla).

### Paluu (K1, `Pelipalkki` `koti`) — Heikki 16.12.2026

1. **Pelimuodon oma hubi on ensisijainen paluukohde, kun sellainen on.** Tupla tai kuitti → `/peli/tupla-tai-kuitti`,
   Megavisat → `/megavisat`, Karttapelit (Kuntaliitos, Rajanaapurit, Junankuljettaja, Mikä maa?, Kelikamera) → `/peli/karttapelit`,
   Järjestä → `/peli/jarjesta`, Kumpi? → `/kumpi`, Aikamatka → Aikamatkan hubi.
2. **Peli, joka elää vain kokoelmassa, palaa kokoelmaan:** kokoelman omat Kumpi?- ja Kaksi totta -teemat (Luonto,
   Euroviisut, Joulu), Mikä maa? Euroviisut. Peli ilman omaa hubia palaa kotikokoelmaansa (Vaalipiiriketju → Vaalit).
3. **Henkilösivulta aloitettu peli palaa henkilösivulle** (henkilöhaaste, henkilön oma järjestyspakka).
4. **Tavallinen tietovisa palaa kokoelmaansa**: kokoelma on visan hubi (kuvavisat → `/kokoelma/kuvavisat`).
5. Uusi pelimuoto, jolla on hubi: `koti` = hubi, ja peli lisätään `pelikehys-tarkistus.cjs`:n PELIT-listaan.

### Tulosnäkymän järjestys (K4) — sama kuin `CLAUDE.md` → PELINÄKYMÄSÄÄNNÖT 5

**Tulos → pelaajan vastaukset tai yritykset ja jako → pelin omat linkit → (pelin oma jälkisisältö) → Pelaa seuraavaksi.**

- **Pelin omat linkit tulevat aina ennen muita pelimuotoja** (Heikki 16.12.2026), myös Megavisassa ja reittipeleissä.
  `PeliTulos` tekee tämän aina; omassa tulosnäkymässä (`ReittipeliClient`, `VihjepeliClient`, `VpkClient`, `KumpiKierros`,
  `RiviJatko`) sama järjestys, myös desktopin ruudukkoriveissä (`kuntaliitos.css`, `junankuljettaja.css`).
- **Järjestys ei ole hierarkia.** Omat linkit ovat toissijaisia: alleviivatut tekstilinkit (`.pk-tulos-linkit`, ≥ 44 px),
  ei lime-nappeja. Ensisijainen jatkotoiminto pysyy näkyvimpänä: pelimuodoissa jako (Jakoalue, WhatsApp), tietovisan
  tulosnäkymä 1.2:ssa seuraavan visan interaktiivinen ensimmäinen kysymys (pääsuositus; Heikki 15.–16.12.2026).
- Megavisan vastausten läpikäynti ("Näytä vastauksesi", oletuksena kiinni) on heti tuloksen alla (Heikki 20.10.2026).
- **Kelikamera 1.6 -poikkeus** (Heikki 17.12.2026): "Löysit kameran!" / "Oikea vastaus" → paikka ("Keilaniemi, Espoo")
  → pisteet → "Arvauksia 1/3 · Vihjeitä 4/5" → "Seuraava kelikamera {päivä}" → hillityt ääriviivapainikkeet Jaa peli ·
  Näytä kaikki vihjeet → kartta ja paikan tieto (maakunta, tie, kuvaus, väärät arvaukset, Näytä tarkempi sijainti ↗
  OpenStreetMapiin) → alkuperäinen kuva → lime "Pelaa {kunta}-visa →" vain, kun kaupungilla on julkaistu kaupunkivisa →
  Kaikki karttapelit → arkisto → Pelaa seuraavaksi. Paikka ja tulos kerran (ei "Kamera: …" -riviä, ei tulosvalintaa
  jakoalueen ulkopuolella). Leveällä (≥ 900 px) tulos ja jatko vasemmalla, kartta ja kuva oikealla.

### Jakoikkuna (`JakoIkkuna`) — Suositukset 1.2, Kelikamera 1.6

- Yksi hillitty Jaa-painike avaa ikkunan: viestin esikatselu, "Lisää oma tulokseni" (aina aluksi pois), WhatsApp,
  laitteen jakovalikko (vain tuettu), Kopioi viesti ja linkki. Ei erillistä suurta jakolaatikkoa näkymässä.
- Tietovisa: viesti = visan nimi (+ tuloslause). Pelimuoto voi antaa oman saateviestin (`viesti.perus`, tuloksen kanssa
  tuloslause sellaisenaan), ikkunan otsikon (`otsikko`, esim. "Jaa peli") ja ison linkkikortin (`linkkikortti`: jakokuva
  koko leveydeltä + og:title + og:description, kuten WhatsApp sen näyttää).
- Kelikamera: jakolinkki on kierroksen oma `/peli/kelikamera?pvm=…` ja jakokuva `/og/kelikamera/{päivä}` (päivän kuva
  peittoineen, teippi KELIKAMERA + päivä, pieni tunnus, kuvalähde; ei paikkaa eikä tulosta). Jaettu kierros aukeaa
  myöhemminkin; tulevan päivän osoite näyttää uusimman julkaistun. 1.5:n päivättömät jakolinkit (`?j=` ilman `?pvm=`)
  avaavat avauskierroksen 17.12.2026 (`KK_15_KIERROS`), koska 1.5 ehti jakaa vain sen.

## Karttapelit 2.4 (17.12.2026, CD-paketti Karttapelit-2.4)

Heikki hyväksyi ilmeen, pelikonseptin ja tumman sinisen pohjan (kokeilu). Tiedostot: hubi `app/(tn20)/peli/karttapelit/page.tsx`
+ `components/tn20/karttapelit/KarttapelitHub.tsx`, tyylit `karttapelit24.css` (sama tiedosto tuodaan reitti- ja Mikä maa?
-peleihin), karttapassi `lib/karttapassi.ts`, pelilista ja päivän nosto `lib/karttapelit.ts` (`KARTTAPELIT_24`,
`KARTTAPELIT_NOSTOT`, `paivanNosto`).

**Teema.** `.kp24` pelien juureen (`PeliKehys`/`.kl`/`.mm`/`.mm-in-sivu`) vaihtaa pohjan sinikartaksi: tausta #081c2e,
palkki #071828, pinta #102c42, viiva #315067, heikko teksti #bad0da, kulta #ffbd48, lime #c0fa46. Ohitukset spesifisyydellä
(`.tn20 .kp24[data-iho]`, `.tn20 .kl.kp24`, `.tn20 .mm.kp24`), ei muutoksia pelien omiin tiedostoihin. Kelikameran
pelinäkymä ei saa teemaa tässä haarassa (Kelikamera 1.6 omassa haarassaan).

**Hubi (poikkeus HUB-RUNGOSTA, CD:n korttiruudukko).** Otsikko + päivämäärä + Karttapassi-nappi → päivän peli
(ensimmäinen pelaamaton: nosto, sitten `KARTTAPELIT_24`-järjestys; tunnus "Päivän peli" / "Seuraavaksi" / "Kaikki
pelattu") → suodattimet Kaikki / Tunnista paikka / Löydä reitti (`aria-pressed`) → kortit (mobiili 1 sarake kuva 33 %,
≥ 651 px 2, ≥ 851 px 3; pelatut viimeisinä "Pelattu" + tulos) → `NainPelaat` (3 korttia) → `HubOhjeet` (Lähteet ja rajaukset).
HubHero/HubRivit eivät ole käytössä tällä sivulla. Kuvat: reittipeleille `/og/reitti/<peli>/juliste|juliste_kortti|juliste_ruutu`
(teemoitettu SVG, viikon reitti), Junankuljettajalle `/20/karttapelit/juna-{640,1200}.webp`, Kelikameralle päivän kuva
storage-pienennöksenä, Mikä maa? -kortissa tutka-SVG "?" (päivän siluettia ei näytetä, koska se on tuotannossa vihje 4).

**Karttapassi.** Paikallinen (`localStorage` `tn-karttapassi`, ei kantaa): päivä (Suomen aika) → peli → paras tulos +
viimeisin. Merkintä tulee pelin päättyessä (ratkaistu, yritykset loppu tai paljastus), myös vapaasta pelistä; ei klikkauksesta.
Haasteen ensitulos (`yhteiset`) talteen viikon/päivän reitille ja päivän maalle. Hubi kuuntelee `tn-karttapassi`-, `pageshow`-
ja `visibilitychange`-tapahtumia. Kelikamera kirjataan hubissa lukemalla `tn-kk15-<päivä>`-tila (`lueTila`, `kkPisteet`).
**Rajapintatarve Kelikameralle:** kutsu `merkitseKarttapassiin("kelikamera", tulos, iso)` kierroksen päättyessä, jotta
merkintä tulee pelipäivälle eikä hubin avauspäivälle.

**Valintanäkymä (reittipelit ja Mikä maa?).** Yhteinen haaste ylimpänä (juliste + merkki + h1 + lime CTA), sen alla
"Valitse oma alue": Kuntaliitos 18 maakuntaa, Rajanaapurit maanosat, Osavaltionaapurit Länsi/Keskilänsi/Koillinen/Etelä
(`USA_ALUEET`, `?alue=`), Mikä maa? Eurooppa/Aasia/Afrikka/Etelä-Amerikka/Pohjois-Amerikka (sis. Karibian)/Oseania
(`MM_MAANOSAT`, `?maanosa=`). Viimeisenä kultareunainen "Arvo reitti" / "Arvo maa". Aluereitti alkaa alueelta ja suosii sitä
(tuotannon moottori), mutta voi ylittää rajan. `reitti=uusi`-uudelleenohjaus säilyttää alueen. Tulosnäkymän omat linkit:
"Uusi reitti · {alue}" / "Uusi maa · {maanosa}" (ei samaa maata heti uudelleen, `?ei=`), "Vaihda aluetta", "Takaisin
karttapeleihin" — toissijaisia tekstilinkkejä, jako pysyy ensisijaisena.

**Nimi.** USA-variantti on kaikkialla "Osavaltionaapurit" (osoite `/peli/rajanaapurit/osavaltiot` ennallaan).

**KORTTISÄÄNTÖ-kalibroinnit.** `.kp-nosto-h` ja `.kv-h1`: min(CD-koko, säiliö / (pisin sana × 0,6)), pisin sana CSS-muuttujana
(`--kp-lw`, `--kv-lw`). Korttinimet 24 px + tavuviiva (`tavut`, "Osavaltio|naapurit"), `word-break: normal`. Mitattu 0
ylivuotoa: Chromium 320–2450 ja laitekoot 375/430/768/852/1366/1440, WebKit 320/375/390/430 (17.12.2026).

