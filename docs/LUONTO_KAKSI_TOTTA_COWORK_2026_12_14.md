# Cowork-brief: Luonnon Kaksi totta, yksi tarua (14.12.2026)

**Tausta.** Luonto-sivu saa samanlaiset pelikortit kuin Juhlat: kortissa on päivän oikea haaste, ja pelaaja vastaa
suoraan kortista. Kumpi? ja Järjestä ovat valmiina. Tästä pelistä puuttuu koko aineisto.

**Toimitus.** Yksi tiedosto `luonto-kaksi-totta-era2.json` ja lyhyt yhteenveto. Ei kirjoituksia kantaan. Claude Code vie
aineiston peliin Heikin luvalla.

**Eteneminen kahdessa erässä**
1. **Erä 1: viisi aihetta** – hirvi, siili, kurki, Saimaa ja mustikka. **VALMIS, Heikki hyväksyi sävyn 14.12.2026.** Älä muuta näitä.
2. **Erä 2: 20 aihetta lisää. TEE TÄMÄ NYT.** Palauta vain uudet 20 aihetta tiedostossa `luonto-kaksi-totta-era2.json`. Yhteensä aiheita on sitten 25.

## 1. Tavoite

- 25 aihetta, joka aiheessa **6–8 faktaa vähintään viidestä eri ryhmästä**.
- Joka aiheessa **vähintään kolme tarua tasolla 1 tai 2**. Näin kortteja on yli 60 eikä sama toistu kahteen kuukauteen.
- Taso 1: moni suomalainen tietää. Taso 2: luonnosta kiinnostunut voi muistaa. Taso 3: harva tietää, ei tule sivun korttiin.

Hyvä kolmikko saa aikaan ajatuksen "ei kai tuo voi olla totta". Tosi väite saa olla yllättävä ja tarun pitää olla uskottava.

## 2. Aiheet

Sarakkeessa "Ei käytetä" on asioita, joita kysytään jo visoissa. Ne eivät saa olla väitteissä, eivät tosina eivätkä taruina.
Lista ei ole täydellinen, joten tee myös kohdan 5 haku.

| Ryhmä | Aihe | Ei käytetä |
|---|---|---|
| **Nisäkkäät** (9) | Hirvi | Suomen suurin luonnonvarainen eläin |
| | Poro | ultraviolettinäkö, paliskunta, ei nuku talviunta |
| | Siili | horroksen ero karhun talviuneen |
| | Majava | suurin jyrsijä, patoaltaat ja tavi, kanadanmajavan istutus |
| | Orava | pysyy talvella hereillä |
| | Kettu | kilpailu naalin kanssa |
| | Metsäjänis | muuttuu talveksi valkoiseksi |
| | Liito-orava | ihopoimu, Nuuksion tunnuseläin |
| | Lepakot | kaikuluotaus |
| **Linnut** (5) | Laulujoutsen | kansallislintu |
| | Kurki | tanssi ja toitotus, pesii maassa |
| | Käki | munii muiden pesiin |
| | Harakka | – |
| | Korppi | – |
| **Muut eläimet** (4) | Hauki | kutuaika |
| | Kyy | ainoa myrkkykäärme, synnyttää poikasia, ero rantakäärmeeseen |
| | Hyttynen | – |
| | Kimalainen | – |
| **Kasvit ja sienet** (3) | Mustikka | sininen malto, ero juolukkaan |
| | Lakka | raakileet punaisia, nimet hilla ja muurain |
| | Kantarelli | ero valevahveroon |
| **Paikat** (5) | Saimaa | kaikki saimaannorppaan liittyvä |
| | Inarijärvi | Suomen kolmanneksi suurin järvi |
| | Lappajärvi | – |
| | Saana | – |
| | Bengtskär | maihinnousu jatkosodassa |
| **Ilmiöt** (2) | Yötön yö ja kaamos | kaamoksen kesto Utsjoella, vaikutus tunturikasveihin |
| | Maankohoaminen | 8 mm vuodessa, jäätikön sulaminen syynä, Merenkurkku nopeimpana |

