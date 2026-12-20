# Kokoelmat 2.0: kartoitus ja uudistusjärjestys (20.12.2026)

Tavoite (Heikki 20.12.2026): olemassa oleva sisältömassa käyttöön Tähdet ja legendat -mallin mukaan. Pelit sivun
sisällä, päivän peli, nopea kierros, teemavisat ja pelattava jatkosuositus. Tämä on kartoitus ja järjestysehdotus.
Seuraavan kokoelman konsepti suunnitellaan erikseen.

Lähteet: tuotantokanta (julkaistut visat, kysymykset, pelikerrat), Vercel Web Analytics (kokoelma- ja visasivut),
koodin pelimuotorekisteri (`lib/pelimuodot.ts`, `lib/kumpi/teemat.ts`, `lib/kaksitotta/teemat.ts`) ja omat kuvat
(`public/20/`).

## 1. Kokoelmat numeroina

Pelit = loppuun pelatut tietovisat (koko historia 15.5. alkaen / viimeiset 30 pv). Sivun kävijät = kokoelmasivu
90 pv. Muut pelimuodot = rekisterissä kokoelmalle kytketyt pelattavat pelit.

| Kokoelma | Visoja | Kysymyksiä | Pelit (kaikki / 30 pv) | Pelaamattomia visoja | Sivun kävijät 90 pv | Muut pelimuodot | Omat kuvat `public/20/` |
|---|---|---|---|---|---|---|---|
| Juhlat ja pyhät | 28 | 275 | 267 / 227 | 0 | 78 | 6 (Järjestä 4, Kumpi, Kaksi totta) | 52 + 20 kysymyskuvaa |
| Suomen kaupungit | 44 | 440 | 184 / 23 | 13 | 56 | 6 (Tupla, Kuntaliitos, Mega, Kelikamera, Järjestä 2) | 90 + kaupunkisivut |
| Tähdet ja legendat | 386 | 2 160 | 165 / 42 | 290 | 70 | uudistettu 20.12. | 391 henkilökuvaa |
| Luonto | 31 | 303 | 124 / 31 | 4 | 65 | 10 (Tupla, Kumpi, Kaksi totta, äänivisat, 3 kuvavisaa, Järjestä 3) | 51 + 37 kysymyskuvaa + 59 ääntä + kuvavisat |
| Musiikki | 52 | 520 | 93 / 42 | 28 | 43 | 1 (Tupla) + Kumpi-teema musiikki (ei kytketty) | 105 + muusikoiden henkilökuvat |
| Jääkiekko | 45 | 450 | 91 / 12 | 16 | 38 | 1 (Tupla SM-liiga) + 20 Kumpi-teemaa (legendat, Liiga-pelaajat, seurat; ei kytketty) | 176 |
| Historia | 28 | 277 | 85 / 28 | 5 | 31 | 1 (Tupla) + Kumpi-teemat historia (ei kytketty) | 48 |
| TV ja suoratoisto | 49 | 490 | 84 / 28 | 22 | 28 | 1 (Tupla) | 46 |
| Maantieto | 20 | 200 | 56 / 5 | 1 | 40 | 6 (Tupla, Kuntaliitos, Rajanaapurit, kuvavisat, Kelikamera, Järjestä) | 45 |
| Kulttuuri | 22 | 220 | 45 / 0 | 4 | 21 | 1 (Tupla) + Kumpi kirjat, Harry Potter | 47 |
| Jalkapallo | 36 | 360 | 43 / 13 | 21 | 29 | 0 | 77 |
| Urheilu | 76 | 760 | 35 / 22 | 54 | 52 | 0 + Kumpi olympiavoittajat, F1 (ei kytketty) | 24 + urheilijoiden henkilökuvat |
| Elokuvat | 30 | 300 | 33 / 8 | 15 | 37 | 1 (Kumpi Harry Potter) | 32 |
| Tiede ja teknologia | 22 | 218 | 28 / 21 | 5 | 26 | 0 + Kumpi tiede (ei kytketty) | 42 |
| Vaalit ja politiikka | 4 | 40 | 8 / 1 | 0 | 34 | 8 (Vaalipiiriketju, Järjestä 7) + Kumpi politiikka | 35 + poliitikkojen henkilökuvat |
| Kuvavisat | (kuvavisat) | | | | 39 | 1 (viikon kuvavisa) | kuvavisakansiot |
| Euroviisut, Nostalgia | uudet | | | | 4–5 | 6 / 3 | |

Huomioita:
- **Liikenne tulee visasivuille, ei kokoelmasivuille.** Kokoelmasivujen kävijämäärät ovat kymmeniä kuukaudessa. Visat
  ja henkilösivut tuovat haku- ja jakoliikenteen. Kokoelma 2.0:n tehtävä on siksi kahtalainen: kokoelmasivun pitää
  pitää kiinni sinne tulleesta, ja sen pelit pitää saada visasivun loppunäkymään (pääsuositus).
