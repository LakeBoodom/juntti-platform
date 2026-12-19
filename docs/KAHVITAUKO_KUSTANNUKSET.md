# Kahvitauko: uutistuotannon kustannusrakenne ja toistuvat tekoälykulut

Selvitys 19.12.2026, Heikin tilauksesta. Tavoite: Kahvitauon uutistuotannon jatkuva tekoälykulu enintään noin 1 $ kuukaudessa
nykyisillä kävijämäärillä. Faktantarkistus, lähteiden jäljitettävyys ja varapainos säilyvät, eikä tarkistuksen laadusta tingitä.

Maksullisia ajoja ei ole tehty, eikä tuotantoon ole tehty muutoksia. Tuotantokannasta on luettu ajastukset ja IG-julkaisujen määrät.

## 1. Lyhyesti

- **Kulu ei riipu kävijämäärästä.** Painos tehdään kerran päivässä kaikille, joten kävijämäärän kasvu ei lisää tekoälykulua.
- **Ylivoimaisesti suurin säästö syntyy siitä, ettei malli hae verkosta.** Alkuperäinen arvio oli noin 6,4 $/kk, ja siitä
  suurin osa oli mallin verkkohakuja sekä hakutulosten pitkää syötettä. Kun uutiset kerää ja karsii tavallinen ohjelmakoodi
  RSS-syötteistä ja avoimesta datasta, malli saa valmiiksi rajatun aineiston.
- **Suositus (vaihtoehdot 1 + 2 + 3b):** koodi kerää ja karsii; Haiku 5.5 kirjoittaa kysymysehdotukset; Sonnet 4.6
  tarkistaa ne erillisessä kutsussa. Arvio on **0,52 $/kk (6,2 $/v)**, ja varmuuskertoimen 1,3 kanssa 0,67 $/kk.
- **Painos syntyy tarvittaessa ilman yhtään maksullista kutsua** (vaihtoehto 6). Silloin käytetään varapainosta ja
  ohjelmallisia kysymyksiä (sää, tulokset, syntymäpäivät, vuosipäivät). Tämä on myös automaattinen tila, kun kuukausikatto täyttyy.
- **Claude-tilauksen ajastettua tehtävää en suosittele julkaisuun** (vaihtoehto 5). Se ei näy API-laskulla, mutta ehdot ovat
  epäselvät valvomattomalle kaupalliselle käytölle, palvelulla ei ole SLA:ta ja ajo epäonnistuu käyttörajaan. Näin kävi
  Hilma-seurannalle 7.12.
- **Muut Tietoniekan automaatiot eivät tällä hetkellä tee jatkuvia tekoälykutsuja.** Instagram-ajastimen fanitasojen täyttö
  pysäytettiin mainissa 18.12. Koko kuva on luvussa 6.

## 2. Kustannusvertailu

Hinnat ovat Anthropicin hinnaston mukaiset, tarkistettu 19.12.2026. Laskelma on koodina tiedostossa
`packages/kahvitauko/kustannukset.ts`, ja testi varmistaa, että suositus alittaa 1 $/kk varmuuskertoimen kanssa.

Laskelma koskee päivän kahta ajankohtaista paikkaa. Kuukaudessa on 30,4 päivää. Tokenimäärät perustuvat nykyisiin ohjeisiin
(`toimitus/malli.ts`) ja ehdokkaan kokoon: otsikko, oma kuvaus ja kaksi lyhyttä vahvistavaa kohtaa. Ne täsmennetään
ensimmäisessä hyväksytyssä ajossa.

