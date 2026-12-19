# Kahvitauko 1.1: ensimmäinen raportti (18.12.2026)

Kaikki tässä raportissa on tehty esikatselu- ja testiympäristössä. Mainiin ei ole yhdistetty mitään. Tuotantokantaan ei ole kirjoitettu: siitä on vain luettu kolme luonnospäivää testiaineistoksi. Maksullisia ajoja ei ole tehty.
Sopimus: `docs/KAHVITAUKO_TIETOMALLI.md`.

## 1. Mitä on valmiina

| Osa | Missä | Tila |
|---|---|---|
| Pilotin tietomalli ja palautus | `supabase/kahvitauko/20261219_kahvitauko_pilotti*.sql` | Testikannassa. Tietokantatestit 36/36. |
| Yhteinen sopimus ja toimitusputki | `packages/kahvitauko` | Testit 38/38 (sopimus 11, toimitus 27). |
| Pelaajan näkymä `/kahvitauko`, `/kahvitauko/<pvm>` | `apps/tietoniekka/…/kahvitauko` | Pelivirta 35/35 + 4/4. Vuototesti 0 osumaa. KORTTISÄÄNTÖ: 9 565 tekstisolmua, 0 ylivuotoa. |
| Adminin Kahvitauko-näkymä ja kohdistuseditori | `admin/app/kahvitauko`, `paivan-visa/paiva/[pvm]` | Läpikäyty Playwrightilla 1440 ja 390 px. |
| Vuotokorjaus 2.0-lataajaan | `apps/tietoniekka/lib/tanaan/data.ts` | Luonnokset eivät enää näy julkisissa preview-osoitteissa. |

## 2. Kolmen painoksen esikatselu ja kansien yhteensopivuus

- Tuotannon luonnokset 6.12., 19.12. ja 20.12. on pelattu loppuun adminin allekirjoittamalla esikatselulinkillä. Mukana olivat Järjestä, Kumpi? ja Järjestä.
- Lisäksi julkaistuilla testipäivillä kokeiltiin:
  - kaikki kolme kansimallia: täysi, kaksi ja yksi
  - kuvallinen ja kuvaton (typografinen) kansi
  - aloitus eri nostoista
  - 0/7 ja 7/7
  - keskeytys ja jatko
  - selaimen paluu
  - jako ilman tulosta
  - jatkovisa ja paluu
- **Vanha kansi** eli kaikki tuotannon 24 luonnosta, joissa ei ole kohdistusta: sivulla näkyy tavallinen "Pelaa päivän visa" -nappi, joka aloittaa kysymyksestä 1.
- **Uusi kansi kohdistuksella:** jokainen nosto avaa oman kysymyksensä. Aloitusnappi avaa pääjutun.
- Kohdistus tallennetaan kansi-jsonbiin (versio 1). Päivän visa 2.0:n tarkistukset hyväksyvät sen sellaisenaan.

## 3. Epäonnistunut uutisajo: päivän peli toimii

Paikallista testikantaa vasten ajettiin kolme uutisajoa:

| Ajo | Tulos | Päivän rivit ennen ja jälkeen (md5) |
|---|---|---|
| Verkkohaku katkeaa (simuloitu yhteyskatko) | `epaonnistui`, 0 kutsua, 0 $ | ennallaan |
| Mallikutsun aikakatkaisu | `epaonnistui` (kaksi yritystä) | ennallaan |
| Onnistunut ajo | `valmis`. Kuudesta ehdotuksesta kaksi kelpasi, ja yhdistelmäksi valittiin "molemmat vaihdot". Hylkäyksillä on perustelut: rikos, sama tiedote kahdessa lehdessä, ristiriita ja pelkkä ennakko. | ennallaan |

Uutisajo ei koskaan kirjoita päivän sisältöön. Ehdotus siirtyy päivään vain, kun ihminen painaa adminissa Vie ehdotus. Se jää luonnokseksi, ja päivä hyväksytään kuten ennenkin.

## 4. Kustannusarvio ja ehdotettu katto

