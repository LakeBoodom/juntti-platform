# Hyväksytyt esitystavat

Sääntö: CLAUDE.md, luku HYVÄKSYTYT ESITYSTAVAT (Heikki 24.12.2026). Jokaisella pelillä ja toistuvalla osalla on yksi hyväksytty
esitystapa per koko. Uusi sivu käyttää sitä sellaisenaan. Jos osa ei sovi paikkaan, kysy Heikiltä ennen–jälkeen-kuvilla ja lisää
hyväksytty osa tähän samassa haarassa.

Lähtötilanne 24.12.2026: tuotannon aallon 1 kokoelmat (Musiikki, Kulttuuri, Nostalgia, Tiede ja teknologia, TV, Elokuvat), etusivu
ja silloinen Karttapelit-sivu (31.12.2026 alkaen hubipohjalla omilla bannereillaan). Polut alkavat `components/tn20/`. Hyväksytty = päivä, jona osa hyväksyttiin tuotantoon tai Heikki
hyväksyi sen erikseen.

## Promokirjasto

Promot ja pelikortit kaikissa hyväksytyissä ko'oissa ovat sivulla `/kirjasto` (ei linkkejä, noindex). Koot, sallitut leveydet ja paikat:
`lib/promokirjasto.json`. Nimi on "<peli>, <koko>", esim. "Tupla tai kuitti, leveä". Kirjasto yhdeksi tiedostoksi:
`node scripts/kirjasto-tiedostoksi.cjs <osoite> promokirjasto.html`.

