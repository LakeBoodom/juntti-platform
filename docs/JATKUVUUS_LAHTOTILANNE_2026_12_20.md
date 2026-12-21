# Pelaamisen jatkuvuus: lähtötilanne 20.12.2026

Vertailutaso yhteiselle loppunäkymälle (suunnitelma `docs/PELAAMISEN_JATKUVUUS_SUUNNITELMA_2026_12_19.md`, vaihe 3).
Lähteet: tuotantokannan pelikirjaukset ja Vercel Web Analytics. Kysely on toistettavissa, ks. lopun "Menetelmä".

## Tiivistelmä

- **Vain noin joka kahdeksas kävijä pelaa loppuun asti.** Viimeisten 30 päivän aikana (20.11.–20.12.) sivustolla oli
  2 306 kävijää. Vähintään yhden pelin loppuun pelanneita selaimia oli 277 (noin 12 %). Suurin osa liikenteestä tulee
  joulun visapaketteihin (`/visapaketti/joulu` 544 kävijää), joita ei pelata ruudulla.
- **Kaksi kolmesta pelaavasta vierailusta päättyy yhteen peliin.** 30 päivän 318 pelaavasta vierailusta 213 (67 %) jäi
  yhteen peliin. Keskiarvo on 2,3 peliä vierailua kohden ja mediaani 1.
- **Pelimuoto vaihtuu harvoin.** Vain 19 vierailussa 318:sta (6 %) pelattiin kahta eri pelimuotoa. Kun pelaaja
  jatkaa, hän jatkaa lähes aina samalla pelimuodolla. Tietovisan jälkeen jatkettiin 708 kertaa tietovisalla ja
  21 kertaa jollain muulla.
- **Palaavia pelaajia on vähän.** 30 päivän pelaajista 19 (7 %) pelasi vähintään kahtena eri päivänä. Ennen
  jaksoa nähtyjä selaimia palasi 6.
- **Kokoelmasivulta tulleet pelaavat eniten.** Kokoelmasivulta aloitettu vierailu: 3,1 peliä, 41 % vähintään kaksi.
  Suoraan visaan tullut (haku, jako): 1,3 peliä, 21 % vähintään kaksi.

## 1. Pelien määrä vierailulla

Vierailu = saman selaimen pelit, joiden väli on enintään 30 minuuttia. Mukana vain loppuun pelatut pelit.

| Jakso | Vierailuja | 1 peli | 2 peliä | 3–4 | 5–9 | ≥ 10 | Keskiarvo | Mediaani |
|---|---|---|---|---|---|---|---|---|
| 30 pv (20.11.–20.12.) | 318 | 213 (67 %) | 45 (14 %) | 27 (8 %) | 24 (8 %) | 9 (3 %) | 2,30 | 1 |
| Kaikki (15.5.–20.12.) | 781 | 539 (69 %) | 103 (13 %) | 67 (9 %) | 44 (6 %) | 28 (4 %) | 2,48 | 1 |
| Kaikki ilman raskaita selaimia* | 683 | 488 (71 %) | 85 (12 %) | 58 (8 %) | 37 (5 %) | 15 (2 %) | 1,92 | 1 |

\* Kahdeksalla selaimella on yli 50 peliä (enintään 120). Ne ovat todennäköisesti omaa testausta ja vääristävät
keskiarvoa ylöspäin. Vertailussa käytetään 30 päivän jaksoa ja jakaumaa, koska ne kestävät poikkeamat paremmin kuin
keskiarvo.

**Viikoittain** (vierailut, keskiarvo, vähintään kaksi peliä):

| Viikko alkaen | Vierailuja | Peliä / vierailu | ≥ 2 peliä |
|---|---|---|---|
| 2.11. | 40 | 3,00 | 43 % |
| 9.11. | 44 | 2,59 | 27 % |
| 16.11. | 39 | 3,18 | 38 % |
| 23.11. | 64 | 2,63 | 33 % |
| 30.11. | 47 | 1,64 | 21 % |
| 7.12. | 72 | 2,46 | 32 % |
| 14.12. | 112 | 2,15 | 37 % |

Viikkovaihtelu on suurta, koska vierailuja on vähän. Ennen kuin kahden viikon ero tulkitaan muutokseksi, sen pitää
olla selvästi viikkovaihtelua suurempi (karkeasti yli 10 prosenttiyksikköä ≥ 2 peliä -osuudessa).

## 2. Jatkopelaaminen pelimuodoittain

Osuus pelikerroista, joiden jälkeen samalla vierailulla pelattiin vielä jotain (kaikki data).

| Pelimuoto | Pelikertoja | Jatkoi | Sama muoto | Muu muoto | Minne vaihdettiin |
|---|---|---|---|---|---|
| Tietovisa | 1 384 | 53 % | 708 | 21 | karttapeli 5, Kumpi 4, äänivisa 3 |
| Karttapelit | 169 | 79 % | 128 | 6 | |
| Tupla tai kuitti | 149 | 96 % | 137 | 6 | (11 selainta, pääosin testausta) |
| Vihjepelit (Mikä maa? ym.) | 72 | 79 % | 54 | 3 | |
| Kumpi? (kierros) | 58 | 60 % | 30 | 5 | |
| Järjestä | 29 | 48 % | 13 | 1 | |
| Kuvavisa | 24 | 50 % | 10 | 2 | |
| Ikäjärjestys | 22 | 82 % | 14 | 4 | Järjestä 3 |
| Aikamatka | 8 | 25 % | 1 | 1 | |
| Kaksi totta, yksi tarua | 6 | 33 % | 0 | 2 | |