- Laskelma on tehty tallennetulla aineistolla: 4 mallikutsua ja 6 hakua per ajo, mikä on noin 0,13 $. Varovainen arvio on 0,21 $ per ajo.
- **Päivä:** 0,13–0,42 $. **14 päivän pilotti:** noin 2–6 $.
- **Ehdotettu katto (päivitetty 19.12.2026, ks. KAHVITAUKO_KUSTANNUKSET.md):** 0,25 $ per ajo, 0,25 $ per päivä, 1 $ per kalenterikuukausi ja 1 $ koko pilotille. Ajossa saa olla enintään 4 mallikutsua, ei mallin verkkohakuja, ja yksi generoitava ehdokas paikkaa kohden; kukin kutsu uusitaan enintään kerran. Ajo ei ala klo 05.45 jälkeen. (Alkuperäinen 18.12.: 0,50 $ / 1 $ / 15 $, 10 kutsua ja 12 hakua.)
- Kun katto ylittyy, ajo kieltäytyy ja kirjaa tapahtuman. Automaatio ei koskaan muuta kytkimiä.
- Hinnasto on päivätty 18.12.2026. Jos hintaa ei tunneta, se merkitään tuntemattomaksi eikä sitä arvata.

## 5. Ehdotettu rytmi (Suomen aika)

- **Kellonajat:** iltavarmistus klo 20.00, haku 05.00, aineiston sulku 06.00 ja julkaisu 06.15.
- **Ennen klo 06.15** sivu näyttää eilisen painoksen oikein päivättynä.
- **Jos tämän päivän hyväksytty painos puuttuu,** sivu näyttää viimeisimmän hyväksytyn painoksen sen omalla päivämäärällä ja kirjaa varapainoksen käytön.
- **pg_cron toimii UTC-ajassa.** Talvella haku on klo 03.00 UTC. Ajastuksia ei ole luotu.

## 6. Eristys 1.0:sta

- Mainin koodi, kuusi tuotannon ajastettua ajoa ja tietokantafunktiot eivät lue Päivän visa 2.0:n tauluja. Hyväksytty 2.0-rivi ei siis näy vanhalla etusivulla, kalenterissa eikä someajossa.
- Julkisen rajapinnan kautta painos on luettavissa omasta päivästään alkaen, kuten pelin pitääkin.
- Kahvitaukolla on oma tallennusavain, oma putki ja oma tilastoavain (`kahvitauko:<pvm>`). 1.0:n putkeen ei kirjoiteta.
- 1.0:aan on tehty kaksi muutosta: yksi rivi `lib/nav.ts`-tiedostoon, jotta pelireitti piilottaa palkin, ja `paivan_visa`-tyyppi `lib/pelimuotoPelit.ts`-tiedostoon.
- Kytkimet ovat oletuksena pois. Kun näkyvyyskytkin on pois, `/kahvitauko` palauttaa 404.

## 7. Pilottijakson luonnokset 24.–31.12.

- Kaikki kahdeksan päivää ovat luonnoksia. Niissä ei ole kuvia eikä kohdistusta. Deterministiset tarkistukset menevät läpi: ei vuotoja, rakennevirheitä eikä aihetoistoja.
- **Toimituksellinen riski:** paikkojen 1–2 ajankohtaiset väitteet ovat ennakkotietoja otteluista ja kellonajoista, ja niiden lähteenä on usein Wikipedia. Ne pitää varmistaa virallisesta ottelukalenterista lähempänä päivää.
  - 25.12. kysymyksen lähteeksi on merkitty "William, Prince of Wales", vaikka kysymys koskee hallitsijan joulupuhetta. Tämä on tarkistettava.
- 1.–6.1. puuttuvat. Niitä ei ole kirjoitettu tuotantoon, koska tilaus kieltää tuotantomuutokset.

## 8. Avoimet asiat