| Koko kirjastossa | Komponentti | Missä | Hyväksytty |
|---|---|---|---|
| leveä, vaakakortti ja pelirivin kortti | `promo/Pelipromo.tsx`, rivi `promo/Promorivi.tsx`: sama kortti, koko kortin leveydestä | kokoelmien pelirivi kaikilla leveyksillä, promokaistan kaksi rinnakkaista, visasivun pelit, Sääniekan tulossivu ja hubi | 27.12.2026 |
| leveä, promokaista | `runko3/Kaista.tsx` → `LeveaPromo` (Sääniekka ja Kerrostalokyttääjä = etusivun bannerit, Tupla = `runko3/TuplaLevea.tsx`) | kokoelmien promokaista ≥ 768 px, pelin jatko (Sääniekka) | 25.12.2026 |
| pelipromon kuva-alueet (Kumpi?, Yhdistä, Järjestä, Kaksi totta, Tupla, Mikä maa?, Megavisa, Kuka olen?, kuvakortti, ketju, kartta) | `promo/KuvaAlue.tsx`; Kumpi?-pari kuvina, pelipaitoina tai laattoina `lib/promo/kumpikuvat.ts`, uudessa pelissä vaihtoehtokortteina `lib/kumpi15/laatat.ts` (Heikin design 29.12.2026); Yhdistä: valmis pari ja kaksi avointa (Heikin design 29.12.2026); Mikä maa?: tutka ja kysymysmerkki, ei päivän maan siluettia (Heikki 31.12.2026) | pelipromon sisällä | 27.12.2026 |
| hubien uudet kuva-alueet: Löydä yhteys, Etsi virhe, Kuka kuuluu joukkoon?, Sanasokkelo, Kuka istuu missä?, Kartanlukija ja Järjestä kortti kerrallaan | `promo/KuvaAlue.tsx`, `promo/pelipromo-hubit.css`, data `lib/promo/alypelit.ts` | pelipromon sisällä, kaikki koot; Älypelit-hubi ja kirjasto | 31.12.2026 |
| päivän pelin tila (Kesken, Tehty tänään) | `promo/Pelipromo.tsx` (`tila`), selaimessa `promo/PaivanPromo.tsx` | päivän pelien kortit | 31.12.2026 |
| peliperheen nimi nimen yllä | `promo/Pelipromo.tsx` (`perhe`) | älypelin kortti oman hubinsa ulkopuolella | 31.12.2026 |
| karttapelien banneri ja kortti: nyt auki oleva tehtävä otsikossa ja kuvassa | `karttapelit/KarttapelitHub.tsx` → `Karttabanneri`, `KarttakorttiNakyma`; `karttapelit/hubikortit.css`; data `lib/promo/karttapelit.ts` | Karttapelit-hubi | 17.12.2026, säilytetään uudessa hubissa (Heikki 31.12.2026); puhelimessa kortit kaksi rinnakkain, kuva ylhäällä 16:15 (Heikin pyyntö 1.1.2027, esikatselu vielä); Kartanlukijan tienviittakuva ja Vaalipiiriketjun ketjukuva hyväksytty 1.1.2027 |
| hubin puhelinlista (alle 220 px) | `promo/Pelipromo.tsx`, sama kortti ilman arvolupausta | hubin lista puhelimessa, kaksi saraketta | 31.12.2026 |
| kokoelmabanneri, leveä ja puhelin: kokoelma ja kahdeksan visaa | `kokoelma/Kokoelmabanneri.tsx`, hubissa `hubi/HubinKokoelma.tsx`, data `lib/promo/kokoelmabannerit.ts` | perhehubit pelien jälkeen; tietovisan ja pelin tulos (`jatko/Nostot.tsx`), pelatussa visassa merkintä "✓ 7/10" | Heikin brief 1.1.2027, lopullinen hyväksyntä esikatselusta |
| perhekortti | `hubi/Perhekortti.tsx`, data `lib/peliperheet.ts` | hubin Muut pelit | 31.12.2026 |
| hubin päivän peli | `hubi/Nostokortti.tsx`, `hubi/hubipohja.css` (`.hb-nosto`), kolme tilaa, älypeleissä koko ja taso kortin alla; Älypelit ja Tietopelit (päivän tietopulma) | perhehubin hero | Heikin design 30.12.2026, lopullinen hyväksyntä esikatselusta |
| Äänivisan kuva-alue (pelin lintukuva ja puhekuplat) | `promo/KuvaAlue.tsx` (`aanivisa`), `promo/pelipromo.css` (`.pp-linnut`), kuvat `lib/aanivisat.ts` | pelipromon sisällä, kaikki koot; laatassa käki | kuvat Heikiltä, asettelu hyväksytty esikatselusta 1.1.2027 |
| Viikon kuvavisa herossa | `hubi/KuvaAaniHub.tsx` → `Viikonkortti`, pohja `hubi/Nostokortti.tsx` | Kuva- ja äänivisat -hubi | 1.1.2027 |
| juontajakuva herossa päivän pelin paikalla | `hubi/Hubipohja.tsx` → `HubiHero` (`kuva`) | Porukalle-hubi | 1.1.2027 ("sopii alkuun") |
| hubin vaakakortti (335 px) | `hubi/Muotokortti.tsx` → `Vaakakortti`, laatta `hubi/Muotolaatta.tsx` | Tietopelit- sekä Kuva- ja äänivisat -hubin Pelimuodot puhelimessa | 31.12.2026 (Heikki kuvista, esikatselu vielä) |
| hubin aiherivi ja luettelolinkki | `hubi/Hubipohja.tsx` → `HubiAiheet`, `HubiLinkki` | Tietopelit-hubi, Karttapelit-hubi | 31.12.2026 (Heikki kuvista, esikatselu vielä) |
| luettelosivu: peli auki ja kuvakortit (`AvoinPeli`, `Kuvakortti`) | `luettelo/Luettelo.tsx`, `luettelo/luettelo.css` | `/kumpi`, `/yhdista`, `/peli/jarjesta`, `/peli/tupla-tai-kuitti`, `/kokoelma/kuvavisat` | 2.1.2027 (Heikin mallit Kumpi? ja Järjestä, PR 70 hyväksytty) |
| Viikon kuvavisa isona luettelosivulla (`Viikonpeli`) ja vaikeustasot riveinä (`Tasorivit`) | `luettelo/Viikonpeli.tsx`, `luettelo/Luettelo.tsx` | `/kokoelma/kuvavisat` | 2.1.2027 (Heikin pyyntö, toteutus odottaa katselmusta) |
| paluurivi | `hubi/Paluurivi.tsx`, putki `lib/peliputki.ts` | hubin heron alla | 31.12.2026 |
| Kahvisudokun pelipromo, kaikki koot ja tilat | `promo/Pelipromo.tsx`, kuva ja nimitunnus `alypelit/kahvisudoku/Kuvio.tsx` | Älypelit-hubi, pelien jatko, kirjasto | Heikin design 30.12.2026 |
| kapea | `runko3/TuplaPromo.tsx`, muoto `kapea` | promokaista 768–1023 px | 24.12.2026 |
| mainos 300 × 250 | `runko3/Mainospaikka.tsx` → `Promokortti` | mainospaikka puhelimessa | 24.12.2026 |
| Sanaetsivän pelipromo, kaikki koot | `promo/Pelipromo.tsx`, kuva `promo/SanaKuva.tsx` | Älypelit-hubi, kirjasto | Heikin design 30.12.2026 |
| Päivän pelien rivi | `etusivu5/PeliRivi.tsx`, pelien nostot muodossa `rivi` | etusivun Päivän pelit | 1.1.2027 |
| ajankohtaiskortti | `SaaniekkaKortti` ja `KelikameraNosto`, muoto `tiivis` | visasivun Ajankohtaista nyt ≥ 768 px | 23.12.2026 |

