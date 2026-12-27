# Hyväksytyt esitystavat

Sääntö: CLAUDE.md, luku HYVÄKSYTYT ESITYSTAVAT (Heikki 24.12.2026). Jokaisella pelillä ja toistuvalla osalla on yksi hyväksytty
esitystapa per koko. Uusi sivu käyttää sitä sellaisenaan. Jos osa ei sovi paikkaan, kysy Heikiltä ennen–jälkeen-kuvilla ja lisää
hyväksytty osa tähän samassa haarassa.

Lähtötilanne 24.12.2026: tuotannon aallon 1 kokoelmat (Musiikki, Kulttuuri, Nostalgia, Tiede ja teknologia, TV, Elokuvat), etusivu
ja Karttapelit-sivu. Polut alkavat `components/tn20/`. Hyväksytty = päivä, jona osa hyväksyttiin tuotantoon tai Heikki
hyväksyi sen erikseen.

## Promokirjasto

Promot ja pelikortit kaikissa hyväksytyissä ko'oissa ovat sivulla `/kirjasto` (ei linkkejä, noindex). Koot, sallitut leveydet ja paikat:
`lib/promokirjasto.json`. Nimi on "<peli>, <koko>", esim. "Tupla tai kuitti, leveä". Kirjasto yhdeksi tiedostoksi:
`node scripts/kirjasto-tiedostoksi.cjs <osoite> promokirjasto.html`.

| Koko kirjastossa | Komponentti | Missä | Hyväksytty |
|---|---|---|---|
| leveä | `runko3/Kaista.tsx` → `LeveaPromo` (Sääniekka ja Kerrostalokyttääjä = etusivun bannerit, Tupla = `runko3/TuplaLevea.tsx`) | kokoelmien promokaista ≥ 768 px | 25.12.2026 |
| vaakakortti | `runko3/Kaista.tsx` → `Vaakakortti` | kokoelmien promokaista ≥ 768 px, aina kaksi rinnakkain; Maantieto: Tänään kartalla | 25.12.2026 |
| pelirivin kortti | `runko3/Pelipohja.tsx`, pelit `runko3/Pelirivi.tsx` ja `tahdet/OmatPelit.tsx` | kokoelmien pelirivi ≥ 768 px | 25.12.2026 |
| megavisan kortti | `runko3/Megakortti.tsx` | kokoelmien pelirivin alla ≥ 768 px | 25.12.2026 |
| megavisan kortti puhelimessa | `runko3/Megakortti.tsx`: matala rivi, kuva vasemmalla, enintään noin 120 px | kokoelmien pelien alla puhelimessa | 25.12.2026 |
| kapea | `runko3/TuplaPromo.tsx`, muoto `kapea` | pelit puhelimessa, promokaista 768–1023 px | 24.12.2026 |
| mainos 300 × 250 | `runko3/Mainospaikka.tsx` → `Promokortti` | mainospaikka puhelimessa | 24.12.2026 |
| etusivun päivän älypeli | `etusivu5/KerrostaloKortti.tsx` | etusivun Päivän pelit, alarivi | odottaa, 25.12.2026 |
| Kokeile jotain muuta | `visa3/JaettuLohko.tsx` → `TietopeliKortti` (Mikä maa?, Kumpi?, Järjestä) ja `KerrostaloKokeile` | visasivu | odottaa, 25.12.2026 |
| etusivun Päivän pelit | `SaaniekkaKortti` ja `KelikameraNosto`, muoto `tiivis` | etusivu | 23.12.2026 |

## Promot puhelimessa (kirjaston "mainos 300 × 250")

Kaikki tulevat komponentista `runko3/Mainospaikka.tsx` → `Promokortti`. Tekstit ja kuvat: `lib/kokoelmat/runko3/promot.ts`.

