# Cowork-brief: lisää aineistoa joulupeleihin (14.12.2026)

**Tausta.** Juhlat-sivun kolmessa joulupelin kortissa on 14.12.2026 alkaen päivän oikea haaste, ja pelaaja vastaa suoraan
kortista. Haaste vaihtuu joka päivä 1.12.–6.1. Kumpi?-kortissa kysytään nyt vain laulun tai elokuvan ilmestymistä ja
lipputuloja. Heikki haluaa mukaan ihmisiä ja tarinoita, esimerkiksi:

> Kumpi näytteli pääosaa elokuvassa Yksin kotona? **Macaulay Culkin** vai Elijah Wood

**Aikataulu.** Erä 1 (kohta 1, elokuvat) ensin ja mieluiten 17.12. mennessä, jotta siitä on hyötyä ennen aattoa. Muut
osat perässä heti, kun ne ovat valmiit.

**Toimitus.** Kaksi JSON-tiedostoa, ei kirjoituksia kantaan. Kannan kysymystaulu `kumpi_visakysymykset` hyväksyy vain
visoista poimittuja kysymyksiä, joten Claude Code vie aineiston peliin Heikin luvalla.

## 1. Kumpi? – uudet kysymykset (40–50 kpl) → `joulu-kumpi.json`

| Erä | Aihe | Määrä | Esimerkkejä kysymystyypistä (faktat tarkistettava) |
|---|---|---|---|
| 1 | Jouluelokuvat: pääosat, ohjaajat, roolihahmot, tapahtumapaikat | 25 | Kumpi näytteli [pääosaa] elokuvassa Elf? · Kummassa kaupungissa Die Hard [tapahtuu]? |
| 2 | Joululaulut: kuka esitti, kuka sävelsi tai sanoitti | 10–15 | Kumpi [levytti] laulun Joulumaa? |
| 3 | Joulu televisiossa: joulukalenterit, Lumiukko, joulurauhan julistus | 5–10 | Kumpi [joulukalenteri] esitettiin Ylellä ensin? |

Elokuvat ovat niitä, jotka suomalainen on nähnyt televisiosta: Yksin kotona 1–2, Die Hard, Love Actually, Elf, Grinch,
Gremlins, The Holiday, Polar Express, Joulupukki ja noitarumpu, Joulutarina, Rare Exports, Lumiukko, Klaus, Paha pukki.
Kotimaisia vähintään viisi kysymystä.

```json
{
  "kysymys": "Kumpi näytteli [pääosaa] elokuvassa Yksin kotona?",
  "oikea": "Macaulay Culkin", "vaara": "Elijah Wood",
  "oikea_fakta": "Kevin McCallister", "vaara_fakta": null,
  "vaikeus": "helppo", "era": 1, "lahde": "https://…"
}
```

**Säännöt**
- Kysymys alkaa sanalla Kumpi, Kumman, Kummassa tms. ja on enintään 66 merkkiä. Hakasulkeissa yksi korostettava sana.
- Kysymyksen ymmärtää yksinään. Elokuvan tai laulun nimi on aina kysymyksessä.
- Vaihtoehto enintään 30 merkkiä, fakta enintään 28 merkkiä.
- Luonnollista puhuttua suomea. Ei "Kumpi laulu on vanhempi?" vaan "Kumpi laulu ilmestyi ensin?".
- Väärä vaihtoehto on samanlainen ja samalta ajalta: toinen lapsitähti, toinen saman ajan toimintatähti. Se ei saa olla
  missään mielessä oikein. Tarkista, ettei väärä näyttelijä ole samassa elokuvassa.
- Elokuvista, joista on useita versioita (Grinch 2000 ja 2018), vuosi kysymykseen.
- Vaikeus: noin 15 helppoa, 20 keskivaikeaa ja loput vaikeita. Helppo tarkoittaa, että useimmat suomalaiset 30–60-vuotiaat tietävät.
- Ulkomaisia nimiä ei käännetä, ellei suomennos ole yleisesti käytössä.

## 2. Kaksi totta, yksi tarua – uudet aiheet (6–8 kpl) → `joulu-kaksi-totta.json`

Lyhyitä kolmikoita on nyt 24, mutta kausi on 37 päivää. Tavoite on, ettei yksikään kortti toistu: tarvitaan vähintään
**15 uutta tarua, jotka kelpaavat korttiin**.

Aiheita: Yksin kotona, Joulupukki ja Korvatunturi, joulukuusi, glögi ja piparit, riisipuuro ja manteli, Joulupukin
kuuma linja, Lumiukko-animaatio, joulukalenterit. Nykyiset aiheet, joita ei tarvita lisää: joulukinkku, kinkkutemppu,
lipeäkala, imelletty perunalaatikko, rosolli, joulutorttu, joulutähti, joulukortit, pikkujoulut, Lucian päivä, uusi
vuosi, piparkakkukaupunki, joululaulut, joulurauhan julistus.

Muoto on sama kuin tiedostossa `apps/tietoniekka/lib/kaksitotta/data/joulu.json`:

```json
{
  "id": "joulukuusi", "nimi": "Joulukuusi", "tarkenne": "Olohuoneen kunkku",
  "faktat": [
    { "id": "kuusi-…", "ryhma": "alkupera", "taso": 1, "tosi": "…", "taru": "…", "lahde": "https://…" }
  ]
}
```

**Säännöt**
- Joka aiheessa 5–6 faktaa vähintään neljästä eri ryhmästä (`ryhma`). Saman ryhmän faktat eivät tule samaan korttiin.
- Väite enintään **68 merkkiä**, jotta kolme mahtuu korttiin. Tarkenne enintään 24 merkkiä.
- Taru on tosiväite, josta yksi asia on vaihdettu. Pituusero enintään 25 merkkiä. `taru` on `null`, jos hyvää ei löydy.
- **Taru ei ole väärä vuosiluku.** Vaihdettu asia on esine, paikka, tekijä tai tapa, jonka lukija näkee mielessään.
- Tosi väite voi olla yllättävä ja taru uskottava. Kolmikon pitää saada aikaan "ei kai tuo voi olla totta".
- Vähintään kolme tarua joka aiheessa tasolla 1 tai 2. Taso 3 ei tule korttiin.

## 3. Faktat ja päällekkäisyys

- Jokaiselle kysymykselle ja faktalle lähde, joka on avattu ja luettu. Jos lähteet ovat eri mieltä, kohde jää pois.
- Ei mitään, minkä vuosi voi muuttaa, esimerkiksi "uusin" tai "eniten tähän mennessä".
- Peli ei saa paljastaa jouluvisojen vastauksia. Yksin kotona -esimerkki on Heikin hyväksymä poikkeus, vaikka se on jo
  visassa Joulun klassikot. Hae vastaukset ennen aloittamista:

```sql
select q.slug, x.question_text,
  (select a->>'text' from jsonb_array_elements(x.answers) a where (a->>'is_correct')::boolean) oikea
from quizzes q join questions x on x.quiz_id = q.id
where q.platform = 'tietoniekka' and q.status = 'published' and (q.slug ilike '%joul%' or q.slug ilike '%lucia%')
order by q.slug, x.sort_order;
```

## 4. Palautus

Tiedostojen lisäksi lyhyt yhteenveto: määrät erittäin ja vaikeuksittain, pois jätetyt kohteet syineen ja kohdat, joista
Heikin pitää päättää.