## Promot puhelimessa (kirjaston "mainos 300 × 250")

Kaikki tulevat komponentista `runko3/Mainospaikka.tsx` → `Promokortti`. Tekstit ja kuvat: `lib/kokoelmat/runko3/promot.ts`.

| Peli | Esitystapa | Missä | Hyväksytty |
|---|---|---|---|
| Sääniekka | `etusivu5/SaaniekkaKortti.tsx`, muoto `mainos` | kokoelmien mainospaikat, Maantieto: Tänään kartalla | 24.12.2026 |
| Kelikamera | `etusivu5/KelikameraNosto.tsx`, muoto `mainos` | kokoelmien mainospaikat, Maantieto: Tänään kartalla | 24.12.2026 |
| Mikä maa? | `Promokortti`, kuvakortti (`.kr3-promo`) | kokoelmien mainospaikat, Maantieto: Tänään kartalla | 24.12.2026 |
| Aikamatka | `Promokortti`, kuvakortti (`.kr3-promo`) | kokoelmien mainospaikat | 24.12.2026 |
| Kerrostalokyttääjä | `Promokortti`, kuvakortti (`.kr3-promo`) | kokoelmien mainospaikat | 24.12.2026 |
| Kumpi? ja Yhdistä | `promo/Pelipromo.tsx`, `muoto="mainos"` | kirjastossa, ei vielä mainospaikoissa | 29.12.2026 (Heikin design) |
| Tupla tai kuitti | `runko3/TuplaPromo.tsx`, muoto `mainos` | kokoelmien mainospaikat | 24.12.2026 |

## Pelikortit kokoelmasivujen ulkopuolella

Kokoelmasivun pelit-osiossa jokainen peli on yhteinen pelipromo (`promo/Pelipromo.tsx`, ks. Promokirjasto). Yksittäisellä pelillä ei ole
tekstinappia, ja "Kaikki …-pelit" -hubilinkit ovat rivin alla. Alla olevat kortit ovat käytössä muualla.

| Peli | Esitystapa | Missä | Hyväksytty |
|---|---|---|---|
| Joulupelit (Kaksi totta, Kumpi?, Järjestä) | `pelimuotokortti/PelimuotoKortit.tsx` | visapaketti, jouluvisan tulos | 14.12.2026 |

Järjestä-kortin kuvituksen pitää vastata aihetta, jonka kortti avaa (Heikki 24.12.2026). Pelipromossa kortit tulevat
avattavasta pakasta, joten ehto täyttyy aina.

## Etusivun nostot

