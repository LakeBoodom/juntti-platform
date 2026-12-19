# Kahvitauko: uutiskoukku, lähteet ja pilotti 3b

19.12.2026. Heikin päätös: vaihtoehto 3b pilotoidaan. Haiku (`claude-haiku-5-5`) tuottaa Kahvitauon uutiskysymykset, ja Sonnet (`claude-sonnet-4-6`) tekee edelleen erillisen faktantarkistuksen. **Mallipoikkeus koskee vain Kahvitauon uutiskysymyksiä.** Muu AI-käyttö (visojen generointi, Instagram) pysyy ennallaan.

Kolme esimerkkipainosta: `docs/KAHVITAUKO_ESIMERKKIPAINOKSET.md`. Mitään ei ole julkaistu eikä tuotantokantaan kirjoitettu.

## 1. Konsepti: uutinen on koukku, kysymys on yleistietoa

Uutinen kertoo, miksi aihe on tänään pöydällä. Kysymykseen pitää pystyä vastaamaan lukematta uutista.

| Vaihtoehto (`valinta.tyyppi`) | Mitä tehdään | Esimerkki |
|---|---|---|
| `koukku` (ensisijainen) | Juonto kertoo uutisen omin sanoin, kysymys on yleistietoa uutisen paikasta, henkilöstä tai aiheesta. Faktan lähde on tausta-aineistossa. | Presidentti vierailee Riihimäellä → "Mikä valtakunnallinen museo sijaitsee Riihimäellä?" |
| `pankki` | Sama juonto, mutta kysymys otetaan julkaistusta visasta sellaisenaan. | G20 Miamissa → "Millainen lemmikki Miami Vicen Sonny Crockettilla oli?" |
| `uutinen` | Kysymys itse tapahtumasta. Vain kun tapahtuma on laajasti tunnettu. | Euroviisuvoittaja, MM-kulta |

Koodi valitsee pelaajalle näkyvän lähteen (koukussa faktan lähde, pankissa visa), ei malli. Uutislähde jää tarkistuslokiin.

### Uudet säännöt tässä haarassa

- **Tämän päivän ennakkotapahtuma kelpaa.** Ennen ajo hylkäsi aiheen, jos sillä oli pelkkiä ennakkotiedotteita. Nyt kaksi riippumatonta ennakkolähdettä samalle päivälle riittää (esim. presidentin kanslian ja kaupungin tiedotteet). Juonto kirjoitetaan preesensissä ("vierailee tänään"), ja Sonnet tarkistaa sen. Huomisen tai eilisen ennakko hylätään edelleen.
- **Kansi ei jää vanhaksi.** Jos uutisajo vaihtaa kysymyksen, johon kannen pääjuttu viittaa, mallin on kirjoitettava pääjutulle uusi teksti (`kansi_muutos`), muuten ehdotus hylätään. Nauhaa ja laattoja automaatti ei päivitä: niihin viittaavaa paikkaa se ei vaihda lainkaan.
- **Synttärien harhauttimet samasta ryhmästä.** Kun päivänsankari on suomalainen, väärät vaihtoehdot ovat myös suomalaisia (ja päinvastoin). Muuten oikean vastauksen pystyi arvaamaan.
- **Lähteen nimi lyhennetään sanarajasta.** Ennen 40 merkin raja katkaisi nimen kesken sanan ja jätti viivan loppuun.

## 2. Uutislähteet

Yle on paras yleiskuva päivän aiheista, mutta automaattista lukemista ei aloiteta ennen kuin Yle vastaa (luku 3). Siihen asti aiheet löytyvät suoraan alkuperäisistä lähteistä, ja ne ovat usein parempia, koska ne ovat jo valmiiksi "toinen lähde".