- **Paljon pelaamatonta sisältöä.** Kahdessa kolmesta henkilövisasta (290/386), kahdessa kolmesta urheiluvisasta
  (54/76) sekä joka toisessa jalkapallovisassa ja tv-visassa ei ole yhtään pelikertaa. Sisältöä on tarpeeksi. Puute on
  tavoissa löytää ja pelata sitä.
- **Kysymyksissä ei juuri ole kuvia.** Kuvalliset kysymykset ovat vain Luonnossa, Juhlissa ja yleistiedossa. Tähdet ja
  legendat toimi, koska henkilökuvat olivat jo valmiina. Musiikki, urheilu ja politiikka voivat käyttää samoja
  henkilökuvia.
- **Kumpi?-teemoja on enemmän kuin kokoelmiin kytkettyjä.** Kumpi?-teemoja on yli 30 (jääkiekon legendat, Liiga-pelaajat,
  Liiga-seurat, olympiavoittajat, F1, musiikki, historia, politiikka, tiede, kirjat, yritykset). Kokoelmasivujen
  pelirekisterissä on niistä vain Luonto, Joulu, Euroviisut ja Harry Potter. Teemojen kytkeminen on nopea voitto
  ennen täyttä uudistusta.

## 2. Mitä Tähdet ja legendat -mallista voi käyttää uudelleen

| Osa | Uudelleenkäyttö | Vaatii kokoelmalta |
|---|---|---|
| Päivän arvoitus (Kuka olen?) | Mikä tahansa henkilö-, paikka- tai lajikohde, jolla on 4–6 vihjettä | Arvoituspankki (vähintään 30 päivää) |
| Nopea kuvakierros (Kuka kuvassa?) | Kokoelmat, joissa on paljon tunnistettavia kuvia: muusikot, urheilijat, poliitikot, linnut, kaupunkien maamerkit | ≥ 40 omaa kuvaa + erillinen promokuva |
| Teemavisat sivun sisällä | Kaikki kokoelmat: olemassa olevat visat ryhmiteltyinä | Teemajako olemassa olevista visoista |
| Kaikki kasvot / kaikki kohteet ilman kelloa | Kuvapainotteiset kokoelmat | Sama kuvapankki |
| Minipelit (Kumpi syntyi ensin?, Kaksi totta) | Kumpi?-teemat ja Kaksi totta -teemat suoraan | Kytkentä |
| Synttärit / päivän nosto | Henkilöt; muissa vuosipäivät (historia), ottelut (urheilu) | Päivämäärädata |
| Jatko (pelattava pääsuositus) | Kaikki | Yhteinen loppunäkymä (vaihe 1) |
| Näkyvyysluokat A/B/C | Henkilöpohjaiset kokoelmat | Luokittelu |

## 3. Ehdotettu uudistusjärjestys

Painot: sisältöä valmiina pelattavaksi (visat, kuvat, pelimuodot) × liikenne ja kasvupotentiaali × ajoitus × työmäärä.

| # | Kokoelma | Miksi nyt | Valmista | Uutta tarvitaan |
|---|---|---|---|---|
| 1 | **Luonto** | Eniten valmiita pelimuotoja (10), ainoa kokoelma, jossa kysymyksissä on kuvia, äänivisat ja kuvavisat valmiina. Hyvä kävijämäärä (65) ja vahva lasten haara. Kevät ja lintujen muutto antavat ajankohtaisuuden maalis–toukokuuksi. | Kuvat, äänet, Kumpi, Kaksi totta, Järjestä, Tupla | Päivän arvoitus (eläin tai kasvi vihjeistä), nopea tunnistuskierros (linnut ja eläimet ääni- tai kuvatunnistuksena) |
| 2 | **Vaalit ja politiikka** | Eduskuntavaalit ovat huhtikuussa 2027. Kokoelma pitää uudistaa ennen vaalikevään hakuhuippua, eli julkaisu viimeistään maaliskuun alussa. 8 peliä valmiina, poliitikkojen henkilökuvat Tähdistä. | Vaalipiiriketju, 7 Järjestä-pakkaa, Kumpi politiikka, henkilökuvat, Antti Rinne ja muut poliitikkojen henkilösivut tuovat jo liikennettä | Lisää visoja (vain 4), päivän arvoitus (kuka ministeri?), kuvakierros "Tunnistatko kansanedustajan?" |
| 3 | **Urheilu + Jääkiekko** (+ Jalkapallo) | Suurin pelaamaton massa (157 visaa, 91 ilman pelikertaa), 176 jääkiekkokuvaa, urheilijoiden henkilökuvat ja 20 valmista Kumpi?-teemaa. Jääkiekon MM-kisat keväällä 2027. | Kumpi-teemat, Tupla SM-liiga, henkilökuvat, Leijonalegendat-teema | Ratkaistava, yksi vai kaksi kokoelmaa. Seurojen kannattajapolku |
| 4 | **Musiikki** | 52 visaa, 42 peliä 30 päivässä (tasainen), muusikot ovat Tähtien vahvin ryhmä. Suomipopin tähdet -teemaa voi laajentaa. | Henkilökuvat, Kumpi musiikki, Tupla | Kappale- tai levykansikysymykset (oikeudet!), äänivisa (oikeudet rajaavat) |
| 5 | **Suomen kaupungit** (+ Maantieto) | Hyvä kokonaispelimäärä (184) mutta hiljainen nyt (23 / 30 pv). Kaupunkisivut ovat jo oma rakenteensa, ja karttapelit palvelevat. | Kaupunkisivut, karttapelit, Tupla, Kelikamera | Kaupunkien kuvapankki tunnistuskierrokseen |
| 6 | TV + Elokuvat | Paljon visoja, vähän pelejä, ja kuvaoikeudet ovat vaikeita (ruutukaappaukset). Henkilökuvat näyttelijöistä ovat ainoa helppo kuvalähde. | Näyttelijät Tähdistä | Kuvaton konsepti |
| 7 | Historia, Kulttuuri, Tiede | Vähän liikennettä, vähän kuvia. Historia hyötyisi Aikamatkasta ja vuosipäivistä. | Aikamatka, Kumpi historia ja tiede | Myöhemmin |
| – | Juhlat | Pelatuin juuri nyt, mutta sesonki on ohi tammikuussa. Juhlien pääsuositus toimii jo (62 %). Uudistus ennen seuraavaa joulukautta (lokakuu 2027); pääsiäinen ja vappu voidaan lisätä nykyrunkoon. | | |