| Peli tai osa | Esitystapa | Koko | Hyväksytty |
|---|---|---|---|
| Päivän visa | `etusivu5/PaivanVisaV5.tsx` | iso kuvakortti | 30.10.2026 |
| Sääniekka | `etusivu5/SaaniekkaKortti.tsx`, muoto `rivi` | Päivän pelit | 1.1.2027 |
| Kelikamera | `etusivu5/KelikameraNosto.tsx`, muoto `rivi` | Päivän pelit | 1.1.2027 |
| Mikä maa? | `etusivu5/MikaMaaBanneri.tsx`, muoto `rivi` | Päivän pelit | 1.1.2027 |
| Rajanaapurit, Kuntaliitos, Junankuljettaja, Kartanlukija | `etusivu5/ReittiNosto.tsx`, muoto `rivi` | Päivän pelit | 1.1.2027 |
| Kerrostalokyttääjä | `etusivu5/KerrostaloKortti.tsx` (päivän oikea lauta), muoto `rivi` | Päivän pelit | 1.1.2027 |
| Kerrostalokyttääjä | `alypelit/kerrostalo/KerrostaloBanneri.tsx` (Laura ja Mikko) | koko leveys, ei enää etusivulla (1.1.2027) | 22.12.2026 |
| Aikamatka | `aikamatka/AikamatkaNosto.tsx` | koko leveys | 23.12.2026 |
| Valitse peli: viisi peliperhettä | `hubi/Perhekortti.tsx`, ruudukko `.hb-perheet--etusivu` | viisi rinnakkain, puhelimessa 2 + 2 + 1 | 1.1.2027 |
| Hubibanneri: hubi, nosto ja neljä muuta peliä. Etusivulla Porukalle viimeisenä | `hubi/Hubibanneri.tsx` | leveä 700–1184 ja puhelin 288–699 px | 1.1.2027 |
| Hubibanneri, mainos | `hubi/Hubibanneri.tsx`, muoto `mainos` | 300 × 250, kokoelmien mainospaikkoihin (käyttöönotto erikseen) | 1.1.2027 |
| Hubien kuvakkeet (viisi) | `hubi/Hubikuvake.tsx` | perhekortti, hubibanneri | 1.1.2027 |
| Kokeile heti: neljä pelipromoa (Kumpi?, Yhdistä, kaksi älypeliä) | `promo/Promorivi.tsx`, kortit `promo/Pelipromo.tsx` ja `promo/PaivanPromo.tsx` sellaisinaan | etusivu sekä tietovisan ja pelin tulos (saman aiheen pelit ensin): neljä rinnakkain, 2 × 2 tai puhelimen vieritettävä rivi | Heikin brief 1.1.2027, lopullinen hyväksyntä esikatselusta |
| Tietoniekka lapsille, banneri | `etusivu5/EtusivuV5.tsx` (`Lapset`), kuva `/20/lapset/aihe-elaimet.webp` | koko leveys, 700 px alkaen; puhelimessa entinen kortti | Heikin brief 1.1.2027, lopullinen hyväksyntä esikatselusta |
| Synttärivisa (Päivän synttärivisa, Pyöreiden synttärivisa, Muistopäivän visa) | `etusivu5/EtusivuV5.tsx` (`.tn-es-synr`), nappi `.tn-ri-nappi` | Päivän pelien viimeinen rivi | Heikin brief 1.1.2027, lopullinen hyväksyntä esikatselusta |
| Laskuri (Juhlabanneri): juhlat, UMK, vaalit, Euroviisut, MM-kisat | `etusivu5/Juhlabanneri.tsx`, tunniste datasta | koko leveys | 30.10.2026, tunniste, yläreunan häivytys ja leveys 2.1.2027 |
| Pelaa aiheittain: aiheen iso nosto, pysyvä tai ajankohtainen (keltainen merkki) | `etusivu5/Aiheet.tsx`, kuvat `scripts/aihekuvat.py` | 16:10 ≥ 700 px; puhelimessa 140 px korkea ja vain ajankohtainen | Heikin malli 2.1.2027, lopullinen hyväksyntä esikatselusta |
| Pelaa aiheittain: aiheen rivi | `etusivu5/Aiheet.tsx` | kuva 92 × 60, puhelimessa 64 × 50 kahdessa palstassa | Heikin malli 2.1.2027, lopullinen hyväksyntä esikatselusta |