| Lähde | Mitä antaa | Käyttöehdot (luettu hakutuloksista, ei juristin arvio) | Pilotissa |
|---|---|---|---|
| Yle (RSS) | Laajin päivän aihekirjo | RSS: otsikot saa näyttää linkin kanssa, ei maksullisiin eikä mainosrahoitteisiin palveluihin. Tekstin- ja tiedonlouhinta vain tieteelliseen käyttöön, muuten lisenssi. API ei-kaupalliseen käyttöön. | **Ei automaattisesti.** Kysely luonnoksena (luku 3.4). |
| Tasavallan presidentin kanslia | Vierailut, valtiovierailut, ennakko-ohjelmat | Viranomaisen tiedote, TekL 9 §: ei tekijänoikeussuojaa | Kyllä. Esimerkit A, B, C. |
| Eduskunta, valtioneuvosto, ministeriöt | Istunnot, lait, nimitykset | Sama 9 § | Kyllä. valtioneuvosto.fi torjuu automaattiset haut (403 sivustolta). |
| Kaupunkien tiedotteet | Paikalliset tapahtumat, vierailut | Viranomaistiedotteina vapaita. hel.fi:n teksti CC BY 4.0 (kuvat eivät). Linked Events CC BY 4.0. | Kyllä, kaupunki kerrallaan. Riihimäki testattu. |
| Lajiliitot ja kilpailujärjestäjät | Ottelut, arvokisat, tulokset | Tulokset ovat faktoja. Liittojen tekstit suojattuja: ei kopioida. | Kyllä, faktana. |
| Kulttuurilaitokset, festivaalit | Ensi-illat, näyttelyt, palkinnot | Tekstit suojattuja, faktat vapaita. Kansallisgallerian metatiedot CC0. | Kyllä, faktana. |
| Pörssiyhtiöt | Isot uutiset (yrityskaupat, tulokset) | Yhtiöiden omat tiedotteet ja RSS. Nasdaqin syötteitä ei käytetä. | Myöhemmin, harvoin kiinnostava. |
| Liputus- ja teemapäivät | Ennalta tiedossa | Faktoja. Almanakan nimipäiväluettelo on suojattu: ei käytetä. | Kyllä, iltaluonnoksessa. |
| Ilmatieteen laitos, Tilastokeskus, Wikidata, Digitraffic | Sää, tilastot, syntymäpäivät, liikenne | Avoin data (CC BY 4.0 / CC0) | Vain täydentävinä: sää, synttärit, Järjestä. Päivän uutisvalinta ei perustu niihin. |

## 3. Tekijänoikeus ja Ylen ehdot

Tämä on selvitys julkisten lähteiden perusteella, ei juristin lausunto. Ylen ehtosivuja ei saatu tästä ympäristöstä auki kokonaan. Johtopäätökset perustuvat hakutulosten otteisiin ja lakitekstiin.

### 3.1 Uutistapahtuma faktana: vapaa

Tieto siitä, että presidentti vierailee tänään Riihimäellä, ei ole tekijänoikeudella suojattu. Suojaa saa vain tapa, jolla asia on kirjoitettu. Kahvitauon juonto kirjoitetaan aina omin sanoin. Malli ei näe toimittajan tekstiä, vaan vain koodin poimiman lyhyen faktan (enintään 300 merkkiä) virallisesta lähteestä. Viranomaisen tiedotteet ovat lisäksi kokonaan suojan ulkopuolella (TekL 9 §).

### 3.2 Oma kysymys aiheesta: vapaa

Oma tietokysymys Riihimäestä tai Lasimuseosta ei käytä kenenkään uutistekstiä. Kysymyksen fakta tarkistetaan Wikipediasta tai muusta tausta-lähteestä, ja pelaaja näkee sen lähteen.

### 3.3 Ylen RSS-otsikoiden automaattinen läpikäynti aiheiden tunnistamiseen: epäselvä, ei vielä