1. ~~**Päivän lainakysymyksen piilotus jatkovisasta**~~ tehty 19.12.2026: jatkovisan linkki saa `?ohita=`, ja visapelaaja jättää lainatun kysymyksen pois ennen ensimmäistä vastausta. Kokeiltava esikatselussa oikealla painoksella.
2. **WebKit-mittaus (Safari)** puuttuu, koska WebKitiä ei voitu ladata tähän ympäristöön. Mittaus tehdään ennen pilottia.
3. ~~**Älypelien paluulinkki**~~ tehty 19.12.2026: Sanasokkelo palaa samaan painokseen (`?paluu=kahvitauko-<pvm>`).
4. **Sääniekka** on vain haarassa `feat/saaniekka-1`, joten sen paikalla on Kelikamera, ja vain kierroksen päivänä.
5. **Vastausvuodon tarkistus** tunnistaa monisanaisen vastauksen vuodon vain, jos kaikki sen merkitsevät sanat esiintyvät tekstissä. Esimerkiksi "Aamurusko" ei paljasta vastausta "Testiseura Aamurusko". Tämä on herkistettävä ennen automaattivalintaa. **Tehty 19.12.2026, ks. §13.**
6. **Oikeat uutislähteet:** käyttöehdot on tarkistettava ennen kuin oikeita lähteitä otetaan käyttöön. Ehdokkaat ovat virallisia kalentereita, STT Infoa ja tulospalveluja; RSS-syötteitä käytetään vain aiheiden löytämiseen.
7. **Adminin esikatselulinkki** tarvitsee tuotannossa muuttujan Tietoniekan osoitteelle. Admin-projektin `NEXT_PUBLIC_SITE_URL` osoittaa toiselle brändille.
8. **Instagram-ajastimen kirjoitukset julkaistuihin visoihin** on kirjattu erilliseksi kiireelliseksi korjaustehtäväksi.

## 9. Seuraavat päätökset (Heikki)

- Pilotin taulut ja migraatio tuotantoon sekä mainiin yhdistäminen: erillinen lupa.
- Luonnosten 24.–31.12. tarkistus ja päivien 1.–6.1. kirjoittaminen tuotantoon luonnoksiksi: erillinen lupa.
- Ensimmäinen maksullinen uutisajo varjossa ehdotetulla katolla: erillinen lupa.

## 10. Esikatselutesti 19.12.2026 (haara `claude/vibrant-hypatia-j2u762`)

- **Esikatselu** (Vercel, haaran build READY): `/kahvitauko` antaa 404, koska pilotin migraatio ei ole tuotantokannassa (odotettu, vaatii luvan). Sanasokkelo `?paluu=kahvitauko-2026-12-19` renderöi paluulinkin `/kahvitauko/2026-12-19` ("Kahvitauko").
- **Paikallinen selaintesti** (Chromium, tuotantokoodi + testiaineisto paikallisessa REST-mallissa, koska kontista ei ole yhteyttä Supabaseen):
  - Visa 5 kysymystä: ilman parametria 5/5; `ohita` 1+3 → kysymykset 2, 4, 5 ja aloitusnäkymä "3 kysymystä"; `ohita` 5 → 1–4; kaikki viisi tai roskaparametri → kaikki 5 (ainakin yksi jää aina).
  - Kahvitauko-painos 7 kysymystä: 1 napautus ensimmäiseen kysymykseen, tulos 6/7, jatkolinkki `/visa/testivisa?ohita=<lainattu>`; jatkovisassa 4 kysymystä, lainattu puuttuu; selaimen Takaisin palauttaa painoksen tuloksen. Vaakaylivuoto 0 leveyksillä 320, 375 ja 390.
  - Älypelit: mobiilissa pelin aikana ei ollut paluupainiketta lainkaan (`paluuNuoli` puuttui, koskee kaikkia Älypelejä). Korjattu: nuoli 44 × 44 px vie samaan painokseen; desktopissa paluurivi. Pelipalkin tekstit 0 ylivuotoa 320/375/390/768.
- **Ajamatta:** WebKit (Safari), oikea painos tuotantodatalla (vaatii migraation), iPhone-testi.

## 11. Pilotin taulut tuotantoon 19.12.2026 (Heikin lupa)