| Peli | Esitystapa | Missä | Hyväksytty |
|---|---|---|---|
| Sääniekka | `etusivu5/SaaniekkaKortti.tsx`, muoto `mainos` | kokoelmien mainospaikat, Maantieto: Tänään kartalla | 24.12.2026 |
| Kelikamera | `etusivu5/KelikameraNosto.tsx`, muoto `mainos` | kokoelmien mainospaikat, Maantieto: Tänään kartalla | 24.12.2026 |
| Mikä maa? | `Promokortti`, kuvakortti (`.kr3-promo`) | kokoelmien mainospaikat, Maantieto: Tänään kartalla | 24.12.2026 |
| Aikamatka | `Promokortti`, kuvakortti (`.kr3-promo`) | kokoelmien mainospaikat | 24.12.2026 |
| Kerrostalokyttääjä | `Promokortti`, kuvakortti (`.kr3-promo`) | kokoelmien mainospaikat | 24.12.2026 |
| Tupla tai kuitti | `runko3/TuplaPromo.tsx`, muoto `mainos` | kokoelmien mainospaikat | 24.12.2026 |

## Pelikortit kokoelmasivun pelit-osiossa (puhelin; tietokoneella kirjaston "pelirivin kortti")

Osio: `runko3/Pelikortit.tsx`. Kortit asetuksesta `pelit` (`kuvakortit`, `kumpi`, `jarjesta`, `tupla`, `alypeli`). Enintään yksi kortti per pelimuoto, loput linkin takana (`.kr3-loput`).

| Peli | Esitystapa | Missä | Hyväksytty |
|---|---|---|---|
| Kumpi? | `runko3/Pelikortit.tsx`, kortti, jossa kysymys ja kaksi vaihtoehtoa | kokoelmat | 24.12.2026 |
| Tupla tai kuitti | `runko3/TuplaPromo.tsx`, muoto `kapea` | kokoelmat | 24.12.2026 |
| Älypelit | `alypelit/AlypelitNosto.tsx`, korttien alla | kokoelmat | 24.12.2026 |
| Järjestä | `pelikortti/PeliKortti.tsx` | etusivu, kokoelmat | 11.11.2026 |
| Rajanaapurit, Osavaltionaapurit, Kuntaliitos, Junankuljettaja | `pelikortti/PeliKortti.tsx` | etusivu, Maantieto | 11.11.2026 |
| Joulupelit (Kaksi totta, Kumpi?, Järjestä) | `pelimuotokortti/PelimuotoKortit.tsx` | visapaketti, jouluvisan tulos, Juhlat | 14.12.2026 |
| Kuka olen?, teemavisa, Kaksi totta, yksi tarua | `tahdet/OmatPelit.tsx`, `tahdet/KaksiTotta.tsx` | Tähdet ja legendat | 20.12.2026 |
| Vaalipiiriketju | `pelikortti/PeliKortti.tsx` | etusivu, Vaalit | 11.11.2026 |

Järjestä-kortin kuvituksen pitää vastata aihetta, jonka kortti avaa (Heikki 24.12.2026). Kuvituksessa on presidentit, joten kortti on
vain kokoelmissa, joissa se avaa presidentit. Koskee kaikkia kokoelmia.

## Etusivun nostot

| Peli tai osa | Esitystapa | Koko | Hyväksytty |
|---|---|---|---|
| Päivän visa | `etusivu5/PaivanVisaV5.tsx` | iso kuvakortti | 30.10.2026 |
| Sääniekka | `etusivu5/SaaniekkaKortti.tsx`, muoto `tiivis` | Päivän pelit | 23.12.2026 |
| Kelikamera | `etusivu5/KelikameraNosto.tsx`, muoto `tiivis` | Päivän pelit | 23.12.2026 |
| Mikä maa? | `etusivu5/MikaMaaBanneri.tsx` | Päivän pelit | 8.11.2026 |
| Rajanaapurit, Kuntaliitos, Junankuljettaja | `etusivu5/ReittiNosto.tsx` | Päivän pelit | 14.12.2026 |
| Kerrostalokyttääjä | `etusivu5/KerrostaloKortti.tsx` (päivän oikea lauta) | Päivän pelit, 358 × 204 | odottaa, 25.12.2026 |
| Kerrostalokyttääjä | `alypelit/kerrostalo/KerrostaloBanneri.tsx` (Laura ja Mikko) | koko leveys | 22.12.2026 |
| Aikamatka | `aikamatka/AikamatkaNosto.tsx` | koko leveys | 23.12.2026 |
| Muut pelit: Valitse peli | `pelikortti/PeliKortti.tsx` | kortti 242 px, ruudukko | 11.11.2026 |
| Juhlabanneri | `etusivu5/Juhlabanneri.tsx` | koko leveys | 30.10.2026 |

