# Pelaamisen jatkuvuus: yhteinen loppunäkymä ja kokeiltava suosittelu (suunnitelma 19.12.2026)

Heikin linjaus 19.12.2026: pelaamisen jatkuvuus on yksi Tietoniekan tärkeimmistä suunnitteluperiaatteista. Tämä on
toteutussuunnitelma. Heikki hyväksyi sen tarkennuksineen 20.12.2026 (ks. alla), toteutus alkaa vaiheesta 1. Periaatteen tiivistelmä on CLAUDE.md:ssä
(PELINÄKYMÄSÄÄNNÖT 5) ja ensimmäinen toteutus Tähdet ja legendat -kokoelmassa (`components/tn20/tahdet/Jatko.tsx`).

## Päätökset 20.12.2026 (Heikki)

**Kehitysprioriteetit:** (1) yhteinen loppunäkymä ja pelattava jatkosuositus, (2) Kokoelmat 2.0 eli olemassa olevan
sisältömassan hyödyntäminen Tähdet ja legendat -mallin mukaan, (3) suosittelun ja pelaamisen rytmin optimointi kokeiluilla.

- Yhteinen loppunäkymä tehdään suunnitelmallisesti kaikkiin soveltuviin pelimuotoihin. Vaihe 5 ei odota pelimuotojen
  muita uudistuksia.
- Toteutus alkaa heti. Vertailudatan keruu jatkuu rinnalla (lähtötaso: `docs/JATKUVUUS_LAHTOTILANNE_2026_12_20.md`).
- Nopeuspelien suosituskorteissa käytetään erillisiä promokuvia, jotta tulevan kierroksen vastaukset eivät paljastu.
- Ehdokkaalle varataan pelimuodon ja kierroksen pituuden lisäksi tempo ja arvioitu kesto (käyttöön myöhemmin).
- Vaikutukset arvioidaan järjestyksessä: ensin yhteinen loppunäkymä, sitten pelimuodon vaihtaminen, lopuksi kierroksen pituus.
- Avoimet päätökset ratkaistu: (1) lyhyt kierros on oma suorituksensa, koko visaa ei merkitä suoritetuksi ja jäljellä
  olevat kysymykset voidaan tarjota myöhemmin; (2) saman pelin uusi kierros uusilla tehtävillä on sallittu viimeisenä
  vaihtoehtona; (3) kokeilujärjestys hyväksytty, jokainen kokeilu käynnistetään erillisellä päätöksellä.
- Kokoelmat 2.0: kartoitus ja uudistusjärjestysehdotus `docs/KOKOELMAT_2_0_KARTOITUS_2026_12_20.md`. Seuraavan
  kokoelman konsepti suunnitellaan erikseen kartoituksen jälkeen.

## Tavoite

Loppunäkymässä pelaaja näkee tuloksensa selvästi, mutta huomio siirtyy nopeasti seuraavaan kiinnostavaan tehtävään.
Pääsuosituksessa on mahdollisuuksien mukaan seuraavan pelin ensimmäinen pelattava tehtävä kuvineen ja vastausvaihtoehtoineen.
Ensimmäinen vastaus käynnistää uuden pelin ja kirjautuu sen ensimmäiseksi vastaukseksi. Ratkaisu on yhteinen kaikille
pelimuodoille, ja suosittelua voidaan myöhemmin kokeilla (vaihtuva pelimuoto saman aiheen sisällä, eripituiset kierrokset)
muuttamatta pysyvää järjestystä ilman kokeilua.

## Lähtötilanne (mitä on jo olemassa)

| Osa | Missä | Tila |
|---|---|---|
| Pääsuositus, jossa seuraavan visan 1. kysymys ja vastaus aloittaa visan | `components/tn20/suositukset/Suositukset.tsx`, `/visa/<slug>?aloita=1&k=…&sk=…` | Tietovisoissa käytössä |
| Kertakäyttöinen siirtymä (vastaus kirjautuu uuden pelin ensimmäiseksi, ei tuplakirjausta) | `lib/seuraavaksi/siirto.ts` | Vain tietovisoille |
| Ehdokkaat ja säännöt (pilotit + yleinen prioriteettijärjestys 1–5) | `lib/seuraavaksi/pilotit.ts`, `hae.ts`, `valinta.ts` | Käytössä |
| Ohitusten siirto (kokeilukytkin `sk_ohitus`) | `lib/seuraavaksi/ohitus.ts` | Malli kokeilukytkimelle |
| Mittaus: näyttö, klikkaus, aloitus, toinen vastaus, loppuun | `seuraavaksi_tapahtumat`, näkymät `seuraavaksi_paamittari`, `_suppilo`, `_kattavuus` | Alkoi 15.–16.12.2026 |
| Jatkonosto pelimuotojen välillä (kuvat + 1. kysymys/vihje + yksi napautus) | `components/tn20/tahdet/Jatko.tsx` | Tähdet ja legendat -esiversio |

