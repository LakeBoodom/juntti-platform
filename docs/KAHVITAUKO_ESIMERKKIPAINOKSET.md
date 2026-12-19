# Kahvitauko: kolme esimerkkipainosta

Tuotettu skriptillä `packages/kahvitauko/esimerkit/painokset.ts` (19.12.2026). Jokainen päivä ajettiin oikean uutisajon läpi muistivarastoon simuloidulla aamukellolla: ei tuotantokantaa, ei julkaisua, ei maksullisia kutsuja.

**Tärkeä rajaus:** maksullista koeajoa ei voitu tehdä, koska API-avainta ei voitu tallentaa tästä istunnosta. Uutiskysymysten mallivastaukset (Haikun generointi ja Sonnetin tarkistus) ovat siksi **käsin kirjoitettuja** ja merkitty niin. Kaikki muu on koodia: lähteiden vahvistus, rajaus, faktan ja pankkikysymyksen tarkistus, kansiviittaus, vastausvuodot, yhdistelmävalinta, sää, synttärit ja Järjestä.

Merkinnät: 🤖 automaatti (uutisajo) · ⚙️ ohjelmallinen (koodi + avoin data, ei mallia) · 📚 oma pankki (julkaistu kysymys sellaisenaan) · ✍️ käsityö · 📝 Coworkin luonnos.

Arvioidut mallikulut kolmelta päivältä: claude-haiku-5-5 0,0020 $, claude-sonnet-4-6 0,0081 $, yhteensä 0,0101 $.

## A. Keskiviikko 9.12.2026: Presidentti Riihimäellä

Uutisajo klo 05.05 (simuloitu kello). Automaatin valinta: **vaihto1**.

- Pankista ei löytynyt kelpaavaa Riihimäki-kysymystä: Cocks-kysymyksissä Riihimäki on oikea vastaus (juonto paljastaisi sen), muissa kaupunki mainitaan vain selityksessä. Siksi koukku tehtiin Wikipedian faktasta.
- Uutinen on tämän päivän ennalta ilmoitettu tapahtuma. Kaksi virallista ennakkotiedotetta (presidentin kanslia ja Riihimäen kaupunki 2.12.) riittävät uuden säännön mukaan, ja juonto on preesensissä.

### Kansi

> **PRESIDENTTI RIIHIMÄELLÄ**  
> Presidentti vierailee tänään Riihimäellä · _Tunnetko kaupungin?_  
> Nauha: **PÄIVÄNSANKARI 80 VUOTTA** · Tunnistatko, kuka juhlii tänään?  
> Laatta: **KUULUISA DEMO 1968** · Mitä Engelbart näytti maailmalle? · _Arvaatko?_  
> Laatta: **ENSIMMÄISET VALOT** · Liikennevalot täyttävät 158 vuotta  
> Myös: Eilinen pakkaslukema · Järjestä päivänsankarit

Kannen tapa: ✍️ käsityö (iltaluonnos); pääjuttu 🤖 uutisajon kansimuutos (mallin vastaus käsin kirjoitettu).

### Kysymykset

