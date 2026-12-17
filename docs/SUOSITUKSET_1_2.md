# Suositukset 1.2: mittarit ja jatkokehitys (Heikki 15.–16.12.2026)

Tietovisan uusi tulosnäkymä: pääsuositus alkaa seuraavan visan ensimmäisestä kysymyksestä, alla Lisää aiheesta,
Toimituksen valinta ja Suosittu nyt. Käyttöliittymä: `apps/tietoniekka/DESIGN_SYSTEM.md` → Tietovisan tulosnäkymä 1.2.

## Suosittelu

- **Pilotit** (optimoinnin kehityskokoelmat): Juhlat ja pyhät, Luonto, Suomen kaupungit. Omat säännöt `lib/seuraavaksi/pilotit.ts`.
- **Muut kokoelmat** (`yleinen()`): 1 sama aihe ja sama pelimuoto → 2 lähin aihe samasta kokoelmasta → 3 sama aihe toisessa
  pelimuodossa → 4 muu relevantti pelaamaton sisältö (Toimituksen valinta, Suosittu nyt; voivat tulla muista kokoelmista)
  → 5 kokoelman muut vaihtoehdot ("Valitse toinen aihe"). Aihepisteet: yhteinen osiotagi 3, genre 3, alakokoelma 2,
  paikkakunta 2, kategoria 1; sama aihe = vähintään 3 pistettä. Urheilun ja henkilöiden erityissäännöt (saman seuran,
  lajin tai alan sisältö ensin, `lib/seuraavaksi/hae.ts`) ovat prioriteettien 1 ja 3 alku.
- Pelattuja ei suositella, sama kohde vain yhdessä paikassa, kortteja voi olla alle kolme.

## Toimituksen valinta

`lib/seuraavaksi/toimitus.ts` → `VIIKON_VALINTA`. Jokaisella valinnalla `laji`:
- **ajaton**: voi jatkaa voimassaolon päätyttyä. Jos jonoa ei ole päivitetty, viimeksi alkaneen jonon ajattomat valinnat
  pysyvät, ettei Toimituksen valinta katoa (nyt TV-mainosten klassikot).
- **kausi**: poistuu loppupäivän jälkeen (nyt Joulun yllättävimmät tarinat ja Revontulet).

Jonoa tarkastellaan viikoittain.

## Mittaus

Taulu `seuraavaksi_tapahtumat` (selain kirjaa, ei henkilötietoja). Raporttinäkymät (vain palvelinavaimella):

| Näkymä | Mitä |
|---|---|
| `seuraavaksi_paamittari` | **Päämittari** kokoelmittain ja päivittäin. |
| `seuraavaksi_suppilo` | Näki → klikkasi → aloitti → toinen vastaus → pelasi loppuun, kokoelmittain ja paikoittain (7 pää, 8 Lisää aiheesta, 9 Toimituksen valinta, 10 Suosittu nyt) sekä mitattavuuden mukaan. |
| `seuraavaksi_kattavuus` | Montako suositusta näkyi ja klikattiin kohteen tyypin mukaan (visa, kumpi, jarjesta, henkilo, kuvavisa …) ja onko jatko mitattavissa. |
| `seuraavaksi_vierailut` | Visoja vierailua kohden. |

### Päämittari

Suositellun visan toiseen vastaukseen edenneiden osuus tulosnäkymistä, joissa näkyi vähintään yksi mitattava
monikysymyksinen suositus. Enintään yksi onnistuminen per tulosnäkymä. Uusinnat (jo pelatun visan uudelleenpeluu) erikseen.
- `paamittari_pct`: nimittäjästä pois näkymät, joista pelaaja siirtyi mittaamattomaan kohteeseen (lopputulos tuntematon).
- `paamittari_raaka_pct`: kaikki kelvolliset näkymät nimittäjässä (alaraja).

### Mittauksen kattavuus

Aloituksen, toisen vastauksen ja loppuun pelaamisen kirjaa vain tietovisapelaaja (`/visa/…`). Muihin pelimuotoihin
(Kumpi?, Järjestä, kuvavisa-pelit, karttapelit, Kaksi totta …) ja henkilösivuille vievien suositusten näytöt ja klikkaukset
mitataan, mutta jatkoa ei. Ne ovat omana ryhmänään (`mitattava = false`): suppilossa niiden jatkovaiheet ovat tyhjiä (null,
ei nolla), ja päämittari laskee vain mitattavat. Kattavuuden näkee näkymästä `seuraavaksi_kattavuus`.

### Nopeat vastaajat

Kortti lasketaan nähdyksi, kun se on ollut näkyvissä sekunnin. Jos pelaaja vastaa tai klikkaa ennen sitä, selain kirjaa
näytön ennen klikkausta, joten nopea vastaaja on mukana nimittäjässä.

### Testiliikenne

`testi = true`, kun sivu ei ole tietoniekka.fi (esikatselut, localhost), selain on automaatio (`navigator.webdriver`),
osoitteessa on `?testi=1` (jää selaimeen, localStorage `tn_testi`) tai istunto alkaa "testi". Kaikki näkymät rajaavat ne pois.

### Vierailumittari: tarkka määritelmä

- **Vierailu** = yhden selaimen suositustapahtumien jakso. localStorage `tn_vierailu` antaa satunnaisen tunnisteen, joka
  vaihtuu, kun edellisestä kirjatusta suositustapahtumasta (tulos, näyttö, klikkaus, aloitus, toinen vastaus, valmis) on yli
  30 minuuttia. Ei henkilö eikä kirjautuminen: eri selain, laite tai yksityisikkuna on eri vierailu.
- **Visoja vierailulla** = vierailun aikana loppuun pelatut visat, joista syntyi uusi tulosnäkymä 1.2. Vanha tulosnäkymä
  (henkilöhaaste, lasten visat) ja muut pelimuodot eivät kirjaa, joten ne eivät näy luvussa.
- Mukana vain vierailut, joissa on vähintään yksi tulosnäkymä 1.2. `visoja_keskimaarin` = keskiarvo vierailua kohden,
  `vahintaan_kaksi` = vierailut, joissa on vähintään kaksi visaa. Vierailu kirjataan ensimmäisen tulosnäkymän päivälle
  ja kokoelmalle.

## Jatkokehitys (kirjattu, ei toteutettu)

Heikki 16.12.2026: ei toteuteta vielä. Kerätään ensin käyttökokemuksia ja mittausdataa.

1. **Aiheiden läheisyyden tarkempi arviointi.** Nyt läheisyys = yhteiset osiotagit, genre, alakokoelma, paikkakunta ja
   kategoria. Kun yhteisiä aihepisteitä ei ole lainkaan, suositus valitaan kokoelman sisältä suosion mukaan, jolloin
   tulos voi olla aiheeltaan kaukainen (esimerkki: Joker (2019) → Barbie). Tarvitaan esim. aikakausi, lajityyppi tai
   aihesanasto, tai tieto siitä, mitä Joker-visan pelaajat pelaavat seuraavaksi.
2. **Avauskysymyksen optimointi.** Moottori valitsee visan sisältä kysymyksen, joka todennäköisimmin saa jatkamaan.
3. **Kumpi?-kierrosten pysyvä tallennus kysymystunnisteilla** (nyt vanhat haastelinkit avautuvat vanhalla arvonnalla, `v`-parametri).
4. **Muiden pelimuotojen loppunäkymät** yhteiseen malliin (erillinen toimeksianto) ja niiden aloituksen ja toisen
   vastauksen mittaus, jolloin `mitattava`-ryhmä laajenee.