## Kartanlukija (`/peli/kartanlukija`)

| Osa | Esitystapa | Missä | Hyväksytty |
|---|---|---|---|
| Tienviitta maisemassa | `kartanlukija/Tienviitta.tsx` | pelinäkymä | Heikin paketti 31.12.2026, lopullinen hyväksyntä esikatselusta |
| Suomen kartta (zoom, nimet, neulat) | `kartanlukija/Kartta.tsx` | pelinäkymä | Heikin paketti 31.12.2026, lopullinen hyväksyntä esikatselusta |

## Visasivu (`/visa/…`, aikuisten visat)

Polut alkavat `components/tn20/visa3/`. Heikin brief ja CD-mallit 25.12.2026, lopullinen hyväksyntä esikatselusta.

| Osa | Esitystapa | Missä | Hyväksytty |
|---|---|---|---|
| Kuvakaista ja otsikko: tavallinen visa, henkilövisa, visa ilman kuvaa | `Alku.tsx` | visan alku puhelimessa | 27.12.2026 |
| Kaksipalstainen alku: kuva ja nimi samalla pinnalla, 1. kysymys vieressä | `Alku.tsx`, `visa3.css` → `.v3-palstat` | visan alku ja tulos ≥ 768 px | 27.12.2026 |
| Haaste (`quizzes.haaste`): ≥ 768 px iso teksti ja sen yllä "AIHE · visan nimi", puhelimessa yksi rivi visan nimen alla | `Alku.tsx`, `visa3.css` → `.v3-haaste` | visan alku | 27.12.2026 |
| Tuloksen yläosa (tulos, rivi oikein ja väärin, Katso vastaukset ja Jaa visa, seuraava visa) | `Tulos.tsx` | visan tulos | 27.12.2026 |
| Seuraavan visan tunnisterivi: rivikuva 96 × 72, visan nimi ja haaste edistymispalkin yllä | `suositukset/Suositukset.tsx` (muoto v3), `visa3.css` → `.v3-tunniste` | visan tulos; pelin tuloksen Kokeile visaa neutraalilla kehyksellä (muoto `kokeile`) | 27.12.2026, pelin tulos Heikin brief 1.1.2027, esikatselu vielä |
| Pelaa myös nämä ja sisaraiheen visat (jälkimmäinen vain ≥ 768 px) | `JaettuLohko.tsx` → `Samasta`, `Sisar`, visakortti `.kr3-visa` | visan alku | 27.12.2026 |
| Ajankohtaista nyt: laatikko puhelimessa, kuvarivit ja etusivun Päivän pelit -kortit ≥ 768 px | `JaettuLohko.tsx` → `Ajankohtaista` | visan alku ja tulos | 27.12.2026 |
| Pelit (Pelaa myös nämä ja Tietoniekka suosittelee) | pelipromo, `promo/Pelipromo.tsx` ja `promo/Promorivi.tsx` (ks. Promokirjasto) | visan alku | 27.12.2026 |
| Tietoniekka suosittelee -kaista | `visa3.css` → `.v3-kokeile` | visan alku ≥ 768 px | 27.12.2026 |

## Toistuvat osat

