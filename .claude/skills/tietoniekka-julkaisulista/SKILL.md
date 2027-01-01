---
name: tietoniekka-julkaisulista
description: Tietoniekan julkaisun tarkistuslista: käy läpi aina kun julkaistaan uusi kokoelma, pelimuoto, hubi tai pelin uusi aihe (navigaatio, ehdotukset, SEO, jako, analytiikka, GSC).
---

# Tietoniekka – uuden kokoelman tai pelimuodon julkaisulista

Käytä tätä aina, kun tietoniekka.fi:hin tulee **uusi kokoelma, pelimuoto, hubi, kokoelman alasivu tai olemassa olevan pelin uusi aihe** (esim. Mikä maa? → Euroviisut, uusi Järjestä-pakka omalla sivullaan). Yksittäinen uusi tietovisa olemassa olevaan kokoelmaan ei tarvitse koko listaa – siihen riittävät visojen luontiskillit.

**Miksi tämä on olemassa:** Heikki on joutunut toistuvasti palaamaan julkaisuihin jälkikäteen, koska navigaatio, Pelaa seuraavaksi -ehdotukset, Search Console tai analytiikka on unohtunut. Esimerkkejä: Ikäjärjestys puuttui Pelimuodot-valikosta, Euroviisut julkaistiin ilman esikatselutestiä ja lisättiin ensin väärään valikkoon.

## Työtapa

1. **Heti toteutuksen alussa** kopioi alla oleva lista toteutussuunnitelmaan tai tehtävälistaan. Merkitse jokaiselle kohdalle jokin näistä: tehdään tässä julkaisussa, ei koske (perustelu yhdellä lauseella) tai Heikin päätös.
2. Tee tekniset kohdat itse, ilman että Heikkiä pyydetään. Heikki ei aja SQL:ää, ei navigoi dashboardeissa eikä tulkitse virheitä.
3. **Ennen merge-lupapyyntöä** käy lista uudelleen läpi ja liitä raporttiin julkaisutaulukko (malli lopussa). Jos jokin kohta on auki, sano se suoraan. Älä merkitse kohtaa tehdyksi, ellet ole tarkistanut sitä previewissä.
4. Kysymykset Heikille kootaan **yhteen viestiin**, enintään kolme kerrallaan, ja jokaiseen annetaan oma suositus.

Tiedostopolut alla ovat viimeksi tunnettuja. Jos polku on muuttunut, etsi oikea paikka grepillä (esim. `NAV_COLLECTIONS`, `seuraavatPelit`, `related.ts`, `sitemap`).

---

## A. Löydettävyys sivuston sisällä

**A1. Navigaatio – oikeaan paikkaan, ei tuplana**
- Kokoelma → Kokoelmat-valikko (`lib/nav.ts`, `NAV_COLLECTIONS`). Sama lista ajaa työpöydän valikon, mobiilin Selaa-paneelin ja /kokoelmat-sivun – tarkista kaikki kolme.
- Pelimuoto → oman perheensä hubi: rivi `PERHEEN_PELIT`-listaan (`lib/peliperheet.ts`). Pelimuodot-valikossa on vain viisi perhettä (1.1.2027). Lisää peli myös hakuun (`lib/haku.ts`).
- **Sääntö (9.12.2026): kokoelma on Kokoelmissa ja pelimuoto Pelimuodoissa, vaikka kokoelmassa olisi pelejä.** Ei tuplanäkyvyyttä.
- Uusi karttapeli ei saa omaa osastoa, vaan se lisätään Karttapelit-hubiin (/peli/karttapelit).
- Footer: lisää linkki, jos vastaavat ovat siellä.

**A2. Etusivu**
- Uusi pelimuoto lisätään Valitse peli -osioon oman perheensä ryhmään (`ETUSIVUN_PELIMUODOT`), jos perheellä on alle neljä korttia; muuten kysy Heikiltä, minkä tilalle. Tulossa-tila on sallittu vain siellä, ei Päivän pelit -osiossa.
- Uusi kokoelma lisätään Selaa aiheittain -tiileihin. Tiilet ovat aakkosjärjestyksessä, eikä niissä näytetä visamääriä.
- Kysy Heikiltä, nostetaanko julkaisu promopaikan rotaatioon tai Laura ja Mikko suosittelevat -osioon.