**1. Ajankohtaista: Riihimäki** · 🤖 automaatti (uutisajo)  
_Presidentti Stubb vierailee tänään Riihimäellä._  
Mikä valtakunnallinen museo sijaitsee Riihimäellä?  
A) Suomen rautatiemuseo · B) **Suomen lasimuseo** ✓ · C) Postimuseo · D) Metsämuseo Lusto  
Selitys: Riihimäellä toimii Suomen lasimuseo, joka kertoo lasinvalmistuksen, lasiteollisuuden ja lasitaiteen historiasta.  
Lähde: [Wikipedia: Suomen lasimuseo](https://fi.wikipedia.org/wiki/Suomen_lasimuseo)  
<sub>Uutisajo: koukku-kysymys. Mallin vastaus käsin kirjoitettu (ei API-avainta), kaikki tarkistukset koodia.</sub>

**2. Ajankohtaista: Sää 8.12.** · ⚙️ ohjelmallinen (koodi + avoin data)  
_Eilinen pakkaslukema_  
Millä paikkakunnalla mitattiin 8.12. Suomen alin lämpötila?  
A) Mäntsälä · B) **Savukoski** ✓ · C) Juva · D) Vaala  
Selitys: Suomen alin lämpötila 8.12. mitattiin paikkakunnalla Savukoski (Savukoski Tulppio): −17,6 °C. Lähde: Ilmatieteen laitoksen avoin data (CC BY 4.0).  
Lähde: [Ilmatieteen laitos](https://www.ilmatieteenlaitos.fi/havaintojen-lataus)  
<sub>Ilmatieteen laitoksen avoin data, koodin muodostama ja tarkistama. Automaatti ei suosittele vaihtoa (pisteet = kynnys), joten ihminen vie ehdotuksen.</sub>

**3. Päivän visa: Teknologian ensiaskeleet** · 📚 oma pankki  
_Joulutervehdys kulki kerran ensimmäisenä tekstiviestinä._  
Mitä maailman ensimmäisessä tekstiviestissä luki joulukuussa 1992?  
A) Hello World · B) Testing 123 · C) **Merry Christmas** ✓ · D) Happy New Year  
Selitys: Sema Groupin insinööri Neil Papworth lähetti viestin tietokoneelta 3.12.1992 Vodafonen verkossa Richard Jarvisin Orbitel 901 -puhelimeen.  
Lähde: [Tietoniekka: Teknologian ensiaskeleet](https://tietoniekka.fi/visa/teknologian-ensimmaiset-hetket-visa) · Jatko: Teknologian ensiaskeleet  
<sub>Päivän visa: pankista sellaisenaan, visa valittu käsin. Juonto käsityötä.</sub>

**4. Synttärit: Sonia Gandhi 80 v** · ⚙️ ohjelmallinen (koodi + avoin data)  
_Onnea päivänsankarille_  
Kuka heistä täyttää tänään 80 vuotta?  
A) Judi Dench · B) Jean-Claude Juncker · C) **Sonia Gandhi** ✓ · D) John Malkovich  
Selitys: Sonia Gandhi (intialainen poliitikko) syntyi 9.12.1946 ja täyttää 80 vuotta. Muut vaihtoehdot ovat syntyneet samana päivänä eri vuosina.  
Lähde: [Wikidata](https://www.wikidata.org/entity/Q163225)  
<sub>Wikidata + Wikipedian päiväsivu, tunnetuin päivänsankari. Ei mallia.</sub>

**5. Tänä päivänä: Liikennevalot** · ✍️ käsityö  
_Tänään 158 vuotta sitten syttyivät maailman ensimmäiset liikennevalot._  
Missä kaupungissa maailman ensimmäiset liikennevalot otettiin käyttöön?  
A) Pariisissa · B) **Lontoossa** ✓ · C) New Yorkissa · D) Berliinissä  
Selitys: Ensimmäinen liikennevalojen tapainen järjestelmä asennettiin Lontooseen Westminsterin palatsin viereen 9.12.1868.  
Lähde: [Wikipedia: Liikennevalo-ohjaus](https://fi.wikipedia.org/wiki/Liikennevalo-ohjaus)  
<sub>Aihe Wikipedian päiväsivulta, kysymys käsityötä. Lähteet: päiväsivu ja artikkeli.</sub>

**6. Tänä päivänä: Douglas Engelbart** · ✍️ käsityö  
_Tänään 58 vuotta sitten nähtiin kuuluisa tietokonedemo San Franciscossa._  
Minkä nykyäänkin tutun laitteen käyttöä Douglas Engelbart esitteli demossaan?  
A) Kosketusnäytön · B) Muistitikun · C) **Hiiren** ✓ · D) Älykaiuttimen  
Selitys: Engelbart esitteli 9.12.1968 hiiren käyttöä, videoneuvottelua ja hypertekstiä. Hänet tunnetaan tietokonehiiren kehittäjänä.  
Lähde: [Wikipedia: Douglas Engelbart](https://fi.wikipedia.org/wiki/Douglas_Engelbart)  
<sub>Aihe Wikipedian päiväsivulta, kysymys käsityötä. Lähteet: päiväsivu ja artikkeli.</sub>

**7. Pelimuoto: 9. joulukuuta syntyneet** · ⚙️ ohjelmallinen (koodi + avoin data)  
_Sama syntymäpäivä, eri vuosikymmenet._  
Järjestä vanhimmasta nuorimpaan  
1. Judi Dench (s. 1934) · 2. John Malkovich (s. 1953) · 3. Jean-Claude Juncker (s. 1954) · 4. Hikaru Nakamura (s. 1987)  
Lähde: [Wikipedia: 9. joulukuuta](https://fi.wikipedia.org/wiki/9._joulukuuta)  
<sub>Neljä päivän tunnetuinta syntynyttä (Wikidata). Ei mallia.</sub>

### Uutisajon ehdotukset ja tarkistukset

| Paikka | Aihe | Tila | Syy tai tarkistus |
|---|---|---|---|
| 1 | Riihimäki | valittu | Deterministinen OK, mallitarkistus: ajankohtainen OK, kysymys OK; tämän päivän ennakkotapahtuma |
| 2 | Sää 8.12. | ehdotus | Data laskettu uudelleen, oikea vastaus täsmää |

### Pelaa seuraavaksi (tulosnäkymä)

Pankkihaku aiheelle (riihimä): Käsipallon pääsarja – mestarit ja seurat. Visa, jossa on painokseen lainattu kysymys, järjestetään viimeiseksi, jottei sama kysymys toistu.
Pankin kelpaavat kysymykset aiheelle: ei yhtään (ks. huomiot).

### Kulut

| Malli | Vaihe | Syöte | Tuotos | Hinta |
|---|---|---|---|---|
| claude-haiku-5-5 | generointi | 1486 | 1693 | 0,0010 $ |
| claude-sonnet-4-6 | tarkistus | 1030 | 101 | 0,0046 $ |
| **yhteensä** | | | | **0,0056 $** |

Tokenit on laskettu oikeista kehotteista (ohje + aineisto, n. 2,8 merkkiä/token) ja vastauksen pituudesta; Haikun ajatteluun on varattu 1 500 tokenia. Arvio, ei laskutettu summa.

Painoksen deterministinen tarkistus: 0 virhettä.

## B. Keskiviikko 16.12.2026: G20 Miamissa

Uutisajo klo 05.05 (simuloitu kello). Automaatin valinta: **vaihto1**.

- Pankista löytyi Miami-aiheinen kysymys (Miami Vice), joka sopii 30–50-vuotiaille: malli valitsi pankkikysymyksen ja kirjoitti vain juonnon. Kysymys kopioitiin pankista koodilla sellaisenaan.
- Vaihtoehtona oli koukku Miamin nimen merkityksestä (Wikipedia). Molemmat kelpaisivat; pankki on halvempi ja jo kertaalleen tarkistettu.

### Kansi

> **G20 MIAMISSA**  
> Suomi mukana G20-kokouksessa Miamissa · _Muistatko 80-luvun?_  
> Nauha: **PÄIVÄNSANKARI 70 VUOTTA** · Tunnistatko valmentajalegendan?  
> Laatta: **ENSIMMÄINEN MOOTTORITIE** · Avattiin tänään 64 vuotta sitten · _Tiedätkö reitin?_  
> Laatta: **BOSTONIN KUTSUT 1773** · Mitä satamaan heitettiin?  
> Myös: Eilinen pakkaslukema · Järjestä päivänsankarit

Kannen tapa: ✍️ käsityö (iltaluonnos); pääjuttu 🤖 uutisajon kansimuutos (mallin vastaus käsin kirjoitettu).

### Kysymykset

**1. Ajankohtaista: Miami** · 🤖 automaatti (uutisajo)  
_Presidentti Stubb osallistui G20-huippukokoukseen Miamissa._  
Millainen lemmikki Miami Vicen Sonny Crockettilla oli?  
A) Papukaija · B) Iguaani · C) Kilpikonna · D) **Alligaattori** ✓  
Selitys: Alligaattorin nimi oli Elvis, ja se asui Crockettin kanssa purjeveneessä Miamin satamassa.  
Lähde: [Tasavallan presidentin kanslia](https://www.presidentti.fi/presidentti-stubb-g20-kokous-on-suomelle-vaikuttamisen-paikka/)  
<sub>Uutisajo: pankki-kysymys. Mallin vastaus käsin kirjoitettu (ei API-avainta), kaikki tarkistukset koodia.</sub>

**2. Ajankohtaista: Sää 15.12.** · ⚙️ ohjelmallinen (koodi + avoin data)  
_Eilinen pakkaslukema_  
Millä paikkakunnalla mitattiin 15.12. Suomen alin lämpötila?  
A) Korsnäs · B) Kotka · C) **Savukoski** ✓ · D) Seinäjoki  
Selitys: Suomen alin lämpötila 15.12. mitattiin paikkakunnalla Savukoski (Savukoski Tulppio): −33,3 °C. Lähde: Ilmatieteen laitoksen avoin data (CC BY 4.0).  
Lähde: [Ilmatieteen laitos](https://www.ilmatieteenlaitos.fi/havaintojen-lataus)  
<sub>Ilmatieteen laitoksen avoin data, koodin muodostama ja tarkistama. Automaatti ei suosittele vaihtoa (pisteet = kynnys), joten ihminen vie ehdotuksen.</sub>

**3. Päivän visa: Kekkosen Suomi** · 📚 oma pankki  
_Presidenttien kodit kiinnostavat aina._  
Mikä Urho Kekkosen koti Helsingissä avattiin museoksi vuonna 1987?  
A) **Tamminiemi** ✓ · B) Königstedt · C) Kesäranta · D) Mäntyniemi  
Selitys: Kekkonen asui Meilahden Tamminiemessä vuodesta 1956 kuolemaansa 1986 saakka. Huvila avattiin Urho Kekkosen museona joulukuussa 1987.  
Lähde: [Tietoniekka: Kekkosen Suomi](https://tietoniekka.fi/visa/kekkosen-suomi-kylma-sota-idansuhteet) · Jatko: Kekkosen Suomi  
<sub>Päivän visa: pankista sellaisenaan, visa valittu käsin. Juonto käsityötä.</sub>

**4. Synttärit: Hannu Jortikka 70 v** · ⚙️ ohjelmallinen (koodi + avoin data)  
_Onnea päivänsankarille_  
Kuka heistä täyttää tänään 70 vuotta?  
A) **Hannu Jortikka** ✓ · B) Liv Ullmann · C) Adam Riess · D) Silja Kosonen  
Selitys: Hannu Jortikka (suomalainen jääkiekkoilija ja jääkiekkovalmentaja) syntyi 16.12.1956 ja täyttää 70 vuotta. Muut vaihtoehdot ovat syntyneet samana päivänä eri vuosina.  
Lähde: [Wikidata](https://www.wikidata.org/entity/Q1388094)  
<sub>Wikidata + Wikipedian päiväsivu, tunnetuin päivänsankari. Ei mallia.</sub>

**5. Tänä päivänä: Bostonin kutsut** · ✍️ käsityö  
_Tänään 253 vuotta sitten Bostonin satamassa järjestettiin kuuluisat kutsut._  
Mitä kapinalliset heittivät mereen Bostonin satamassa vuonna 1773?  
A) Rommitynnyreitä · B) **Teelaatikoita** ✓ · C) Tupakkapaaleja · D) Suolasäkkejä  
Selitys: Intiaaneiksi naamioituneet bostonilaiset heittivät teelastin mereen vastalauseena Britannian veroille. Tapahtuma tunnetaan nimellä Bostonin teekutsut.  
Lähde: [Wikipedia: Bostonin teekutsut](https://fi.wikipedia.org/wiki/Bostonin_teekutsut)  
<sub>Aihe Wikipedian päiväsivulta, kysymys käsityötä. Lähteet: päiväsivu ja artikkeli.</sub>

**6. Tänä päivänä: Moottoritie** · ✍️ käsityö  
_Tänään 64 vuotta sitten avattiin Suomen ensimmäinen moottoritie._  
Minkä kaupunkien välille Suomen ensimmäinen moottoritie rakennettiin?  
A) Helsinki–Tampere · B) Turku–Naantali · C) Helsinki–Porvoo · D) **Helsinki–Espoo** ✓  
Selitys: Tarvontie avattiin 16.12.1962 Helsingin Munkkiniemen ja Espoon Gumbölen välille.  
Lähde: [Wikipedia: 16. joulukuuta](https://fi.wikipedia.org/wiki/16._joulukuuta)  
<sub>Aihe ja fakta Wikipedian päiväsivulta, kysymys käsityötä. Toinen lähde puuttuu (Wikipedia rajoitti hakuja): ihmisen tarkistettava.</sub>

**7. Pelimuoto: 16. joulukuuta syntyneet** · ⚙️ ohjelmallinen (koodi + avoin data)  
_Sama syntymäpäivä, eri vuosikymmenet._  
Järjestä vanhimmasta nuorimpaan  
1. Liv Ullmann (s. 1938) · 2. Benny Andersson (s. 1946) · 3. Adam Riess (s. 1969) · 4. Silja Kosonen (s. 2002)  
Lähde: [Wikipedia: 16. joulukuuta](https://fi.wikipedia.org/wiki/16._joulukuuta)  
<sub>Neljä päivän tunnetuinta syntynyttä (Wikidata). Ei mallia.</sub>

### Uutisajon ehdotukset ja tarkistukset

| Paikka | Aihe | Tila | Syy tai tarkistus |
|---|---|---|---|
| 1 | Miami | valittu | Deterministinen OK, mallitarkistus: ajankohtainen OK, kysymys OK |
| 2 | Sää 15.12. | ehdotus | Data laskettu uudelleen, oikea vastaus täsmää |

### Pelaa seuraavaksi (tulosnäkymä)

Aiheelle ei löytynyt omia visoja; tulosnäkymä tarjoaa kysymysten omat jatkot (Jatko-rivit yllä).
Pankin kelpaavat kysymykset aiheelle: "Millainen lemmikki Miami Vicen Sonny Crockettilla oli?".

### Kulut

| Malli | Vaihe | Syöte | Tuotos | Hinta |
|---|---|---|---|---|
| claude-haiku-5-5 | generointi | 1406 | 1619 | 0,0010 $ |
| claude-sonnet-4-6 | tarkistus | 816 | 68 | 0,0035 $ |
| **yhteensä** | | | | **0,0045 $** |

Tokenit on laskettu oikeista kehotteista (ohje + aineisto, n. 2,8 merkkiä/token) ja vastauksen pituudesta; Haikun ajatteluun on varattu 1 500 tokenia. Arvio, ei laskutettu summa.

Painoksen deterministinen tarkistus: 0 virhettä.

## C. Lauantai 19.12.2026: Joulutervehdykset Mäntyniemessä

Uutisajo klo 05.05 (simuloitu kello). Automaatin valinta: **alkuperainen**.

- Ainoa löydetty lähde on presidentin kanslia (uutinen 18.12. ja ohjelmatiedote 15.12. ovat samaa alkuperää). Kahden riippumattoman lähteen sääntö hylkää aiheen ennen mallikutsua, joten se ei maksa mitään ja paikalle jää varakysymys.
- Pankin Mäntyniemi-kysymys ei kelpaisi joka tapauksessa: siinä Mäntyniemi on oikea vastaus, jonka juonto paljastaisi.

### Kansi

> **SORMUS 25 VUOTTA**  
> Sormuksen ritarit tuli teattereihin 2001 · _Muistatko ohjaajan?_  
> Nauha: **MÄKIVIIKONLOPPU ENGELBERGISSÄ** · Maailmancup jatkuu tänään Sveitsin Alpeilla  
> Laatta: **PITKÄMÄKI 44** · Keihään maailmanmestari juhlii tänään · _Muistatko kisat?_  
> Laatta: **DICKENS 183 V** · Joulukertomus ilmestyi tänään vuonna 1843 · _Tunnetko saiturin?_  
> Myös: KalPa kohtaa Tapparan · Apollo 17 palasi 54 v sitten · Kumpi on vanhempi?

Kannen tapa: 📝 Coworkin luonnos.

### Kysymykset

**1. Ajankohtaista: Mäkihyppy** · 📝 Coworkin luonnos  
_Mäkihypyn maailmancup jatkuu tänään Sveitsin Engelbergissä._  
Kuka suomalainen mäkihyppääjä voitti kolme olympiakultaa Calgaryssa 1988?  
A) Janne Ahonen · B) Toni Nieminen · C) **Matti Nykänen** ✓ · D) Jari Puikkonen  
Selitys: Nykänen voitti Calgaryssa sekä normaali- että suurmäen henkilökohtaisen kilpailun ja lisäksi joukkuekilpailun.  
Lähde: [Wikipedia: Matti Nykänen](https://fi.wikipedia.org/wiki/Matti_Nyk%C3%A4nen)  
<sub>Coworkin luonnos tuotantokannasta (tila luonnos, ei tarkistettu)</sub>

**2. Ajankohtaista: Sää 18.12.** · ⚙️ ohjelmallinen (koodi + avoin data)  
_Eilinen pakkaslukema_  
Millä paikkakunnalla mitattiin 18.12. Suomen alin lämpötila?  
A) Luhanka · B) Salo · C) Seinäjoki · D) **Kittilä** ✓  
Selitys: Suomen alin lämpötila 18.12. mitattiin paikkakunnalla Kittilä (Kittilä Lompolonvuoma): −20,9 °C. Lähde: Ilmatieteen laitoksen avoin data (CC BY 4.0).  
Lähde: [Ilmatieteen laitos](https://www.ilmatieteenlaitos.fi/havaintojen-lataus)  
<sub>Ilmatieteen laitoksen avoin data, koodin muodostama ja tarkistama. Automaatti ei suosittele vaihtoa (pisteet = kynnys), joten ihminen vie ehdotuksen.</sub>

**3. Päivän visa: Taru sormusten herrasta** · 📝 Coworkin luonnos  
_Tänään 25 vuotta sitten Sormuksen ritarit tuli elokuvateattereihin._  
Kuka ohjasi Taru sormusten herrasta -elokuvatrilogian?  
A) Guillermo del Toro · B) Ridley Scott · C) Steven Spielberg · D) **Peter Jackson** ✓  
Selitys: Uusiseelantilainen Peter Jackson ohjasi koko trilogian, ja se kuvattiin Uudessa-Seelannissa.  
Lähde: [Wikipedia: Sormuksen ritarit](https://fi.wikipedia.org/wiki/Taru_sormusten_herrasta:_Sormuksen_ritarit_(elokuva)) · Jatko: Taru sormusten herrasta -visa  
<sub>Coworkin luonnos tuotantokannasta (tila luonnos, ei tarkistettu)</sub>

**4. Synttärit: Tero Pitkämäki** · 📝 Coworkin luonnos  
_Keihäänheittäjä Tero Pitkämäki täyttää tänään 44 vuotta._  
Missä maassa Tero Pitkämäki voitti keihäänheiton maailmanmestaruuden?  
A) Saksa · B) Etelä-Korea · C) Yhdysvallat · D) **Japani** ✓  
Selitys: Pitkämäki voitti MM-kultaa Osakassa 2007 tuloksella 90,33. Vuotta myöhemmin hän heitti olympiapronssia Pekingissä.  
Lähde: [Wikipedia: Tero Pitkämäki](https://fi.wikipedia.org/wiki/Tero_Pitk%C3%A4m%C3%A4ki) · Jatko: Pitkämäki-visa  
<sub>Coworkin luonnos tuotantokannasta (tila luonnos, ei tarkistettu)</sub>

**5. Tänä päivänä: Joulukertomus** · 📝 Coworkin luonnos  
_Tänään 183 vuotta sitten Charles Dickensin Joulukertomus ilmestyi._  
Mikä on Joulukertomuksen rahaa rakastavan päähenkilön nimi?  
A) **Ebenezer Scrooge** ✓ · B) Oliver Twist · C) David Copperfield · D) Nicholas Nickleby  
Selitys: Jouluaattona häntä käyvät tapaamassa entisen liikekumppanin Jacob Marleyn haamu ja kolme joulun henkeä. Lopulta hän päättää korjata vääryytensä.  
Lähde: [Wikipedia: Joulukertomus](https://fi.wikipedia.org/wiki/Joulukertomus)  
<sub>Coworkin luonnos tuotantokannasta (tila luonnos, ei tarkistettu)</sub>

**6. Tänä päivänä: Apollo 17** · 📝 Coworkin luonnos  
_Tänään 54 vuotta sitten Apollo 17 palasi Maahan viimeiseltä kuulennolta._  
Minä vuonna ihminen astui ensimmäisen kerran Kuun pinnalle?  
A) 1965 · B) 1972 · C) **1969** ✓ · D) 1975  
Selitys: Apollo 11 laskeutui Kuuhun heinäkuussa 1969, ja Neil Armstrong astui pinnalle ensimmäisenä. Apollo 17 on yhä viimeisin Kuuhun laskeutunut miehitetty lento.  
Lähde: [Wikipedia: Apollo 11](https://fi.wikipedia.org/wiki/Apollo_11)  
<sub>Coworkin luonnos tuotantokannasta (tila luonnos, ei tarkistettu)</sub>

**7. Pelimuoto: 19. joulukuuta syntyneet** · 📝 Coworkin luonnos  
_Kaksi tähteä, sama syntymäpäivä: 19. joulukuuta._  
Kumpi on syntynyt aiemmin?  
Edith Piaf (s. 1915) vai Ansa Ikonen (s. 1913): oikein **Ansa Ikonen**  
Lähde: [Wikipedia: 19. joulukuuta](https://fi.wikipedia.org/wiki/19._joulukuuta)  
<sub>Coworkin luonnos tuotantokannasta (tila luonnos, ei tarkistettu)</sub>

### Uutisajon ehdotukset ja tarkistukset

| Paikka | Aihe | Tila | Syy tai tarkistus |
|---|---|---|---|
| 1 | Joulutervehdykset saapuivat Mäntyniemeen | hylatty | Vain yksi riippumaton lähde (sama tiedote useassa osoitteessa) |
| 2 | Sää 18.12. | ehdotus | Data laskettu uudelleen, oikea vastaus täsmää |

### Pelaa seuraavaksi (tulosnäkymä)

Aiheelle ei löytynyt omia visoja; tulosnäkymä tarjoaa kysymysten omat jatkot (Jatko-rivit yllä).
Pankin kelpaavat kysymykset aiheelle: ei yhtään (ks. huomiot).

### Kulut

Ei mallikutsuja: 0 $.

Painoksen deterministinen tarkistus: 0 virhettä.

