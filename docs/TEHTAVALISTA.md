# Tietoniekka: avoimet tehtävät

Lyhyt lista sovituista, vielä tekemättömistä töistä. Merkitse päivä ja kuka päätti. Valmis tehtävä poistetaan
listalta, kun muutos on tuotannossa.

## Avoimet

- **Mikä maa? 2.0** (Heikki 17.12.2026, seuraava karttapelitehtävä Karttapelit 2.4:n jälkeen). Siluetti näkyy alussa ja
  hubin kortissa sekä nostossa. 3 arvausta, 1000 pistettä, −150 per väärä arvaus. Väärän arvauksen jälkeen etäisyys ja
  suunta. Maksulliset valinnaiset vihjeet, jotka eivät kuluta arvausta. Maanosavalinta pysyy. UX yhtenäinen Kelikamera
  1.6:n kanssa. Myöhemmin rakenteinen maadata (vihjeet kentistä, ei käsin kirjoitettuina).

- **Lyhyemmät aluereitit karttapeleihin?** (päätös Heikillä, 17.12.2026). Pienissä maakunnissa (Kymenlaakso, Kainuu,
  Etelä-Karjala, Kanta-Häme, Keski-Pohjanmaa, Päijät-Häme) ja Osavaltionaapurien Koillisessa 8 paikan reitti ei mahdu
  alueen sisään, joten reitti kulkee naapurialueen kautta. Lyhyempi reitti (esim. 5–6 paikkaa) vaatisi: pisteytyksen
  suhteuttamisen välien määrään (nyt maksimi 70 p, `KL_YHTEYKSIA` ~15 kohdassa), tekstien lukujen (Kuusi välimaata,
  n/7 rajaa) tulemisen datasta, tilastojen vertailukelpoisuuden ja jakokuvan/tekstien tarkistuksen.

- **Lyhytlinkki jakoon** (myöhemmin, 17.12.2026). `tietoniekka.fi/j/Ab3kP7` → taulu (tunnus → peli + haastetunniste +
  valinnainen tulos). Nykyiset `h1…`/`m1…`-tunnisteet toimivat ilman kantaa; lyhytlinkki tarvitaan vasta, jos osoitteen
  pituus haittaa tai jakojen osumia halutaan mitata palvelimella.

- **Kelikameran paikkakuvaukset loppuihin 39 kameraan** (Heikki 16.12.2026). Tulosnäkymän kuvaus
  (`kelikamera_kohteet.kuvaus`) kirjoitetaan kiinnostavaksi, lähteestä tarkistetuksi paikalliseksi tiedoksi (malli:
  Keilaniemi, Forssa, Napapiiri, Kallansillat, Kirjalansalmi, tehty 16.12.). Takaraja: viimeistään viikkoa ennen kameran
  julkaisupäivää, mieluiten kuukausi kerrallaan. Kuvaus saa mainita kunnan; vihjeiden sääntö ei koske sitä.
  - Tammikuu (valmis viim. 29.12.): 5.1. Vihantasalmi (Mäntyharju), 7.1. Kotka, 12.1. Savonlinna (Olavinlinna),
    14.1. Tampere (Rantaväylä), 19.1. Ruoholahti (Helsinki), 21.1. Raippaluoto (Mustasaari), 26.1. Savonranta,
    28.1. Himos (Jämsä)
  - Helmikuu (valmis viim. 26.1.): 2.2. Ruka (Kuusamo), 4.2. Saarikoski (Enontekiö), 9.2. Marttila, 11.2. Puijo (Kuopio),
    16.2. Kilpisjärvi/Saana, 18.2. Vuokatti (Sotkamo), 23.2. Ristiina (Mikkeli), 25.2. Utsjoki
  - Maaliskuu (valmis viim. 23.2.): 2.3. Hämeenlinna, 4.3. Savonlinna (tuomiokirkko), 9.3. Santalahti (Tampere),
    11.3. Kelottijärvi (Enontekiö), 16.3. Lappeenranta, 18.3. Oulunsalo (lauttaranta), 23.3. Lentoasema (Vantaa),
    25.3. Kilpisjärvi, 30.3. Raisio
  - Huhtikuu (valmis viim. 25.3.): 1.4. Huikun silta (Oulu), 6.4. Ylläs (Kolari), 8.4. Vihti, 13.4. Äkäslompolo (Kolari),
    15.4. Riihimäki, 20.4. Vekaransalmi (Sulkava), 22.4. Salo, 27.4. Nuorgam (Utsjoki), 29.4. Jumalniemi (Kotka)
  - Toukokuu (valmis viim. 27.4.): 4.5. Muonio, 6.5. Porttipuisto (Vantaa), 11.5. Rantatunneli (Tampere),
    13.5. Saariselkä (Inari), 18.5. Turku

- **Henkilöhaasteen tulostarkistus** (Heikki 16.12.2026). `apps/tietoniekka/scripts/tulos-tarkistus.cjs` ei pääse
  henkilöhaasteen pilottivisan (esim. `/visa/aleksander-barkov-nhl-suomalainen`) läpi: aloitusnappia ei löydy
  (valitsin `.tng-herobtn, .tng-start-btn, .vv-btn`), ja ajo kaatuu aikakatkaisuun sekä tuotannossa että esikatselussa.
  Korjataan skripti tunnistamaan henkilöhaasteen aloitus ja vanha tulosnäkymä, ja lisätään pilottivisa sen oletuspolkuihin.

## Odottaa dataa

- **Suositukset 1.2:n jatkokehitys** (Heikki 16.12.2026: ei toteuteta vielä, kerätään ensin käyttökokemuksia ja dataa).
  Kohteet: `docs/SUOSITUKSET_1_2.md` → Jatkokehitys.