- **Otsikon suoja.** Yksittäinen uutisotsikko jää yleensä teoskynnyksen alle (tekijänoikeusneuvosto 2011:2 ja 2011:3). Lehtikustantajan oikeus ei koske tosiasioita eikä hyvin lyhyitä otteita.
- **TekL 13 b §** (laki 263/2023) sallii tekstin- ja tiedonlouhinnan myös kaupallisesti, ellei oikeudenhaltija ole kieltänyt sitä asianmukaisesti, verkossa koneluettavasti. Yle sanoo tekijänoikeussivullaan, että louhinta on sallittua vain tieteelliseen käyttöön ja muuhun tarvitaan lupa. Se, riittääkö tavallisella kielellä kirjoitettu kielto, on oikeudessa ratkaisematta. **Varovainen tulkinta: Yle on kieltänyt louhinnan.**
- **RSS-ehdot** kieltävät syötteen käytön maksullisissa ja mainosrahoitteisissa palveluissa. Tietoniekka on pelaajalle ilmainen, mutta voi olla mainosrahoitteinen.
- **Ylen API** on vain ei-kaupalliseen käyttöön.

Heikin toivoma malli kuuluu louhinnan kevyimpään päähän. Siinä koodi lukee otsikot kerran päivässä ja tallentaa vain aihetiedon (esim. "Riihimäki, presidentin vierailu") ja lähdeviitteen. Ylen teksti, otsikot ja kuvat eivät koskaan päädy pelaajalle eivätkä mallille. Koska ehdot ja 13 b §:n kielto ovat ristiriidassa tämän kanssa, **Yleä ei lueta automaattisesti ennen kirjallista vastausta**. Pilotti toimii ilman Yleä (luku 2).

### 3.4 Kysely Ylelle (luonnos, EI LÄHETETTY)

Vastaanottaja: arkisto.myynti@yle.fi, kopio: yleinfo@yle.fi
Aihe: Uutisotsikoiden automaattinen läpikäynti aiheiden tunnistamiseen, lupakysely

> Hei,
>
> Kehitämme Tietoniekka.fi-palvelua. Se on suomenkielinen tietovisasivusto, joka on pelaajille ilmainen ja joka voi jatkossa olla osittain mainosrahoitteinen. Suunnittelemme päivittäistä seitsemän kysymyksen visaa, jonka yksi tai kaksi kysymystä liittyy päivän ajankohtaiseen aiheeseen. Kysymykset ovat yleistietoa aiheen ympäriltä, esimerkiksi "Mikä valtakunnallinen museo sijaitsee Riihimäellä?" päivänä, jona presidentti vierailee Riihimäellä.
>
> Kysymme, sallitteko seuraavan rajatun käytön:
>
> 1. Ohjelma lukee Ylen julkisen RSS-uutissyötteen otsikot kerran vuorokaudessa.
> 2. Otsikoista tunnistetaan vain aihe (paikka, henkilö tai tapahtuma). Tallennamme ainoastaan aihetiedon ja linkin Ylen juttuun sisäiseksi lähdeviitteeksi.
> 3. Ylen otsikoita, tekstejä tai kuvia ei julkaista, ei näytetä pelaajille eikä anneta tekoälymallille. Kysymyksen faktat tarkistetaan muista lähteistä, kuten viranomaisten tiedotteista ja Wikipediasta, ja kirjoitamme kysymykset itse.
> 4. Kertymä on enintään muutamia kymmeniä otsikoita päivässä, eikä aineistosta muodosteta arkistoa.
>
> Kuuluuko tällainen käyttö RSS-syötteen käyttöehtojen tai tekijänoikeuslain 13 b §:n mukaisen louhintakiellon piiriin? Jos kuuluu, voiko tällaiseen käyttöön saada luvan, ja millä ehdoilla?
>
> Ystävällisin terveisin
> Heikki Aura
> Tietoniekka.fi

## 4. Oma kysymyspankki

### 4.1 Mittaus (tuotantokanta, vain luku, 19.12.2026)

658 julkaistua tietoniekka-visaa, 5 823 kysymystä. Vaikeustaso on merkitty 2 162 kysymykseen: taso 1 = 249, 2 = 394, 3 = 564, 4 = 568, 5 = 387. Kaupungit ja tagit ovat omissa kentissään (`paikkakunnat`, `tags`).

Haku pisteyttää kysymyksen aiheen mukaan. +50, jos aihe on kysymyksessä. +30, jos se on visan nimen alussa tai tageissa. +10 nimen keskellä. +10, jos aihe on vain selityksessä. Helpoille kysymyksille tulee lisäpisteitä. Pois jäävät kuva- ja numerokysymykset sekä kysymykset, joissa aihe on itse oikea vastaus (juonto paljastaisi sen).