| | Vaihtoehto | $/päivä | $/kk | $/vuosi | $/kk (×1,3 varalla) | $/v (×1,3) |
|---|---|---:|---:|---:|---:|---:|
| 0 | Alkuperäinen: malli hakee uutiset verkosta (Sonnet 4.6 + 6 hakua) | 0,210 | 6,39 | 76,65 | 8,30 | 99,65 |
| 1+2 | RSS ja avoin data, koodi kerää ja karsii; 2 × (generointi + tarkistus), Sonnet 4.6 | 0,038 | 1,14 | 13,72 | 1,49 | 17,84 |
| 3a | Yksi generointikutsu molemmille paikoille + erillinen tarkistus, Sonnet 4.6 | 0,034 | 1,03 | 12,37 | 1,34 | 16,09 |
| **3b** | **Kuten 3a, mutta generointi Haiku 5.5; tarkistus Sonnet 4.6** | **0,017** | **0,52** | **6,20** | **0,67** | **8,07** |
| 3c | Kuten 3b eräajona (50 % alennus) | 0,009 | 0,26 | 3,14 | 0,34 | 4,08 |
| 4 | Ohjelmalliset kysymykset (sää, tulokset, syntymäpäivät, kalenteri) | 0 | 0 | 0 | 0 | 0 |
| 5 | Claude-tilauksen ajastettu tehtävä kirjoittaa luonnokset | 0 API | 0 API | 0 API | kiintiö | kiintiö |
| 6 | Painos kokonaan ilman tekoälyä | 0 | 0 | 0 | 0 | 0 |

Huomiot:

- **Haikun hinta on noin 1/30 Sonnet 4.6:n hinnasta.** Siksi generoinnin siirto Haikulle puolittaa päiväkulun, vaikka
  tarkistus pysyy Sonnetilla. Mukana on reilu varaus Haikun ajattelutokeneille (3 000 tuotostokenia).
- **Kutsujen yhdistäminen (3a) säästää vain vähän**, noin 0,1 $/kk. Nykyinen rakenne, jossa jokaisella paikalla on oma
  generointi ja tarkistus, Haiku generoi ja Sonnet tarkistaa, maksaa noin 0,58 $/kk. Yhdistämistä ei siis tarvita
  tavoitteeseen pääsemiseksi.
- **Eräajon (3c) tulos tulee tavallisesti alle tunnissa, mutta enimmäisaika on 24 tuntia.** Se sopii, jos ajo käynnistetään
  jo yöllä ja varapainos on valmiina. En ota sitä käyttöön ensimmäiseksi, koska aamun aikataulu on tiukka (sulku 05:00, valinta 06:00).
- **Mallin vaihto on tuotepäätös.** CLAUDE.md lukitsee Tietoniekan mallin (`claude-sonnet-4-6`). Vaihtoehto 3b vaatii
  Heikin päätöksen käyttää Haikua generointiin. Tarkistus pysyy lukitulla mallilla.
- **Pilotin 14 päivää** maksaa suosituksella noin 0,25–0,30 $.

## 3. Vaihtoehdot yksitellen

### 1. Maksulliset verkkohaut korvataan RSS:llä, tiedotteilla ja avoimilla rajapinnoilla

Toteutettavissa. Käyttöehdot tarkistettiin hakukoneen kautta virallisilta sivuilta. Tämän ympäristön verkko ei päästänyt
avaamaan sivuja suoraan, joten kaksi kohtaa kannattaa vahvistaa sähköpostilla ennen käyttöä (merkitty alle).

| Lähde | Käyttö Kahvitauossa | Ehdot | Arvio |
|---|---|---|---|
| Ilmatieteen laitos, avoin data (WFS) | sää: eilisen ääriarvot | CC BY 4.0, kaupallinen käyttö sallittu; lähdemaininta | **Sopii** |
| Wikidata (SPARQL) | syntymäpäivät, vuosipäivät | CC0; User-Agent pakollinen | **Sopii** |
| Wikipedia (onthisday, artikkelit) | vuosipäivien ja syntymäaikojen toinen lähde | faktat omin sanoin + linkki; User-Agent pakollinen | **Sopii ehdoin** |
| Tilastokeskus (PxWeb), EKP, Fintraffic Digitraffic | lukukysymykset (tilastot, kurssit, liikenne) | CC BY 4.0 / vapaa käyttö; lähdemaininta | **Sopii** |
| Valtioneuvosto ja ministeriöt (tiedotteet, RSS) | uutisten ensisijainen lähde | lähde mainittava; "kaupallisesta käytöstä sovittava erikseen" | **Sopii ehdoin**: faktat omin sanoin; vahvistus sähköpostilla (info.vnk@gov.fi) |
| Yle Uutiset RSS | aiheiden löytäminen ja ristiintarkistus | otsikoita ei mainos- tai maksullisiin palveluihin, ei kopiointia, ei kuvia; linkki suoraan juttuun | **Sopii ehdoin**: vain aiheen löytämiseen, kysymys omin sanoin; vahvistus Yleltä (yleisradio@yle.fi) |
| Liiga, Veikkausliiga, NHL | urheilutulokset | ei virallista avointa rajapintaa; NHL vain ei-kaupalliseen käyttöön | **Ei sovi** automaatioon |
| football-data.org | jalkapallotulokset | ilmaistaso, kaupallinen käyttö epäselvä | Vasta kirjallisella luvalla |
| STT, Google News, HS/IS/IL/MTV RSS | — | maksullinen tai vain henkilökohtaiseen käyttöön | **Ei sovi** |