Havainnot:
- Pelaajat jatkavat helposti samaa peliä, mutta siirtyminen toiseen pelimuotoon on harvinaista. Pääsyy on
  todennäköisesti se, että nykyiset loppunäkymät suosittelevat pääosin saman pelimuodon jatkoa. Yhteinen loppunäkymä
  ja myöhemmin pelimuodon vaihto -kokeilu kohdistuvat juuri tähän.
- Tietovisan 53 % on tärkein vertailuluku, koska tietovisa on 72 % kaikista pelikerroista.

## 3. Suositusten 1.2 mittari (käytössä 16.12. alkaen)

| Pilotti | Tulosnäkymiä | Aloitti suositellun | Toinen vastaus | Loppuun |
|---|---|---|---|---|
| Juhlat | 70 | 44 | 43 (62 %) | 42 |
| Yleinen | 22 | 13 | 10 (45 %) | 10 |
| Kaupungit | 4 | 0 | 0 | 0 |
| Luonto | 1 | 0 | 0 | 0 |

Juhlien pääsuositus (seuraavan visan 1. kysymys pelattavana) toimii jo hyvin: 62 % tulosnäkymistä eteni
suositellun visan toiseen vastaukseen. Muissa kokoelmissa tulosnäkymiä on vielä liian vähän tulkittavaksi.

## 4. Mistä pelaava vierailu alkaa (30 pv)

| Ensimmäinen pelikerta tuli | Vierailuja | Peliä / vierailu | ≥ 2 peliä |
|---|---|---|---|
| Suoraan (haku, jako, kirjanmerkki) | 115 | 1,34 | 21 % |
| Muu sisäinen linkki | 88 | 2,56 | 42 % |
| Kokoelmasivu | 46 | 3,07 | 41 % |
| Kumpi? (ei lähdetietoa) | 22 | 2,36 | 45 % |
| Etusivu: Päivän visa | 7 | 2,29 | 29 % |
| Joulun visapaketti | 7 | 1,29 | 14 % |
| Henkilösivu (nosto, kysymys) | 12 | 1,00 | 0 % |

Suoraan visaan tullut on suurin ryhmä ja jatkaa vähiten. Yhteinen loppunäkymä vaikuttaa eniten tähän ryhmään.
Henkilösivuilta aloitetut eivät jatkaneet kertaakaan (12 vierailua). Tähdet ja legendat -julkaisu (20.12.) on uusi
lähtötilanne näille.

## Vertailuluvut vaiheen 3 arviota varten

Mitataan samalla kyselyllä 3–4 viikkoa yhteisen loppunäkymän julkaisun jälkeen ja verrataan näihin (30 pv):

| Mittari | Lähtötaso |
|---|---|
| Vähintään kaksi peliä vierailulla | 33 % |
| Vähintään 3 peliä | 19 % |
| Pelejä vierailulla (keskiarvo / mediaani) | 2,30 / 1 |
| Vierailuja, joissa kaksi eri pelimuotoa | 6 % |
| Tietovisan jälkeen jatkettiin | 53 % (kaikki data) |
| Suoraan tulleet: ≥ 2 peliä | 21 % |
| Pelaavat selaimet / kävijät | 12 % |
| Palaavat pelaajat (≥ 2 päivänä) | 7 % |
| Suositusten päämittari (toinen vastaus / tulosnäkymät) | Juhlat 62 %, Yleinen 45 % |

Joulu nostaa liikennettä joulukuussa, ja tammikuussa liikenne on erilaista. Vertailussa kannattaa siksi katsoa myös
pelimuodoittaisia lukuja ja suoraan tulleiden ryhmää, ei pelkkää kokonaiskeskiarvoa.

## Rajoitukset

- **Vain loppuun pelatut pelit.** Tietovisa, Kumpi? ja muut kirjaavat pelin tuloksen vasta lopussa. Kesken jätettyjä ei
  näy tässä (tietovisalle ne löytyvät `kysymys_vastaukset`-taulusta, ei vielä mukana).
- **Kävijät ja pelaajat eri mittareilla.** Vercelin kävijä lasketaan päivittäin, pelaajan selaintunniste säilyy. 12 %
  on suuntaa antava.
- **Kaikki pelit eivät kirjaa selaintunnistetta.** Älypelit ja Karttapelit 2.4:n uudet tapahtumat käyttävät omaa
  vierailutunnistetta. Ne eivät yhdisty muihin, joten pelimuodon vaihto näistä peleistä puuttuu luvuista. Tähdet ja
  legendat -pelit kirjautuvat 20.12. alkaen.
- **Testausta ei voi erottaa varmasti.** `testi`-alkuiset selaimet on suodatettu pois, mutta oma testaus tavallisella
  selaimella on mukana. Siksi mukana on rivi ilman raskaita selaimia.
- **Vähän dataa.** Kymmenien vierailujen ryhmissä yksittäiset pelaajat muuttavat prosentteja paljon.

## Menetelmä

Yhdistetään taulut `quiz_plays` (platform = tietoniekka), `pelimuoto_pelit`, `tupla_pelit`, `vihjepeli_pelit`
(ei esikatselu), `rajanaapurit_pelit`, `kuntaliitos_pelit`, `junankuljettaja_pelit`, `vaalipiiriketju_pelit` ja
`kumpi_vastaukset` (kysymys_nro = 1 = kierros alkoi). Suodatetaan `testi%` ja `anonymous`. Vierailu katkeaa, kun
saman `session_id`:n peräkkäisten pelien väli on yli 30 minuuttia. Kävijät: Vercel Web Analytics, tuotanto.

Suositus: vaiheessa 1 tehdään tästä tietokantanäkymä (`jatkuvuus_vierailut`), jotta vertailu on yksi kysely eikä käsin
koottu.