## Karttapelit-sivu (`/peli/karttapelit`)

| Peli tai osa | Esitystapa | Koko | Hyväksytty |
|---|---|---|---|
| Kaikki seitsemän karttapeliä | `karttapelit/KarttapelitHub.tsx`, `.kp-kortti` | kortti | 17.12.2026 |
| Päivän karttapeli | `karttapelit/KarttapelitHub.tsx`, `.kp-nosto` | nosto | 17.12.2026 |

Kortti kuuluu vain Karttapelit-sivulle (tumma karttailme, karttapassi). Muualla karttapelit ovat etusivun pelikortteja.

## Visasivu (`/visa/…`, aikuisten visat)

Polut alkavat `components/tn20/visa3/`. Heikin brief ja CD-mallit 25.12.2026, lopullinen hyväksyntä esikatselusta.

| Osa | Esitystapa | Missä | Hyväksytty |
|---|---|---|---|
| Kuvakaista ja otsikko: tavallinen visa, henkilövisa, visa ilman kuvaa | `Alku.tsx` | visan alku | odottaa, 25.12.2026 |
| Tuloksen yläosa (tulos, rivi oikein ja väärin, jako, seuraava visa) | `Tulos.tsx` | visan tulos | odottaa, 25.12.2026 |
| Samasta aiheesta | `JaettuLohko.tsx`, visakortti `.kr3-visa` | visan alku ja tulos | odottaa, 25.12.2026 |
| Ajankohtaista nyt (visasivun laatikko) | `JaettuLohko.tsx` → `Ajankohtaista` | visan alku ja tulos | odottaa, 25.12.2026 |
| Tietoniekka suosittelee: Mikä maa?, Kumpi? | `JaettuLohko.tsx` → `TietopeliKortti`, kuva `KokeileTaide.tsx` | visan alku ja tulos | odottaa, 25.12.2026 |
| Tietoniekka suosittelee: Kerrostalokyttääjä | `KerrostaloLauta.tsx` → `KerrostaloTaide` | visan alku ja tulos | odottaa, 25.12.2026 |
| Tietoniekka suosittelee: Aikamatka (mainos 300 × 250) ja Tupla tai kuitti (kapea) | promokirjaston kortit, `JaettuLohko.tsx` → `Nosto` | visan alku ja tulos | 24.12.2026 (kortit) |
| Tietokoneen oikea palsta | `visa3.css` → `.v3-palstat` | visasivu, vaakasuuntainen ruutu ≥ 768 px | odottaa, 25.12.2026 |

## Toistuvat osat