Puuttuu: muiden pelimuotojen "ensimmäinen tehtävä" korttiin, vastauksen siirto muihin pelimuotoihin, kierroksen pituus
ehdokkaan ominaisuutena ja kokeilukerros (ryhmäarvonta + kirjaus).

## 1. Yhteinen loppunäkymä

Järjestys kaikissa pelimuodoissa:

1. **Tulos tiiviisti** — iso luku (esim. 8/10, 1 240 p, "3. yrityksellä") ja enintään yksi rivi. Ei erillistä heroa.
2. **Pääsuositus** — seuraavan pelin ensimmäinen tehtävä pelattavana. Vastaus = uuden pelin ensimmäinen vastaus.
   Jos pelattavaa tehtävää ei voi näyttää, kortti kuvineen ja yksi lime-nappi (nykyinen Jatko-malli).
3. **Jaa tulos** — näkyvä mutta hillitty painike, jaettu `JakoIkkuna`.
4. **Kertaus ja uusinta** — "Tarkista vastaukset" (kiinni) ja "Pelaa uudelleen" toissijaisina riveinä.
5. **Muut suositukset ja navigaatio** — Lisää aiheesta, Toimituksen valinta, Suosittu nyt, pelin omat linkit, hubi.

Ero nykyiseen: tietovisan 1.2:ssa ja CLAUDE.md:n PELINÄKYMÄSÄÄNNÖISSÄ 5 toiminnot (uusinta, jako, omat linkit) ovat
ennen pääsuositusta. Kun tämä toteutetaan, CLAUDE.md ja DESIGN_SYSTEM.md päivitetään samassa muutoksessa.

Komponentti: `components/tn20/loppu/Loppunakyma.tsx` (nimi alustava), jolle pelimuoto antaa tuloksen, kertausosan ja
uusintatoiminnon; pääsuositus ja muut suositukset tulevat yhteisestä suosittelusta. Ulkoasu Suositukset 1.2:n
pääkortista (otsake, kysymys, vaihtoehdot), Jatko-kortin kuvarivi lisänä.

## 2. Pelimuotojen yhteinen "ensimmäinen tehtävä"

Jokainen pelimuoto toteuttaa saman sopimuksen:

```ts
type EnsimmainenTehtava = {
  pelimuoto: string;          // "visa" | "kumpi" | "kaksi_totta" | "kuka_olen" | "kuka_kuvassa" | …
  kohde: string;              // pysyvä tunniste (visan slug, pakka, teema)
  tehtava: string;            // pysyvä tehtävätunniste, jolla peli aloittaa juuri tästä
  kuvat: string[];            // omat kopiot (henkiloKuva / korttikuva), ei hotlinkkejä
  kysymys: string;
  vastaukset?: { id: string; teksti: string }[];   // puuttuu → yksi aloitusnappi (ajastetut pelit)
  href: string;               // pelin osoite; vastaus kulkee siirtymänä (siirto.ts), ei osoitteessa
  pituus: number;             // kierroksen tehtävämäärä
  tempo?: "rauhallinen" | "ajastettu";   // varattu (Heikki 20.12.2026), ei vielä käytössä suosittelussa
  kestoArvioS?: number;       // arvioitu kesto sekunteina, varattu
  promokuva?: string;         // ajastetuissa peleissä pakollinen kuvien tilalla
};
```

- **Tietovisa**: olemassa (1. kysymys + vaihtoehdot).
- **Kumpi?**: 1. pari kuvineen, vastaus = valittu puoli.
- **Kaksi totta, yksi tarua**: henkilö/aihe + kolme väitettä.
- **Järjestä / Ikäjärjestys**: ei järkevää yhden vastauksen korttia → kuvarivi + aloitusnappi.
- **Kuka olen?**: 1. vihje + vastauskenttä (arvaus siirtyy peliin).
- **Ajastetut pelit** (Kuka kuvassa?, nopeuspelit): kello ei voi käydä kortissa reilusti → erillinen promokuva (ei
  kierroksen todellisia kuvia, Heikki 20.12.2026: vastaukset eivät saa paljastua etukäteen) ja yksi napautus suoraan
  lähtölaskentaan. Nykyinen Jatko näyttää kierroksen kuvat; korjataan vaiheessa 1.

Ehdot (tarkistus `scripts/`-kansioon): kortin tehtävä on täsmälleen pelin ensimmäinen tehtävä; se ei paljasta juuri
pelatun pelin vastauksia (sama henkilö, sama fakta) eikä päivän peliä (esim. Kuka olen? -päivän henkilö); jo pelattua
ei näytetä; teksti mahtuu (KORTTISÄÄNTÖ, 320–2450 px + WebKit).

Siirtymä: `siirto.ts` yleistetään pelimuodosta riippumattomaksi (`pelimuoto`, `kohde`, `tehtava`, `vastaus`). Uusi peli
kuluttaa siirtymän kerran; päivitys, paluu tai tuplanapautus ei kirjaa vastausta uudelleen (sama kuin nyt).

## 3. Suosittelu ja kokeilukerros erikseen