Urheilutuloksille ei siis löytynyt puhdasta ilmaista virallista rajapintaa. Urheilukysymykset tehdään järjestäjien omista
tiedotteista (kaksi lähdettä kuten nyt), tai urheilu jää pois automaattisesta painoksesta, kunnes lupa on saatu.

### 2. Kerääminen, esikarsinta ja päällekkäisyyksien poisto tavallisella koodilla

Toteutettavissa, ja suurin osa on jo valmiina: aiheiden rajaus (`rajaus.ts`), kahden riippumattoman lähteen vahvistus
(`vahvistus.ts`) ja ajan, tuoreuden ja toistojen tarkistukset (`tarkistus.ts`) toimivat ennen mallikutsuja. Lisättävää on:

- lähdeadapterit hyväksytyille lähteille (RSS ja rajapinnat → ehdokas)
- samaa aihetta käsittelevien juttujen yhdistäminen yhdeksi ehdokkaaksi (sama alkuperä = yksi lähde, kuten nyt)

Tähän ei tarvita mallia.

### 3. Yksi rajattu tekoälykutsu päivässä valmiista aineistosta; edullisempi malli

Toteutettavissa. Vähimmäismäärä on kaksi kutsua: generointi ja siitä **erillinen** tarkistus. Tarkistusta ei yhdistetä
generointiin, koska silloin malli tarkistaisi oman työnsä. Tämä on laatuvaatimus, ei kustannuskysymys.

- **Generointiin sopii Haiku 5.5.** Sen virheet jäävät kiinni deterministisiin tarkistuksiin (oikea vastaus vs. lähteiden
  arvo, vastausvuodot, pituudet) ja erilliseen tarkistukseen.
- **Tarkistus pysyy Sonnet 4.6:lla.** Tarkistuksen mallia ei halvenneta.
- **Sonnet 5.5 ei tuo varmaa säästöä tarkistukseen.** Sen tokenihinta on matalampi, mutta se ajattelee oletuksena, ja
  ajattelu laskutetaan tuotoksena. Ajattelun voi rajata, mutta silloin tarkistuksen laatu pitää mitata uudelleen.
  Sonnet 4.6 on tähän tehtävään ennustettava ja jo käytössä.

### 4. Ohjelmallisesti muodostetut ajankohtaiset kysymykset

Toteutettu ja testattu: `packages/kahvitauko/toimitus/ohjelmalliset.ts`. Moduuli ei hae vielä verkosta, sillä
hakuadapterit lisätään lähteiden hyväksynnän jälkeen.

- **Sää:** "Millä paikkakunnalla mitattiin eilen Suomen alin lämpötila?" Kysymys syntyy vain, kun ero toiseksi alimpaan on
  vähintään 0,5 °C ja harhautuksiin vähintään 3 °C.
- **Syntymäpäivä:** "Kuka heistä täyttää tänään 60 vuotta?" Jokaisella vaihtoehdon henkilöllä on oltava kaksi lähdettä, ja
  harhautusten on oltava selvästi eri ikäisiä. Syntymäpäiviä ei koskaan keksitä.
- **Tulos:** "Miten päättyi ottelu A–B?" Kysymys vaatii kaksi lähdettä, joista yksi virallinen tulospalvelu.
- **Vuosipäivä:** "Minä vuonna …?" Kysymysteksti on toimituksen hyväksymä, ja vuodet lasketaan koodilla.

Tarkistus (`tarkistaOhjelmallinen`) laskee oikean vastauksen datasta uudelleen eikä luota generaattoriin. Jos data ei riitä
yksiselitteiseen kysymykseen, kysymystä ei tehdä, ja paikalle jää varapainoksen kysymys.