- Migraatio `kahvitauko_pilotti_20261219` ajettu tuotantokantaan. Ennen ajoa tarkistettu, että Päivän visa 2.0:n sarakkeet, triggerit ja `helsinki_tanaan()` ovat kannassa. Olemassa olevaa dataa ei muutettu: 24 luonnospäivää, 0 julkaistua, painostunnisteita 0.
- Kaikki neljä kytkintä pois (`nakyvyys`, `uutisajo`, `automaattivalinta`, `etusivun_nosto`). Julkinen kytkin palauttaa `false`, joten `/kahvitauko` antaa yhä 404:n kaikille.
- Tietoturvaneuvoja: uusista osista vain suunnitellut huomautukset (taulut ilman politiikkoja = vain service role; `kahvitauko_julkinen_kytkin` ja `kahvitauko_kirjaa_varapainos` anonille avoinna tarkoituksella).
- Tuotannon luonnoksissa 44 lainattua kysymystä; kaikki löytyvät siitä visasta, johon jatkolinkki vie, joten `?ohita` toimii oikealla datalla.
- `packages/db/types.ts` generoitu uudelleen; tsc ok (tietoniekka, admin, juntti, packages/kahvitauko).
- Palautus tarvittaessa: `supabase/kahvitauko/20261219_kahvitauko_pilotti_palautus.sql`.

## 12. WebKit-mittaus (Safari) 19.12.2026

- **Moottori:** Playwrightin WebKit 26.6 (sama versio kuin Playwright 1.63 odottaa), haettu Microsoftin virallisesta Playwright-kontista (mcr.microsoft.com), koska Playwrightin oma latauspalvelin on estetty pilviympäristössä.
- **Aineisto:** tuotannon kahdeksan vaikeinta kantta (09., 11., 15., 19., 24., 28., 29. ja 31.12.: pisimmät sanat, tavuviiva LIIGA-, ajatusviivat), pitkä kysymys ja pitkät vaihtoehdot. Paikallinen palvelin testiaineistolla.
- **Mittaus:** KORTTISÄÄNTÖ-tapa (TreeWalker + Range vs. lähimmän block-esivanhemman sisäreuna), leveydet 320 / 375 / 390 / 430, mobiiliemulointi. Näkymät: kansi, ensimmäinen kysymys, vastauksen palaute ja tulos (peli pelattu loppuun, 6/7).
- **Tulos:** 4 012 tekstisolmua, **0 ylivuotoa**, vaakavieritystä 0. Kuvakaappauksissa (320 px) MÄKIVIIKONLOPPU ENGELBERGISSÄ ja LIIGA- / MAANANTAI rivittyvät siististi.
- Ei vielä: oikea iPhone (Heikki).

## 13. Vastausvuodot 19.12.2026

- Tarkistin kaikki 24 luonnospäivää tuotannon kannasta. Kysymyksiä, joiden monisanaisesta vastauksesta osa näkyisi
  kannessa, lööpissä, juonnoissa tai muissa kysymyksissä, ei löytynyt.
- Karkea sanavertailu antoi 10 väärää hälytystä (esim. "maailmaa" / "maailmalle", "suomeksi" / "Miss Suomi",
  Kumpi?-pelin nimet), eli se ei kelpaa sellaisenaan.
- `tarkistukset.ts` tunnistaa nyt osittaisen vuodon: virhe syntyy, jos oikean vastauksen *erottava erisnimi*
  (iso alkukirjain, väh. 4 merkkiä, ei esiinny väärissä vaihtoehdoissa) näkyy tekstissä ennen vastaamista.
  Tavalliset sanat, vaihtoehtojen yhteiset nimet ja kysymyksen oma selitys eivät hälytä. Järjestä-peli (nro 7) ohitetaan.
- Sama sääntö ajettiin SQL-vastineena 24 luonnokseen: 0 osumaa (paitsi nro 7, jonka tarkistus ohittaa).
- Testi `sopimus.test.ts` → "osittainen vuoto". Adminin 2.0-kopio vuotolaskennasta (`admin/lib/paivan-visa-2-yhteiset.ts`)
  jäi ennalleen; se koskee vanhaa Päivän visaa, ei pilottia.