Aiheita on 28, joten kolme heikointa saa jättää pois. Uuden aiheen saa ehdottaa tilalle.

**Näistä ei tehdä aihetta**, koska niistä on oma visa: karhu, merikotka, kuikka, metso, naali, saimaannorppa, revontulet, Itämeri.

## 3. Muoto

Sama kuin tiedostossa `apps/tietoniekka/lib/kaksitotta/data/joulu.json`. Koko tiedosto on muotoa `{ "aiheet": [ … ] }`.

```json
{
  "id": "hirvi", "nimi": "Hirvi", "tarkenne": "Metsän sarvipää",
  "liittyy": [],
  "faktat": [
    { "id": "hirvi-sarvet", "ryhma": "sarvet", "taso": 1,
      "tosi": "Hirvisonni pudottaa sarvensa joka vuosi ja kasvattaa uudet.",
      "taru": "Hirvisonni kasvattaa samoja sarvia koko elämänsä ajan.",
      "lahde": "https://…" }
  ]
}
```

Esimerkki näyttää vain muodon ja tyylin. Tarkista senkin fakta lähteestä.

- **`ryhma`**: samaa yksityiskohtaa koskevat faktat samaan ryhmään. Saman ryhmän faktat eivät tule samaan korttiin.
- **`liittyy`**: aiheet, joiden faktat voivat paljastaa tämän aiheen tarun. Muuten tyhjä lista.
- **`id`**: pienet kirjaimet, ei ääkkösiä, alkaa aiheen tunnuksella. Jokainen id esiintyy vain kerran.
- **`taru`** on `null`, jos hyvää ei löydy. Silloin faktaa käytetään vain totena.

## 4. Väitteiden säännöt

**Pituus ja kieli**
- Väite enintään **68 merkkiä**, jotta kolme mahtuu korttiin. Tarkenne enintään 24 merkkiä.
- Tarkenne ei paljasta mitään väitteistä.
- Toden ja tarun pituusero enintään 25 merkkiä. Pisin väite ei saa olla aina tosi.
- Luonnollista puhuttua suomea, kokonainen lause. Väitteen ymmärtää ilman muita väitteitä.

**Taru**
- Taru on tosi väite, josta on vaihdettu **yksi asia**: tapa, paikka, ruumiinosa, ruoka, esine tai tekijä. Lukija näkee sen mielessään.
- **Taru ei ole pelkkä väärä luku tai vuosi.** Luku kelpaa vain, jos ero on niin suuri, että se yllättää.
- **Tarun pitää olla todistettavasti väärä.** Luonnossa on paljon poikkeuksia: "syö vain kasveja" voi olla väärin yhdenkin
  havainnon takia, ja "ei koskaan ui" voi olla lähes totta. Vältä sanoja aina, ei koskaan, vain ja ainoa.
- Yleinen harhaluulo on hyvä taru, kun lähde kumoaa sen selvästi.
- Aiheen toinen fakta ei saa kumota tarua. Muuten kortti ratkeaa päättelemällä.

**Turvallisuus**
- Ei tarua, josta voi olla vahinkoa, jos joku muistaa sen totena. Tämä koskee syötäviä ja myrkyllisiä kasveja ja sieniä,
  kyyn puremaa, eläinten kohtaamista ja jäällä liikkumista. Sienistä ja marjoista vain väitteitä, jotka eivät liity syömiseen
  tai tunnistamiseen.

## 5. Faktat ja päällekkäisyys

- Jokaisella faktalla on lähde, jonka olet avannut ja lukenut. Lähteen pitää tukea totta väitettä **ja** kumota taru.
- Ensisijaiset lähteet: Luontoportti, Luonnonvarakeskus, Metsähallitus (luontoon.fi), Suomen Lajitietokeskus, BirdLife
  Suomi, Suomen ympäristökeskus, Ilmatieteen laitos, Geologian tutkimuskeskus, Maanmittauslaitos ja Yle. Wikipedia kelpaa, jos parempaa ei ole.