**Avoin linjaus:** sääkysymyksellä on vain yksi lähde, Ilmatieteen laitos. Nykyinen sääntö vaatii kaksi riippumatonta
lähdettä, ja se on kirjoitettu uutisille. Ehdotan, että virallisen mittausaineiston yksi ensisijainen lähde riittää, kun
arvo lasketaan rajapinnan raakadatasta uudelleen tarkistuksessa. En muuttanut sääntöä: se on Heikin päätös.

### 5. Claude-tilaus ja ajastetut tehtävät ilman API-laskutusta

**Teknisesti mahdollista, julkaisuun ei suositeltavaa.** Lähteenä Anthropicin viralliset sivut, luettu 19.12.

- **Käyttökiintiö:** ajastetut tehtävät kuluttavat tilauksen käyttökiintiötä samalla tavalla kuin muu käyttö. Kun raja
  tulee vastaan, ajo hylätään (Hilma-seuranta 7.12: usage limit reached). Automaattista uusintaa ei ole.
- **Luotettavuus:** palvelu on esikatseluvaiheessa ilman SLA:ta, ja tasatunnin ajo voi alkaa minuutteja myöhässä.
- **Ehdot:** kuluttajaehdot kieltävät automaattisen käytön "except when you are accessing our Services via an Anthropic API
  Key". Ajastettuja tehtäviä ei nimetä ehdoissa sallituksi poikkeukseksi. Agent SDK:n ohje kieltää tilauskirjautumisen
  käytön kolmannen osapuolen tuotteissa ilman lupaa.

Hyvä ja turvallinen käyttö tilaukselle on se, mitä Cowork tekee nyt: **luonnosten kirjoittaminen etukäteen ihmisen
tarkistettaviksi** (Päivän visa 2.0 -luonnokset, laatuauditit). Aamun valvomaton julkaisuketju kannattaa pitää API-avaimella,
jonka kulu on tällä rakenteella alle 1 $/kk.

### 6. Koko painos ilman maksullista tekoälykutsua

**Mahdollista jo nyt.** Varapainos (Päivän visa 2.0, Coworkin luonnokset ja kysymyspankki) on painos, jossa ei ole
mallikutsuja. Ohjelmalliset kysymykset tuovat siihen ajankohtaisuutta ilman tekoälyä. Painos tehdään ilman tekoälyä, kun:

1. uutisajon kytkin on pois päältä (oletus)
2. kuukausi- tai päiväkatto on täynnä: ajo kieltäytyy ja kirjaa pysäytyksen
3. ajo epäonnistuu tai mikään ehdotus ei läpäise tarkistusta.

## 4. Faktantarkistus, jäljitettävyys ja varapainos säilyvät ennallaan

- **Rajaus ja vahvistus:** aiherajaus ja kahden riippumattoman lähteen vahvistus (toinen ensisijainen) tehdään ennen yhtään
  mallikutsua.
- **Deterministiset tarkistukset:** oikea vastaus verrataan lähteiden arvoon; väärät vaihtoehdot, aika, tuoreus,
  aihetoistot ja vastausvuodot tarkistetaan kaikissa aloitusjärjestyksissä.
- **Erillinen mallitarkistus** tehdään eri ohjeella ja Sonnet 4.6:lla.
- **Jäljitettävyys:** jokaisen ehdotuksen lähteet, vahvistavat kohdat, mallin nimi, tokenit ja hinta kirjataan
  (`kahvitauko_ajot`, `kahvitauko_ehdotukset`).
- **Varapainos:** malli ei koskaan muuta päivää itse, vaan ehdotus siirtyy päivään vain adminin "Vie ehdotus" -toiminnolla.

## 5. Mitä muutin (maksutonta, testattu)

- **`kulut.ts`:**
  - useamman mallin hinnasto (Sonnet 4.6, Sonnet 5.5, Haiku 5.5) ja eräajon alennus
  - kulukatto kiristetty: ajo 0,25 $, päivä 0,25 $, **kuukausi 1,00 $** (uusi), pilotti 1,00 $
  - enintään 4 mallikutsua ajossa, 0 mallin verkkohakua
- **`toimitus/ajo.ts`:**
  - kuukausikatto tarkistetaan ennen jokaista kutsua
  - enintään **yksi generoitava ehdokas paikkaa kohden**, parhaiten pisteytetty ensin
  - kutsun kuluarvio on nyt yläraja (`max_tokens`), joten toteutunut kulu ei voi ylittää kattoa yllättävän kalliin kutsun verran