## 4. Nopeat voitot ennen täysiä uudistuksia

Nämä eivät vaadi uutta konseptia, ja ne voi tehdä yhteisen loppunäkymän rinnalla:

1. **Kytke valmiit Kumpi?-teemat kokoelmiin** pelimuotorekisterissä: jääkiekko (legendat, Liiga-pelaajat, seurat),
   urheilu (olympiavoittajat, F1), musiikki, historia, politiikka, tiede ja kulttuuri (kirjat). Kokoelmasivut ja
   loppunäkymän jatkosuositukset saavat silloin toisen pelimuodon ilman uutta sisältöä.
2. **Pelaamattomat visat suosituksiin.** Suosittelu voi painottaa pelaamattomia visoja saman aiheen sisällä, kun ne
   ovat laadultaan hyviä. Tämä on kokeilukerroksen asia, ei pysyvä muutos.
3. **Henkilösivujen jatko.** Henkilösivulta aloitetut vierailut eivät jatkaneet kertaakaan. Tähdet ja legendat
   -julkaisun jälkeen tätä seurataan, ja henkilösivun loppunäkymä tulee yhteiseen loppunäkymään vaiheessa 1.

## 5. Avoimet kysymykset (Heikki)

1. Uudistusjärjestys: hyväksytäänkö ehdotus (Luonto, Vaalit, Urheilu, Musiikki, Kaupungit), vai nostetaanko Vaalit
   ensimmäiseksi vaalien takia?
2. Urheilu ja Jääkiekko: yksi uudistettu kokoelma vai kaksi?
3. Kumpi?-teemojen kytkentä kokoelmiin (nopea voitto 1): tehdäänkö heti yhteisen loppunäkymän rinnalla?

## Päätökset 20.12.2026 (Heikki)

1. **Luonto** on seuraava Kokoelmat 2.0 -uudistus. Konsepti suunnitellaan erikseen ennen toteutusta.
2. **Vaalit ja politiikka** tulee sen jälkeen. Sisältötarpeiden suunnittelu voi alkaa rinnalla (cowork-sessio).
3. **Urheilu, Jääkiekko ja Jalkapallo** säilyvät erillisinä kokoelmina, ja Urheilu yhdistää ne. Näistä uudistetaan ensin Jääkiekko.
4. **Valmiit Kumpi?-teemat on kytketty kokoelmiin** (`KUMPI_KOKOELMIIN`, `lib/pelimuodot.ts`). Teemoja on 13 kymmenessä kokoelmassa.
   Laatuportti on ajettu, ja kaikki teemat ovat ok. Tyhjä fakta (esim. Pesonen ilmaveivikysymyksessä) jättää arvorivin pois tarkoituksella.
5. **Sisäänkäyntiperiaate:** jokainen visa toimii sisäänkäyntinä koko pelitarjontaan. Kokoelmat 2.0:n sisällöt (Kumpi?-kierrokset,
   Tähtien pelit, promokuvat) rakennetaan rekistereiksi, joita kokoelmasivu, visan loppunäkymä ja myöhemmin etusivu lukevat
   samasta lähteestä. Kokoelmasivulle ei rakenneta sisältöä, jota vain se voi käyttää.