**A3. Ristiinkytkennät olemassa oleviin sivuihin**
- Linkitys liittyviin hubeihin: kaupunkisivut (/kaupunki/…), lajihubit (esim. jääkiekko), henkilösivut (/henkilo/…), Karttapelit, Järjestä-hub, Kumpi?-teemarivit, Tänään-hub (kun sisältö on päivään sidottua).
- Sääntö: vain vahva tosielämän yhteys, ei sivumainintoja.
- Sisäiset linkit osoittavat kanoniseen osoitteeseen (`/visa/<slug>` tai hubin kanoninen polku), eivät osoitteisiin `?quiz_id=` tai `?visa=`.

## B. Pelaa seuraavaksi -ehdotukset (molempiin suuntiin)

**B1. Lähtevät ehdotukset (uuden pelin tai visan tulosnäkymä)**
- Käytä yhteistä Pelaa seuraavaksi -komponenttia. Älä rakenna omaa listaa.
- Kolme paikkaa:
  1. Syvemmälle: sama aihe, toinen visa tai peli.
  2. Toinen peli: sama aihe, toinen pelimuoto.
  3. Ajankohtainen tai laajempi.
- Vahvin yhteys täytetään ensin. Jos paikkaa ei voi täyttää aidosti, se täytetään seuraavalla portaalla, ei väkisin. Jo pelattua ei ehdoteta.
- Säännöt: projektidokumentti `claude/SEURAAVAKSI_EHDOTUSSAANNOT_2026_11_08.md`.

**B2. Saapuvat ehdotukset (uusi sisältö näkyy muiden pelien jälkeen)**
- Lisää uusi sisältö ehdotuslogiikan aineistoon (`lib/related.ts`, `seuraavatPelit()` tai nykyinen vastine), jotta saman aiheen visojen ja pelien tulosnäkymät ehdottavat sitä.
- Varmista previewissä vähintään yhdellä esimerkillä: pelaa liittyvä visa loppuun → uusi sisältö näkyy ehdotuksissa.

**B3. Mittaus.** Ehdotukset kirjataan `nostoMittaus`- tai `kirjaa_nosto`-mittaukseen (paikka, näyttö, klikkaus).

## C. Hakukoneet ja jakaminen

**C1. SEO-perusteet**
- Sivu on sivukartassa oikealla `lastmod`-arvolla.
- Canonical on oikein.
- Ei `noindex`-merkintää (paitsi harkituilla harjoitus- tai parametrisivuilla).
- `<title>` on enintään 60 merkkiä ja meta description enintään 160 merkkiä.
- Uusi hubi lisätään `llms.txt`-tiedostoon, jos sellainen on käytössä.
- Ei väkinäisiä SEO- tai FAQ-tekstejä sivulle.

**C2. Jakokuva ja jakoteksti**
- Sivulla on oma `og:image`, ja `og:url` osoittaa sivuun itseensä (ei juureen).
- Jakaminen noudattaa jakamisen sääntöjä:
  - Jaa peli ja Jaa tulokseni.
  - Koukkuna yksi aito kysymys.
  - Kehotus "Kokeile itse:".
  - Ei emojeja, ei tasonimiä eikä pelin sisäisiä termejä ilman selitystä.
- Testaa jakoesikatselu.

**C3. Haastelinkki** avaa saman kierroksen (päivä, pakka tai siemen), jos pelimuoto tukee haastetta.

**C4. Google Search Console – kysy ja muistuta**
- Kun julkaisu on tuotannossa, pyydä uuden hubin pääosoitteelle indeksointi (URL-tarkistus → Pyydä indeksointia). Tee se itse Claude in Chromella, jos se on käytettävissä. Muuten anna Heikille tarkka kahden klikkauksen ohje ja täsmällinen osoite.
- Jos käytössä on IndexNow tai Bing, varmista että uusi osoite lähtee seuraavassa ajossa.
- Kirjaa raporttiin julkaisupäivä ja 2–4 seurattavaa hakulausetta (esim. "euroviisut tietovisa").
- Kysy Heikiltä, tehdäänkö ajastettu tehtävä, joka tarkistaa näyttökerrat ja sijoitukset noin neljän viikon päästä.

## D. Analytiikka ja seuranta – kysy ja muistuta

**D1. Tarkista koodista nykyinen analytiikka.** Älä oleta. Mahdollisia ovat Vercel Web Analytics, `quiz_plays` ja sen lähdeseuranta (`entry`, `landing_path`, `referrer_host`), `nostoMittaus` sekä mahdollinen ulkoinen työkalu.