| Aihe | Kelpaavia | Vahvoja | Helppoja (taso 1–2) |
|---|---|---|---|
| Joulu | 125 | 68 | 5 |
| Tampere | 77 | 19 | 15 |
| Euroviisut | 47 | 31 | 2 |
| Presidentti | 47 | 8 | 4 |
| Seinäjoki | 40 | 12 | 4 |
| Porvoo | 38 | 13 | 8 |
| Eduskunta | 36 | 18 | 1 |
| Jääkiekko | 30 | 1 | 1 |
| Muumi | 22 | 17 | 12 |
| Kalevala | 21 | 14 | 8 |
| Kuopio | 18 | 10 | 8 |
| Sibelius | 15 | 13 | 4 |
| Lumi | 13 | 2 | 2 |
| Talvisota | 10 | 6 | 3 |
| Nobel | 9 | 2 | 2 |
| Nokia | 6 | 2 | 1 |
| Stubb | 6 | 5 | 0 |
| Riihimäki | 5 → 0 | 0 | 0 |
| Finnair | 1 | 0 | 0 |

Johtopäätös:

- **Isot aiheet löytyvät pankista hyvin.** Joulu, isot kaupungit, Euroviisut ja presidentti tuottavat kymmeniä kelpaavia kysymyksiä.
- **Pienet paikkakunnat eivät.** Riihimäen viisi osumaa tulivat Renny Harlin -visasta tai olivat kysymyksiä, joissa Riihimäki on oikea vastaus. Siksi pienten paikkakuntien uutisissa koukku tehdään tausta-faktasta (esimerkki A), ja pankki on toissijainen.
- **Helppoja kysymyksiä on vähän**, koska 63 %:lta kysymyksistä puuttuu vaikeustaso. Haku suosii helppoja, mutta ei voi luottaa tasoon.

### 4.2 Jatkopeli ilman samaa kysymystä

Tulosnäkymän "Pelaa seuraavaksi" -kohta ehdottaa aiheen visoja (`jatkovisat()`). Ensin tulevat visat, joissa painokseen lainattua kysymystä ei ole. Visa, josta kysymys on lainattu, tulee viimeiseksi. Pelkkä järjestys ei kuitenkaan riitä, jos aiheesta on vain yksi visa.

**Tehty 19.12.2026** (alla alkuperäinen kuvaus): visasivu `/visa/[slug]` on staattisesti esirenderöity eikä lue osoiteparametreja. Jotta lainattu kysymys voidaan ohittaa (`?ohita=<kysymys>`), pelaajakomponenttiin tarvitaan pieni selainpuolen muutos. Sitä ei tehty tässä haarassa, koska se muuttaa tuotannon pelinäkymää.

## 5. Faktantarkistus

| Sisältö | Lähdesääntö | Tarkistus |
|---|---|---|
| Ajankohtainen väite (juonto) | Kaksi riippumatonta lähdettä (eri alkuperä). Tämän päivän ennakkotapahtumalle kaksi virallista ennakkotiedotetta. | Koodi: lähteet, aika, sulkuhetki. Sonnet: erillinen tuomio `ajankohtainen`. |
| Visakysymys (koukku) | Tausta-fakta lähteineen | Koodi: oikea vaihtoehto täsmää faktaan, ei vastausvuotoa. Sonnet: erillinen tuomio `kysymys`. |
| Visakysymys (pankki) | Julkaistu ja tarkistettu kysymys | Koodi: kopioidaan sellaisenaan, oikea vastaus täsmää. |
| Sää | Ilmatieteen laitos yksin riittää | Koodi laskee arvon uudelleen avoimesta datasta, vastaus täsmää. Proton sääarvoja ei julkaista. |
| Synttärit, Järjestä | Wikidata + Wikipedian päiväsivu | Koodi: syntymäpäivä vahvistettu molemmista. Syntymäpäivää ei koskaan keksitä. |