| Osa | Esitystapa | Missä | Hyväksytty |
|---|---|---|---|
| Visakortti | `runko3/Osat.tsx` → `Sisaltoosio` (`.kr3-visa`), kehote `Pelattu.tsx` → `KorttiKehote` | kokoelmarunko 3 | 24.12.2026 |
| Kuvattoman lasten visan emojipohja | `lapset/LastenKortit.tsx` → `kuvaTaiEmoji` | Lasten visat, Juhlat | 14.12.2026 |
| Otsikkonauha (kokoelman väri, nimi, myyntiteksti) | `runko3/Otsikkonauha.tsx` | kaikki kokoelmasivut paitsi Lasten visat | 30.12.2026 |
| Pelimuotorivi | `runko3/Otsikkonauha.tsx`, `lib/kokoelmat/runko3/nauha.ts` | otsikkonauha | 30.12.2026 |
| Tulosnauha (pelatun visan nimi, tulos ja Jaa visa) | `runko3/Sisaanheitto.tsx` → `Tulosnauha` | kymppikortin yläreuna | 30.12.2026 |
| Kymppikortti | `runko3/Sisaanheitto.tsx`, `otsikkonauha.css` (`.on-kortti`) | kaikki kokoelmasivut paitsi Lasten visat | 30.12.2026 |
| Ajankohtaista nyt | `runko3/Osat.tsx` → `Ajankohtaista` | kokoelmarunko 3 | 24.12.2026 |
| Vuosikymmenvalitsin | `runko3/Osat.tsx` → `Vuosikymmenet` | Nostalgia | 24.12.2026 |
| Laura ja Mikko suosittelevat | `runko3/Osat.tsx` → `Suosittelevat` | kokoelmarunko 3 | 24.12.2026 |
| Juontajakuva suosituksissa | `/juontajat/molemmat-innostuneet-800.webp`, sama kaikilla sivuilla | kokoelmarunko 3 | 24.12.2026 |
| Linkit muualle | `runko3/Osat.tsx` → `Muualla` | kokoelmarunko 3 | 24.12.2026 |
| Näytä kaikki n | `runko3/NaytaKaikki.tsx` | kokoelmarunko 3 | 24.12.2026 |
| Hubin hero (koukku, tilarivi, päivän peli, teksti, pelien laatat) | `hubi/Hubipohja.tsx` → `HubiHero` | perhehubit | Heikin design 30.12.2026, lopullinen hyväksyntä esikatselusta |
| Hubin rivi | `korttirivi/KorttiRivi.tsx` → `HubRivit` | pelimuotojen hubit | 12.11.2026 |
| Hubin hero | `korttirivi/HubHero.tsx` | pelimuotojen hubit | 12.11.2026 |
| Näin pelaat | `ohjeet/NainPelaat.tsx` | kaikki pelimuodot | 22.11.2026 |
| Pelin tuloskortti (pelin oma väri, tulos, uusi kierros ja Jaa peli) | `jatko/Tulosrunko.tsx`, `pelikehys/PeliTulos.tsx` | kaikkien pelien tulos; 400 px tietokoneella, koko leveys alle 1024 px | 2.1.2027, mallit 1–4 |
| Seuraava peli auki (limekehys, ensimmäinen tehtävä, aihenapit) | `jatko/SeuraavaKortti.tsx`, tehtävät `jatko/Tehtavat.tsx` ja `jatko/Pulma.tsx` | kaikkien pelien tulos | 2.1.2027, mallit 1–4 ja katselmus |
| Jaa peli | `jako/JaaPainike.tsx` (`laji="peli"`) → `jako/JakoIkkuna.tsx` | kaikkien pelien tulos | 17.12.2026, laajennettu 27.12.2026 |
| Jaa visa | `tulos/JaaVisa.tsx` → `jako/JaaPainike.tsx` → `jako/JakoIkkuna.tsx` | visojen, megavisojen, kuvavisojen, viikkovisan ja äänivisojen tulos, kokoelmasivun avausvisan tulos | 27.12.2026 |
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
| Tupla tai kuitti, leveä | `runko3/TuplaLevea.tsx` | promokaista | 25.12.2026 |
| Visakortin vaakamuoto | `runko3/Osat.tsx` → `Sisaltoosio` (`data-vaaka`), kun rivillä on 1–2 visaa | kokoelmarunko 3 | 25.12.2026 |
| Ajankohtaista nyt -laatikko | `runko3/Osat.tsx` → `Ajankohtaista`, enintään kolme rinnakkain | kokoelmarunko 3 | 25.12.2026 |