**D2. Pelikerrat kirjautuvat.**
- Uuden pelimuodon aloitus ja loppuun pelaaminen tallentuvat samaan tapaan kuin tietovisoissa, lähdeseurantoineen.
- Jakokanava kirjataan (`share_channel`).
- Palaute 👍/👎 kirjataan, jos tulosnäkymässä on palaute.

**D3. Admin.** Uuden pelin pelikerrat näkyvät admin-näkymässä (juntti-admin) tai raportissa kerrotaan, missä ne näkyvät.

**D4. Metapelivalmius.** Tallenna pelikerta niin, että tulevat saavutukset ja XP voidaan laskea siitä: pelaajakohtainen ensiyritys, pelin tunniste ja aihe.

**D5. Kysy Heikiltä**, tarvitaanko erillisiä mittareita tai tapahtumia (esim. vihjeiden määrä, harjoitustilan käyttö) ja mitä hän haluaa nähdä ensimmäisen viikon jälkeen.

## E. Sisältö ja data

- **E1. Tietomalli:** uuden aiheen vahvistetut tiedot (datakortit) viedään yhteiseen tietomalliin, jotta myöhemmät pelimuodot (Kumpi?, Järjestä, Kaksi totta, vihjepelit) voivat käyttää niitä.
- **E2. Kuvat:** oikeille valokuville kirjataan tekijä, lisenssi ja lähde /kuvien-lahteet-sivulle (vain alatunnisteen linkki, ei kuvakohtaisia merkintöjä). Ei seuralogoja eikä tv-hahmoja. Kaikki kuvat latautuvat.
- **E3. Luonnokset:** julkaisemattomat visat ja pelit pysyvät luonnoksina eivätkä vuoda sivustolle, ehdotuksiin tai sivukarttaan.
- **E4. Tekstit:**
  - Hubin hero on markkinointia ja CTA:ta, ei ohjeita.
  - Ei visamääriä herossa.
  - Ei "ilman kirjautumista" -lupauksia.
  - Ei kiinteää kysymysmäärää, jos se voi vaihdella.
- **E5. Ristiinpaljastus:** vihjeet, väitteet ja sivun faktat eivät paljasta saman aiheen pelien vastauksia.

## F. Laatu ennen mergeä

- **F1.** Aja `verify`-skill ja UI-laatusäännöt (CLAUDE.md) sekä esikatselutesti previewille: puhelinkoot, mahtuvuus ja testipersoonat. **Ei ohituksia, vaikka julkaisu olisi kiireellinen.**
- **F2.** `tsc` ja `next build` menevät puhtaasti läpi, eikä konsolissa ole sovelluksen virheitä.
- **F3.** Testipelien rivit poistetaan kannasta.
- **F4.** Ei mergeä mainiin ilman Heikin lupaa. Merge tehdään keskitetyssä merge-ajossa (CLAUDE.md → Merget mainiin keskitetysti), ei työsessiosta.

## G. Julkaisun jälkeen

- **G1. Tuotantotarkistus:** sivu aukeaa, se näkyy valikossa ja etusivulla, ehdotukset toimivat molempiin suuntiin ja sivukartta sisältää uuden osoitteen.
- **G2. Kirjaus:** päivitä projektin `claude/TILANNEKUVA.md` ja `claude/PAATOKSET.md` (mitä julkaistiin, mitkä kohdat jäivät auki). Kirjaa uudet opit tähän listaan ehdotuksena.
- **G3. Kysy Heikiltä:**
  - Tehdäänkö somenosto (IG-kysymyspankkiin tai Reels)?
  - Mainitaanko julkaisu Uutiset-osiossa, kun se on olemassa?
- **G4.** Siivoa julkaisuhaara.

---

## Julkaisutaulukko raporttiin (malli)

| Kohta | Tila | Huom |
|---|---|---|
| A1 Navigaatio | ✅ / ⏭ / ❓ | Kokoelmat-valikko, mobiili, /kokoelmat |
| A2 Etusivu | | |
| A3 Ristiinkytkennät | | |
| B1 Ehdotukset ulos | | esimerkki: … |
| B2 Ehdotukset sisään | | esimerkki: … |
| C1 SEO | | |
| C2 Jako | | |
| C4 Search Console | | seurattavat haut: … |
| D Analytiikka | | |
| E1 Tietomalli | | |
| F Esikatselutesti | | raportti: … |
| G Tuotantotarkistus | | |

✅ = tehty ja tarkistettu · ⏭ = ei koske (perustelu) · ❓ = odottaa Heikin päätöstä