Jos jokin tarkistus ei mene läpi, ehdotus hylätään ja paikalle jää iltaluonnoksen varakysymys (esimerkki C: Mäntyniemi-uutisella oli vain yksi alkuperä).

## 6. Kulut

| Malli | Tehtävä | Hinta / MTok (syöte / tuotos) | Arvio yhdeltä uutispaikalta |
|---|---|---|---|
| claude-haiku-5-5 | generointi | 0,10 $ / 0,50 $ | n. 0,001 $ |
| claude-sonnet-4-6 | tarkistus | 3 $ / 15 $ | n. 0,004–0,005 $ |
| **yhteensä** | | | **n. 0,005–0,006 $** |

Kuukaudessa yksi uutispaikka päivässä maksaa noin 0,17 $, kaksi noin 0,35 $. Kuukausikatto 1 $ säilyy koodissa. Sonnetin tarkistus on 80 % kulusta, mutta siitä ei tingitä. Kolmen esimerkkipäivän arvio on yhteensä 0,0101 $. Kulut lasketaan oikeista kehotteista, mutta niitä ei ole laskutettu.

### Maksullinen koeajo ei ollut mahdollinen

Hyväksytty enintään 0,25 $:n koeajo tallennetulla aineistolla jäi tekemättä. Tästä pilvi-istunnosta ei voinut tallentaa Claude API -avainta, eikä ympäristössä ole sellaista. Esimerkkipainosten mallivastaukset ovat siksi käsin kirjoitettuja, ja ne on merkitty niin. Kaikki tarkistukset ovat aitoa koodia.

Koeajo vaatii:

- **API-avaimen ympäristömuuttujana** `ANTHROPIC_API_KEY` ympäristön asetuksissa. Claude API:lle verkkosalaisuus ei toimi. Avain näkyy kaikille ympäristöä käyttäville istunnoille.
- **Mahdollisesti ajon pilvi-istunnon ulkopuolella.** Rajatun verkon istunnossa Claude API voi torjua avaimen. Varmin paikka on oma kone tai palvelin.

Kun avain on käytössä, ajo tehdään samalla skriptillä oikeilla malleilla ja katolla `katto: { pilottiUsd: 0.25 }`: ajo pysähtyy ennen kutsua, joka ylittäisi 0,25 $. Todelliset kulut raportoidaan mallikohtaisesti. Pilotin oletuskatto koodissa on 1 $, sama kuin kuukausikatto.

## 7. Havaintoja esimerkeistä

- **A (Riihimäki) ja B (G20 Miami)** toimivat niin kuin konsepti tarkoittaa. Uutinen näkyy juonnossa ja kannessa, ja kysymykseen voi vastata yleistiedolla. Mallia tarvitsi vain yksi kysymys. Kolme syntyi koodilla avoimesta datasta, yksi otettiin pankista, ja kaksi Tänä päivänä -kysymystä tehtiin käsin.
- **C (Mäntyniemi)** näyttää varajärjestelmän. Uutinen hylättiin, koska lähde oli yksi, eikä siitä tullut kulua. Painos on Coworkin iltaluonnos.
- **Ohjelmallinen sää ei vaihdu automaattisesti.** Sen pisteet (70) ovat yhtä suuret kuin vaihtokynnys, joten se jää ehdotukseksi, jonka ihminen vie. Jos säästä halutaan oletusvalinta, pisteet nostetaan 75:een (yksi luku, Heikin päätös).
- **C:n kansi jää osin vanhaksi**, jos sää korvaa paikan 2. Coworkin kannen "Myös"-rivi mainitsee KalPan ottelun. Kansiviittaussääntö kattaa pääjutun, nauhan ja laatat, mutta ei "Myös"-riviä, koska se on vapaata tekstiä. Korjaus: Cowork merkitsee luonnokseen, mihin paikkaan kukin rivi viittaa.
- **Haku jättää pois aiheet, joista on vain yksi osuma.** B:n Miami-aiheesta pankki löysi kysymyksen, mutta yksittäinen osuma ei riitä jatkovisaksi. Tulosnäkymä tarjoaa silloin kysymysten omat jatkot.