- **`toimitus/varasto.ts`:** kuukauden kulut sekä muisti- että Supabase-toteutukseen.
- **Admin, Kahvitauko → Kulut:** kuukausimittari kuluvan kuukauden kulusta katon rinnalle.
- **Uudet moduulit:** `kustannukset.ts` (vertailu koodina) ja `toimitus/ohjelmalliset.ts` (luku 3.4).
- **Testit:** 9 uutta (kuukausikatto, ehdokasraja, kustannusraja, eräajo, kaikki neljä generaattoria ja tarkistuksen
  väärennöksen tunnistus).

## 6. Kaikki toistuvat tekoälykulut (tilanne 19.12.2026)

| Automaatio | Tekoälyä? | Kulu | Tila |
|---|---|---|---|
| Instagram-ajastin (`ig-julkaisu`, 10 min välein) | Ei enää | 0 $ | Fanitasojen automaattinen täyttö pysäytettiin mainissa 18.12. klo 22.06 (commit 541ef7f1). Ajastimen vastaukset 19.12. eivät sisällä fanitasoja, ja 3 tänään julkaistua visaa on ilman tasoja, mikä on uuden linjauksen mukaista (tasot tehdään adminissa käsin). Ennen korjausta kulu oli pieni (noin 0,002 $ per visa), mutta riski oli silmukka: jos sama visa hylättiin toistuvasti, kutsuja olisi voinut tulla 144 ajoa × 6 kutsua päivässä, noin 3 $/vrk. |
| Instagram-suunnitelman tekstit (adminin Instagram-sivu) | Kyllä, kun sivu avataan ja suunnitelmaan tulee uusia julkaisuja | Viimeisen 30 päivän aikana 0 uutta julkaisua → 0 $ | Käynnistyy käyttäjän toimesta, ei ajastettu. |
| Päivän visa 1.0 -täyttö (`paivan-visa-taytto`) | Ei (tietokantafunktio) | 0 $ | — |
| `quiz-suosio-paivitys`, `suositut-7pv`, `indexnow-paivittain`, `weekly-db-backup` | Ei | 0 $ | — |
| Vercel-ajastukset: Kelikamera, Älypelien avaus | Ei | 0 $ | — |
| Julkiset sivut (Tietoniekka, Juntti, Synttärit) | Ei | 0 $ | Ei tekoälykutsuja ajossa. |
| Adminin käsityökalut (visan luonti, julkkikset, somepostit, kalenteri) | Kyllä, vain painettaessa | käytön mukaan | Ei toistuva. |
| Kahvitauon uutisajo | Ei vielä | 0 $ (suunnitelma alle 1 $/kk) | Kytkin pois, maksullista ajoa ei hyväksytty. |
| Claude-tilauksen ajastetut tehtävät (Tietoniekan laatuauditit ja oppimiskatsaus la, faktojen vuosipäivitys, Ootkon viikkokatsaus) | Kyllä | Ei API-laskua; kuluttaa tilauksen kiintiötä | Samassa kiintiössä myös muut kuin Tietoniekan tehtävät (puolustusalan ja Nordic Compass -katsaukset). Coworkin paikallisia ajastuksia en näe tästä istunnosta. |

**API-kulujen jatkuva taso on tällä hetkellä käytännössä 0 $.** Toteutunutta laskua en näe tästä ympäristöstä (Anthropic
Console). Jos laskulla näkyy joulukuussa kuluja, ne ovat todennäköisesti fanitasojen täytöstä ennen 18.12. tai adminin
käsityökaluista.

## 7. Heikin päätettävät asiat

1. Saako generointi käyttää Haiku 5.5:tä, kun tarkistus pysyy Sonnet 4.6:lla? Tämä on CLAUDE.md:n mallilukon poikkeus.
2. Riittääkö sääkysymykselle yksi virallinen mittauslähde, kun arvo lasketaan tarkistuksessa raakadatasta uudelleen?
3. Lähetetäänkö käyttöehtojen vahvistuspyyntö valtioneuvoston kanslialle ja Ylelle? Kirjoitan viestit valmiiksi.
4. Ensimmäinen maksullinen ajo tallennetulla aineistolla katolla 0,25 $, jotta tokenimäärät mitataan oikeasta mallista.