- Väitteen pitää koskea Suomessa elävää lajia. Ulkomailla elävän lähisukulaisen tieto ei kelpaa.
- Jos lähteet ovat eri mieltä, fakta jää pois.
- Ei mitään, minkä vuosi voi muuttaa: kannan koko, uhanalaisuus, "eniten tällä hetkellä".
- Jos väitteessä on luku, joka on jo tietokannassa, käytä samaa lukua. Muuten kaksi peliä väittää eri asiaa.

**Visojen vastaukset.** Hae ensin kaikki Luonnon visojen ja muutaman lähellä olevan visan kysymykset:

```sql
select q.slug, x.question_text,
  (select a->>'text' from jsonb_array_elements(x.answers) a where (a->>'is_correct')::boolean limit 1) oikea
from quizzes q join questions x on x.quiz_id = q.id
where q.platform in ('tietoniekka', 'both') and q.status = 'published'
  and (q.collection = 'luonto' or q.slug in ('elainten-supervoimat-aistit-ja-ennatykset', 'suomen-majakat',
    'elava-planeetta-liikkuu-jalkojesi-alla', 'saariselka-tunturit-ja-tarinat', 'saamelainen-suomi-visa',
    'joulupukin-visa-lapsille'))
order by q.slug, x.sort_order;
```

**Kannan luvut** aiheittain (vaihda nimi):

```sql
select e.name, a.attr_key, a.metric, a.num_value, a.display_value, a.source
from fact_entities e join fact_attributes a on a.entity_id = e.id
where e.name in ('Hirvi', 'Kurki', 'Saimaa') order by 1, 2;
```

### Opit erästä 1 (14.12.2026)

Korjattu erä 1 on tiedostossa `docs/luonto-kaksi-totta-era1.json`. Käytä sitä sävyn mallina.

- **Yllättävyys ratkaisee.** Enintään kaksi oppikirjafaktaa aihetta kohden (kiima-aika, heimo, rauhoitus, yöeläin). Loput
  sellaisia, jotka pelaaja haluaa kertoa eteenpäin: hirvet laskevat pyllymäkeä, kurjen selän ruoste tulee suovedestä.
- **Yllättävä tosi ilman tarua on arvokas.** Merkitse `taru: null` ja pidä fakta mukana.
- **Lähteen pitää sanoa sama asia kuin väite.** Puolukan talvesta kertova sivu ei todista, että mustikka pudottaa lehtensä.
- **Lähde, joka ei aukea, ei ole lähde.** Vaihda se tai jätä fakta pois.
- **Osoitteet oikein:** `fi.wikipedia.org`, ei `wikipedia.com`, `wikiwand.com` eikä keskustelusivuja (`Talk:`).
- **Yhden ihmisen mielipide ei ole fakta.** Sanat "harvoin" ja "yleensä" eivät pelasta epävarmaa väitettä.
- **Tarkka sana:** Saimaa on neljänneksi suurin *luonnonjärvi*, koska Euroopassa on suurempia tekojärviä.

## 6. Tarkista ennen palautusta

- Jokainen väite ≤ 68 merkkiä, jokainen tarkenne ≤ 24 merkkiä, pituusero ≤ 25.
- Joka aiheessa vähintään viisi ryhmää ja vähintään kolme tarua tasolla 1–2.
- Yksikään id ei toistu, ja jokaisella faktalla on lähdelinkki.
- Mikään väite ei paljasta visan vastausta.
- Lue jokainen taru vielä kerran kysyen: voiko tämä sittenkin olla totta?

## 7. Yhteenveto

- Aiheet, faktojen määrä ja tarujen määrä tasoittain.
- Pois jätetyt aiheet ja faktat syineen.
- Kohdat, joista olet epävarma tai joista Heikin pitää päättää.