**Suosittelu** tuottaa ehdokkaat kuten nyt (`lib/seuraavaksi/`), mutta jokaisella ehdokkaalla on lisäksi
`aihe`, `pelimuoto` ja `pituus`. Aihe = nykyinen aihepisteytys (osiotagi, genre, alakokoelma, paikkakunta, henkilön ala/laji).

**Kokeilukerros** (`lib/seuraavaksi/kokeilut.ts`, alustava) järjestää valmiin ehdokaslistan uudelleen vain käynnissä
olevassa kokeilussa:

```ts
type Kokeilu = {
  id: string;                         // esim. "pelimuoto-vaihtuu-2027-01"
  kaynnissa: boolean;                 // pois päältä oletuksena; käynnistys erillisellä päätöksellä
  ryhmat: { id: string; osuus: number; jarjesta: (e: Ehdokas[], lahde: Lahde) => Ehdokas[] }[];
  // ryhmä "vakio" = nykyinen järjestys, aina mukana
};
```

- Ryhmä arvotaan selaimessa anonyymisti ja pysyvästi (localStorage, satunnainen tunniste; ei henkilötietoja).
- Kokeilun ja ryhmän tunniste kirjataan `seuraavaksi_tapahtumat`-riveille (uudet sarakkeet `kokeilu`, `ryhma`;
  migraatio erikseen), jolloin nykyiset suppilo- ja päämittarinäkymät toimivat ryhmittäin.
- Pakottaminen testiin osoitteella (`?sk_kokeilu=<id>:<ryhmä>`), kuten nykyinen `sk_ohitus`.
- **Pysyvä järjestys ei muutu ilman kokeilua.** Voittanut ryhmä viedään vakioksi vasta Heikin päätöksellä.

Ensimmäiset kokeilut:

1. **Vaihtuva pelimuoto saman aiheen sisällä** — vakio (nykyinen: sama pelimuoto ensin) vs. "toinen pelimuoto samasta
   aiheesta ensin" (esim. Leijonalegendat-visan jälkeen jääkiekon Kumpi?).
2. **Kierroksen pituus** — täysi (10) vs. lyhyt (5) suositellussa pelissä. Vaatii pelimuodoilta pituusvalinnan
   (`?pituus=5`; visassa esim. 5 ensimmäistä kysymystä) ja tuloksen, jossa pituus näkyy (5/5 ≠ 10/10). Lyhyt kierros on
   oma suorituksensa: koko visaa ei merkitä suoritetuksi, ja jäljellä olevat kysymykset voidaan tarjota myöhemmin
   (Heikki 20.12.2026).
3. **Tempo ja kesto** (myöhemmin) — ehdokkaan `tempo` ja `kestoArvioS` ovat valmiina tietomallissa.

Mittarit:
- **Päämittari** sama kuin Suosituksissa 1.2: suositellun pelin toiseen vastaukseen edenneiden osuus tulosnäkymistä.
- **Toissijainen**: suositeltu peli pelattu loppuun; pelejä vierailua kohden (`seuraavaksi_vierailut`).
- **Varmistus**: jakojen osuus tulosnäkymistä ei saa laskea selvästi, kun jako siirtyy toissijaiseksi.
- Kokeilu ajetaan, kunnes kummassakin ryhmässä on riittävästi tulosnäkymiä (karkea alaraja 1 000 / ryhmä), enintään 4 viikkoa.

## Vaiheet ja ajoitus

| Vaihe | Sisältö | Ajankohta |
|---|---|---|
| 0 | Tähdet ja legendat tuotantoon nykyisellä Jatko-nostolla (periaatteen 1. versio) | ✅ julkaistu 20.12.2026 |
| 1 | Yhteinen loppunäkymä + EnsimmainenTehtava-sopimus + yleistetty siirtymä. Ensin tietovisa (liikenne ja mittaus valmiina), sitten Tähtien pelit, Kumpi? ja Kaksi totta | Aloitetaan heti (Heikki 20.12.2026) |
| 2 | Kokeilukerros + mittauksen sarakkeet (rakennetaan vaiheessa 1, pois päältä) | Vaiheen 1 rinnalla |
| 3 | Yhteisen loppunäkymän vaikutuksen arvio lähtötasoon verrattuna | 3–4 viikkoa vaiheen 1 julkaisusta |
| 4 | Ensimmäinen kokeilu: vaihtuva pelimuoto (erillinen käynnistyspäätös) | Vaiheen 3 jälkeen |
| 5 | Muut soveltuvat pelimuodot (Mikä maa?, Järjestä, Karttapelit, Älypelit, Tupla tai kuitti, kuva- ja äänivisat, Aikamatka) yhteiseen loppunäkymään suunnitelmallisesti, ei uudistusten tahdissa | Vaiheen 1 jälkeen, pelimuoto kerrallaan |
| 6 | Kierroksen pituus -kokeilu (vaatii pituusvalinnan pelimuotoihin; erillinen käynnistyspäätös) | Vaiheen 4 tulosten jälkeen |

## Avoimet päätökset (Heikki)

Ratkaistu 20.12.2026, ks. Päätökset alussa. Uudet avoimet kysymykset kirjataan tähän.