| Osa | Esitystapa | Missä | Hyväksytty |
|---|---|---|---|
| Visakortti | `runko3/Osat.tsx` → `Sisaltoosio` (`.kr3-visa`), kehote `Pelattu.tsx` → `KorttiKehote` | kokoelmarunko 3 | 24.12.2026 |
| Kuvattoman lasten visan emojipohja | `lapset/LastenKortit.tsx` → `kuvaTaiEmoji` | Lasten visat, Juhlat | 14.12.2026 |
| Sisäänheittovisa | `runko3/Sisaanheitto.tsx` | kokoelmarunko 3 | 24.12.2026 |
| Ajankohtaista nyt | `runko3/Osat.tsx` → `Ajankohtaista` | kokoelmarunko 3 | 24.12.2026 |
| Vuosikymmenvalitsin | `runko3/Osat.tsx` → `Vuosikymmenet` | Nostalgia | 24.12.2026 |
| Laura ja Mikko suosittelevat | `runko3/Osat.tsx` → `Suosittelevat` | kokoelmarunko 3 | 24.12.2026 |
| Juontajakuva suosituksissa | `/juontajat/molemmat-innostuneet-800.webp`, sama kaikilla sivuilla | kokoelmarunko 3 | 24.12.2026 |
| Linkit muualle | `runko3/Osat.tsx` → `Muualla` | kokoelmarunko 3 | 24.12.2026 |
| Näytä kaikki n | `runko3/NaytaKaikki.tsx` | kokoelmarunko 3 | 24.12.2026 |
| Hubin rivi | `korttirivi/KorttiRivi.tsx` → `HubRivit` | pelimuotojen hubit | 12.11.2026 |
| Hubin hero | `korttirivi/HubHero.tsx` | pelimuotojen hubit | 12.11.2026 |
| Näin pelaat | `ohjeet/NainPelaat.tsx` | kaikki pelimuodot | 22.11.2026 |
| Jaa peli | `jako/JakoIkkuna.tsx` | pelit | 17.12.2026 |
| Henkilökortti (pyöreä kuva, nimi, Pelaa →) | `runko3/Osat.tsx` → `Henkiloosio` | Vaalit, Tähdet ja legendat, Jääkiekko, Urheilu, Jalkapallo | 24.12.2026 |
| Aikajana | `runko3/Aikajana.tsx` | Historia, Juhlat | 24.12.2026 |
| Haastepalkki | `runko3/Pelattu.tsx` → `Haastepalkki` | Juhlat | 24.12.2026 |
| Päivälaskuri herossa | `runko3/KokoelmaRunko3.tsx`, asetus `laskuri` | Vaalit | 24.12.2026 |
| Haku ja sirut | `runko3/Haku.tsx` | Tähdet ja legendat, Suomen kaupungit | 25.12.2026 |
| Lajivalitsin (kuvake ja lajin nimi) | `runko3/Lajivalitsin.tsx` | Urheilu | 25.12.2026 |
| Kuvakysymys sisäänheitossa | `runko3/Sisaanheitto.tsx`, vaihtoehdot kahdessa sarakkeessa | Tähdet ja legendat | 25.12.2026 |
| Seuravalitsin (sirut, seuran nimi ja väripalkki) | `runko3/Seuravalitsin.tsx` | Jääkiekko, Jalkapallo | 25.12.2026 |
| Sijoitusnauha (Suomen sijoitukset vuosittain) | `runko3/Sijoitusnauha.tsx` | Euroviisut | 25.12.2026 |
| Äänikysymys sisäänheitossa (soitin) | `runko3/Soitin.tsx` | Luonto | 25.12.2026 |
| Promokaista | `runko3/Kaista.tsx`: yksi leveä promo tai kaksi vaakakorttia | kokoelmarunko 3 | 25.12.2026 |
| Vaakakortti | `runko3/Kaista.tsx` → `Vaakakortti` | promokaista, Tänään kartalla | 25.12.2026 |
| Tupla tai kuitti, leveä | `runko3/TuplaLevea.tsx` | promokaista | 25.12.2026 |
| Visakortin vaakamuoto | `runko3/Osat.tsx` → `Sisaltoosio` (`data-vaaka`), kun rivillä on 1–2 visaa | kokoelmarunko 3 | 25.12.2026 |
| Megavisan kortti | `runko3/Megakortti.tsx`; puhelimessa matala rivi | Jääkiekko, Jalkapallo, TV, Maantieto, Suomen kaupungit | 25.12.2026 |
| Pelirivin yhteinen pohja | `runko3/Pelipohja.tsx` | kokoelmarunko 3 | 25.12.2026 |
| Ajankohtaista nyt -laatikko | `runko3/Osat.tsx` → `Ajankohtaista`, enintään kolme rinnakkain | kokoelmarunko 3 | 25.12.2026 |

## Odottaa Heikin hyväksyntää

Visasivun osat ja etusivun Kerrostalokyttääjä-kortti (25.12.2026). Päivämäärä vaihdetaan hyväksynnän päivään, kun Heikki on katsonut
esikatselun.
