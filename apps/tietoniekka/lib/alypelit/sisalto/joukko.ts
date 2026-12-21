// ÄLYPELIT 1.0 — Kuka kuuluu joukkoon? / Mitkä kuuluvat joukkoon? (Heikki 18.12.2026, paketti Alypelit-1.0, proto 1.4).
// Sarja = kolme tehtävää samasta aiheesta (yksi päivä). Pysyvä järjestys: uudet sarjat aina loppuun, id:t eivät muutu.
// Tarkistin: node scripts/run-ts.cjs scripts/alypelit-joukko.ts (rakenne + koneelliset viitejoukot).
//
// Toimitussäännöt (tarkistettu jokaisessa tehtävässä, kirjattu kommenttiin "Vaihtoehdot:"):
//  - Ehto on tarkistettava fakta. Kumpikaan harhautin ei täytä sitä.
//  - Mikään muu kuuden vaihtoehdon pari ei täytä ilmeistä vaihtoehtoista ehtoa, joka sopisi myös kolmeen
//    lähtönimeen. Jos vaihtoehtoinen ehto sopii kolmeen tai useampaan vaihtoehtoon, se ei anna yksiselitteistä
//    paria; tällaiset on silti kirjattu.
//  - Sarjan sisällä sama nimi ei toistu, eikä sama ehto toistu koko aineistossa.
//  - Ei ehtoja, jotka muuttuvat pian ("nykyinen …"). Muotoilu aina menneessä/pysyvässä muodossa.
// j-001 ja j-002 ovat proto 1.4:n hyväksytyt sarjat; j-002:sta korjattu kaksi harhautinta (ks. kommentit).

import type { JoukkoSarja, JoukkoTehtava } from "../tyypit";

const t = (
  lahto: [string, string, string],
  oikeat: [string, string],
  vaarat: [string, string, string, string],
  vihje: string,
  perustelu: string,
): JoukkoTehtava => ({ lahto, oikeat, vaarat, vihje, perustelu });

const HENKILOT = "Kuka kuuluu joukkoon?" as const;
const PAIKAT = "Mitkä kuuluvat joukkoon?" as const;

export const JOUKKOSARJAT: JoukkoSarja[] = [
  {
    id: "j-001",
    aihe: "Tunnetut suomalaiset",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "Proto 1.4. Euroviisuedustajat Yle/eurovision.tv, presidentit tpk.fi, F1-voitot (fact_attributes f1_wins).",
    tehtavat: [
      // Vaihtoehdot: lähtönimet ovat eri vuosikymmeniltä ja sekä yhtyeitä että soolo-artisteja → ei aikakausi- eikä
      // yhtyepareja. Tarkistettu 18.12.: UMK 2026 voittivat Linda Lampenius ja Pete Parkkonen ("Liekinheitin")
      // → ei harhauttimissa. Juice Leskinen, Eppu Normaali, Haloo Helsinki! ja Vesala eivät ole olleet Euroviisuissa.
      t(["Lordi", "Käärijä", "Katri Helena"], ["Laila Kinnunen", "Blind Channel"],
        ["Haloo Helsinki!", "Juice Leskinen", "Eppu Normaali", "Vesala"],
        "Mieti kansainvälistä laulukilpailua.", "Kaikki viisi ovat edustaneet Suomea Euroviisuissa."),
      // Vaihtoehdot: "pääministeri" (Koivisto, Kekkonen; Halonen ei) ei sovi lähtöön. Holkeri oli presidenttiehdokas, ei presidentti.
      t(["Tarja Halonen", "Mauno Koivisto", "Urho Kekkonen"], ["Risto Ryti", "Martti Ahtisaari"],
        ["Harri Holkeri", "Sanna Marin", "Paavo Lipponen", "Esko Aho"],
        "Heillä on ollut sama virka.", "Kaikki viisi ovat toimineet Suomen tasavallan presidentteinä."),
      // Kovalainen: Unkarin GP 2008 (f1_wins=1). Rallikuljettajat eivät ole voittaneet F1-osakilpailua.
      // Vaihtoehdot: "maailmanmestari" (Häkkinen, Räikkönen, Rosberg) sopisi neljään ralli-MM-kuljettajaan → ei yksiselitteistä paria.
      t(["Mika Häkkinen", "Kimi Räikkönen", "Keke Rosberg"], ["Valtteri Bottas", "Heikki Kovalainen"],
        ["Tommi Mäkinen", "Marcus Grönholm", "Juha Kankkunen", "Kalle Rovanperä"],
        "Heitä yhdistää ruutulippu ja palkintopallin korkein askelma.", "Kaikki viisi ovat voittaneet Formula 1 -osakilpailun."),
    ],
  },
  {
    id: "j-002",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Proto 1.4. Pääkaupungit ja saarivaltiot: valtioiden viralliset tiedot; napapiiri: karttatarkistus.",
    tehtavat: [
      // Vaihtoehdot: kaikki kuusi ovat Euroopassa. "Yli miljoona asukasta" sopisi Milanoon ja Müncheniin, mutta
      // Oslo jää alle → heikko kilpaileva tulkinta, hyväksytty protossa.
      // Faktantarkistus 18.12.: München on Baijerin osavaltion pääkaupunki → perustelu "itsenäisten valtioiden".
      t(["Berliini", "Pariisi", "Wien"], ["Rooma", "Oslo"], ["Milano", "Bergen", "Lyon", "München"],
        "Mieti kaupunkien hallinnollista asemaa.", "Kaikki viisi ovat itsenäisten valtioiden pääkaupunkeja."),
      // Korjaus protoon: Tanska → Liettua (napapiiri kulkee Grönlannin, eli Tanskan kuningaskunnan, kautta).
      // Vaihtoehdot: Nato sopii viiteen vaihtoehtoon → ei paria. Yhdysvallat (Alaska) ei ole vaihtoehdoissa.
      t(["Kanada", "Norja", "Ruotsi"], ["Suomi", "Venäjä"], ["Viro", "Liettua", "Puola", "Saksa"],
        "Mieti pohjoista napapiiriä.", "Pohjoinen napapiiri kulkee kaikkien viiden valtion kautta."),
      // Korjaus protoon: Chile ja Italia → Portugali ja Malesia (Chile + Italia olisivat täyttäneet ehdon
      // "tulivuorimaa", joka sopii myös Japaniin, Islantiin ja Uuteen-Seelantiin). Malesialla on maaraja (Borneo).
      t(["Japani", "Islanti", "Uusi-Seelanti"], ["Madagaskar", "Sri Lanka"], ["Vietnam", "Thaimaa", "Portugali", "Malesia"],
        "Pääseekö naapurimaahan maitse?", "Kaikki viisi ovat saarivaltioita ilman maarajaa."),
    ],
  },
  {
    id: "j-003",
    aihe: "Urheilu",
    otsikko: HENKILOT,
    kuva: "urheilu",
    lahde: "fact_attributes (wrc_titles, stanley_cups, oly_golds, oly_medals) 18.12.2026; WRC- ja NHL-tilastot.",
    tehtavat: [
      // Mikkola 1983, Rovanperä 2022–23. Harhauttimet: ei MM-titteliä (Hirvonen 4 × kakkonen, Latvala wrc_titles=0).
      // Vaihtoehdot: "useita MM-titteleitä" sopisi vain Rovanperään → ei paria.
      t(["Tommi Mäkinen", "Marcus Grönholm", "Juha Kankkunen"], ["Kalle Rovanperä", "Hannu Mikkola"],
        ["Jari-Matti Latvala", "Mikko Hirvonen", "Esapekka Lappi", "Teemu Suninen"],
        "Mieti sorateiden arvokkainta mestaruutta.", "Kaikki viisi ovat voittaneet rallin maailmanmestaruuden."),
      // Tikkanen 5, Timonen 1 (2015). Harhauttimet: stanley_cups=0, kaikki lopettaneet (ei muutu).
      // Vaihtoehdot: "hyökkääjät" sopii Tikkaseen, Koivuihin ja Peltoseen (4) → ei paria. "Hall of Fame" vain Kurri/Selänne.
      t(["Jari Kurri", "Teemu Selänne", "Aleksander Barkov"], ["Esa Tikkanen", "Kimmo Timonen"],
        ["Saku Koivu", "Mikko Koivu", "Pekka Rinne", "Ville Peltonen"],
        "Pokaali, johon voittajien nimet kaiverretaan.", "Kaikki viisi ovat voittaneet Stanley Cupin."),
      // Korjus keihäs 1988, Mäkelä-Nummela trap 2008. Pitkämäellä olympiapronssi, ei kultaa.
      // Vaihtoehdot: "olympiamitali" sopii myös Pitkämäkeen → kolme vaihtoehtoa, ei paria. "Miehet" sopii neljään.
      t(["Paavo Nurmi", "Lasse Virén", "Pertti Karppinen"], ["Tapio Korjus", "Satu Mäkelä-Nummela"],
        ["Tero Pitkämäki", "Annimari Korte", "Lauri Markkanen", "Teemu Pukki"],
        "Kesä, olympialaiset ja palkintopallin korkein kohta.", "Kaikki viisi ovat voittaneet kesäolympialaisten kultamitalin."),
    ],
  },
  {
    id: "j-004",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "SYKE vesistöaineisto (laskujoet), Museovirasto (linnojen ajoitus), Valtioneuvoston asetus kuntien kielellisestä asemasta 2023–2027.",
    tehtavat: [
      // Kokemäenjoki → Selkämeri, Iijoki → Perämeri (molemmat Pohjanlahtea). Kymijoki/Vantaanjoki/Porvoonjoki → Suomenlahti, Vuoksi → Laatokka.
      // Vaihtoehdot: "Lapin joet" (Kemi-, Tornionjoki) ei sovi Oulujokeen. "Suomenlahteen laskevat" sopii kolmeen harhauttimeen → ei sovi lähtöön.
      t(["Kemijoki", "Oulujoki", "Tornionjoki"], ["Kokemäenjoki", "Iijoki"],
        ["Kymijoki", "Vuoksi", "Vantaanjoki", "Porvoonjoki"],
        "Seuraa vettä mereen asti.", "Kaikki viisi jokea laskevat Pohjanlahteen."),
      // Kastelholma 1380-l., Raasepori 1370-l. Suomenlinna 1748, Svartholma 1700-l., Bomarsund 1830-l., Kajaanin linna 1600-l.
      // Vaihtoehdot: "rannikolla" sopii useaan harhauttimeen mutta ei Hämeen linnaan → ei sovi lähtöön.
      t(["Turun linna", "Hämeen linna", "Olavinlinna"], ["Kastelholma", "Raaseporin linna"],
        ["Suomenlinna", "Bomarsund", "Svartholma", "Kajaanin linna"],
        "Mieti, milloin muurit on rakennettu.", "Kaikki viisi ovat keskiaikaisia linnoja."),
      // Kaksikieliset 2023–2027: Helsinki, Vaasa, Turku, Porvoo, Kokkola. Harhauttimet yksikielisiä suomenkielisiä.
      // Vaihtoehdot: "rannikkokaupunki" antaa saman parin (harhauttimet sisämaassa). "Yliopisto" sopisi vain Jyväskylään.
      t(["Helsinki", "Vaasa", "Turku"], ["Porvoo", "Kokkola"], ["Kouvola", "Lahti", "Jyväskylä", "Mikkeli"],
        "Katso katukylttejä tarkemmin.", "Kaikki viisi ovat virallisesti kaksikielisiä kaupunkeja."),
    ],
  },
  {
    id: "j-005",
    aihe: "Tunnetut suomalaiset",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "valtioneuvosto.fi (pääministerit), nobelprize.org, eduskunta.fi (puhemiehet); celebrities 18.12.2026.",
    tehtavat: [
      // Harhauttimet olivat ministereitä mutta eivät pääministereitä eivätkä puoluejohtajia (Kanerva ei ollut Kokoomuksen pj).
      // Vaihtoehdot: "ministeri" sopii kaikkiin kuuteen → ei paria. "Puolueen puheenjohtaja" vain Aho ja Vanhanen = sama pari.
      t(["Sanna Marin", "Juha Sipilä", "Paavo Lipponen"], ["Esko Aho", "Matti Vanhanen"],
        ["Tarja Halonen", "Erkki Tuomioja", "Elisabeth Rehn", "Ilkka Kanerva"],
        "He ovat johtaneet hallitusta.", "Kaikki viisi ovat toimineet Suomen pääministereinä."),
      // Sillanpää 1939, Virtanen 1945, Ahtisaari 2008, Granit 1967, Holmström 2016 (taloustieteen muistopalkinto,
      // ei varsinainen Nobel → perustelu täsmennetty 18.12.). Vihje pitää: rauhanpalkinto Oslossa, muut Tukholmassa 10.12.
      // Vaihtoehdot: "kirjailija" ei sovi Virtaseen. "Kuollut" sopii Granitiin ja kolmeen harhauttimeen → ei paria.
      t(["F. E. Sillanpää", "A. I. Virtanen", "Martti Ahtisaari"], ["Ragnar Granit", "Bengt Holmström"],
        ["Väinö Linna", "Mika Waltari", "Linus Torvalds", "Jean Sibelius"],
        "Tukholman ja Oslon joulukuinen juhla.",
        "Kaikki viisi ovat saaneet Nobel-palkinnon tai taloustieteen Nobel-muistopalkinnon."),
      // Uosukainen 1994–2003, Niinistö 2007–11, Halla-aho 2023–, Heinäluoma 2011–15, Risikko 2018–19.
      // Vaihtoehdot: "Kokoomus" (Uosukainen, Niinistö) ei sovi Halla-ahoon. Harhauttimet eivät ole olleet puhemiehiä.
      // Korjaus 18.12.: Li Andersson → Annika Saarikko. Lähtönimet ovat kaikki olleet presidenttiehdokkaita
      // (2000, 2006–2024, 2024), ja Soini (2006, 2012) + Andersson (2024) olisivat antaneet kilpailevan parin.
      t(["Riitta Uosukainen", "Sauli Niinistö", "Jussi Halla-aho"], ["Eero Heinäluoma", "Paula Risikko"],
        ["Timo Soini", "Päivi Räsänen", "Annika Saarikko", "Antti Kaikkonen"],
        "Mieti, kuka johtaa täysistuntoa.", "Kaikki viisi ovat toimineet eduskunnan puhemiehinä."),
    ],
  },
  {
    id: "j-006",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "fact_attributes eu_join_year (18.12.2026), lib/rajanaapurit/maat.json (maanosat), Tonavan varren kaupungit.",
    tehtavat: [
      // Iso-Britannia erosi EU:sta 2020. Vaihtoehdot: "Schengen" sopii vain Kroatiaan (harhauttimet eivät ole Schengenissä).
      // "Nato" ei sovi Itävaltaan.
      t(["Ruotsi", "Viro", "Itävalta"], ["Irlanti", "Kroatia"], ["Iso-Britannia", "Serbia", "Ukraina", "Albania"],
        "Mieti yhteistä unionia.", "Kaikki viisi ovat Euroopan unionin jäsenmaita."),
      // maat.json: Egypti, Kenia, Marokko, Etiopia, Ghana = Afrikka; harhauttimet Aasia.
      // Vaihtoehdot: "arabimaa" ja "Välimeren rannalla" eivät sovi Keniaan.
      t(["Egypti", "Kenia", "Marokko"], ["Etiopia", "Ghana"], ["Jordania", "Turkki", "Saudi-Arabia", "Libanon"],
        "Katso karttaa maanosittain.", "Kaikki viisi ovat Afrikan valtioita."),
      // Belgrad ja Bratislava ovat Tonavan varrella; Praha (Vltava), Varsova (Veiksel), Zagreb ja Ljubljana (Sava/Ljubljanica) eivät.
      // Vaihtoehdot: "pääkaupunki" ei sovi Linziin. "Entinen Itävalta-Unkari" sopii neljään vaihtoehtoon → ei paria.
      t(["Wien", "Budapest", "Linz"], ["Belgrad", "Bratislava"], ["Praha", "Varsova", "Zagreb", "Ljubljana"],
        "Seuraa Keski-Euroopan suurinta jokea.", "Kaikki viisi kaupunkia sijaitsevat Tonavan varrella."),
    ],
  },
  {
    id: "j-007",
    aihe: "Musiikki",
    otsikko: HENKILOT,
    kuva: "stage",
    lahde: "Kansallisbiografia (säveltäjät), yhtyeiden viralliset kokoonpanohistoriat (Nightwish, Hanoi Rocks).",
    tehtavat: [
      // Harhauttimet ovat kirjailijoita. Vaihtoehdot: "1800-luvulla syntynyt" sopii kaikkiin neljään harhauttimeen → ei paria.
      t(["Jean Sibelius", "Oskar Merikanto", "Kaija Saariaho"], ["Einojuhani Rautavaara", "Leevi Madetoja"],
        ["Eino Leino", "Aleksis Kivi", "Juhani Aho", "Minna Canth"],
        "Mieti nuotteja, ei sanoja.", "Kaikki viisi ovat suomalaisia säveltäjiä."),
      // Floor Jansen (laulaja 2013–), Emppu Vuorinen (kitaristi). Harhauttimet: HIM, Children of Bodom, Sonata Arctica, The Rasmus.
      // Vaihtoehdot: "suomalainen" sopii Vuoriseen ja kaikkiin harhauttimiin → ei paria. "Kiteeltä" ei sovi Hietalaan.
      t(["Tarja Turunen", "Tuomas Holopainen", "Marko Hietala"], ["Floor Jansen", "Emppu Vuorinen"],
        ["Ville Valo", "Alexi Laiho", "Tony Kakko", "Lauri Ylönen"],
        "Sinfoninen metalli ja maailmankiertueet.", "Kaikki viisi ovat soittaneet tai laulaneet Nightwishissa."),
      // Razzle (Nicholas Dingley) rumpali 1982–84, Nasty Suicide kitaristi. Harhauttimet eivät ole olleet jäseniä.
      // Vaihtoehdot: "elossa" sopii Nastyyn ja kolmeen harhauttimeen → ei paria.
      t(["Michael Monroe", "Andy McCoy", "Sam Yaffa"], ["Nasty Suicide", "Razzle"],
        ["Remu Aaltonen", "Albert Järvinen", "Pelle Miljoona", "Ismo Alanko"],
        "Glam rockia Lontoossa 1980-luvulla.", "Kaikki viisi ovat soittaneet tai laulaneet Hanoi Rocksissa."),
    ],
  },
  {
    id: "j-008",
    aihe: "Luonto",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Eläin- ja kasvitieteellinen luokittelu (Luomus), IAU:n planeettamääritelmä 2006.",
    tehtavat: [
      // Sammakko, salamanteri, vesilisko ja rupikonna ovat sammakkoeläimiä.
      // Vaihtoehdot: "hännällinen" ja "munii" eivät erottele yksiselitteisesti → ei kilpailevaa paria.
      t(["Krokotiili", "Kilpikonna", "Käärme"], ["Sisilisko", "Kameleontti"],
        ["Sammakko", "Salamanteri", "Vesilisko", "Rupikonna"],
        "Suomukset, ei limainen iho.", "Kaikki viisi ovat matelijoita."),
      // Lehtikuusi on havupuu, vaikka pudottaa neulasensa. Kataja ja marjakuusi ovat havukasveja.
      // Vaihtoehdot: "ikivihreä" ei sovi lehtikuuseen. "Kotoperäinen Suomessa" ei sovi lehtikuuseen.
      t(["Mänty", "Kuusi", "Lehtikuusi"], ["Kataja", "Marjakuusi"], ["Koivu", "Haapa", "Pihlaja", "Tammi"],
        "Lehtien sijaan neulaset.", "Kaikki viisi ovat havupuita tai -pensaita."),
      // Pluto on kääpiöplaneetta (IAU 2006), Kuu kiertolainen, Aurinko tähti, Halley komeetta.
      // Vaihtoehdot: "roomalaisen jumalan nimi" sopii Jupiteriin, Neptunukseen ja Plutoon (3) → ei paria.
      t(["Merkurius", "Venus", "Mars"], ["Jupiter", "Neptunus"], ["Pluto", "Kuu", "Aurinko", "Halleyn komeetta"],
        "Kahdeksan kiertää Aurinkoa.", "Kaikki viisi ovat aurinkokunnan planeettoja."),
    ],
  },
  {
    id: "j-009",
    aihe: "Tunnetut suomalaiset",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "Euroopan komissio (komissaarit), tpk.fi (presidenttien puolisot), Yle/Emma (artistit); celebrities 18.12.2026.",
    tehtavat: [
      // Liikanen 1995–2004, Rehn 2004–14, Katainen 2014–19, Urpilainen 2019–24, Virkkunen 2024–.
      // Vaihtoehdot: "pääministeri" sopii Kataiseen, Stubbiin, Jäätteenmäkeen ja Lipposeen (4) → ei paria; ei sovi lähtöön.
      // "Suomen Pankin pääjohtaja" ei sovi Urpilaiseen.
      t(["Olli Rehn", "Jutta Urpilainen", "Erkki Liikanen"], ["Jyrki Katainen", "Henna Virkkunen"],
        ["Alexander Stubb", "Anneli Jäätteenmäki", "Sirpa Pietikäinen", "Paavo Lipponen"],
        "Brysselin Berlaymont-rakennus.", "Kaikki viisi ovat toimineet Euroopan komissaareina."),
      // Haukio (Niinistö), T. Koivisto, E. Ahtisaari, Arajärvi (Halonen), Innes-Stubb (Stubb).
      // Vaihtoehdot: Halonen oli itse presidentti, ei puoliso. "Naiset" sopii kaikkiin harhauttimiin (4) → ei paria.
      t(["Jenni Haukio", "Tellervo Koivisto", "Eeva Ahtisaari"], ["Pentti Arajärvi", "Suzanne Innes-Stubb"],
        ["Tarja Halonen", "Riitta Uosukainen", "Elisabeth Rehn", "Sanna Marin"],
        "Linnan juhlien vastaanottojono.", "Kaikki viisi ovat Suomen presidentin puolisoita."),
      // Vaihtoehdot: "miehet" sopii Graciakseen, Mikael Gabrieliin, Kari Tapioon ja Sillanpäähän (4) → ei paria.
      t(["Cheek", "Elastinen", "Paleface"], ["Gracias", "Mikael Gabriel"],
        ["Kari Tapio", "Jari Sillanpää", "Arja Koriseva", "Katri Helena"],
        "Riimit ja biitti.", "Kaikki viisi ovat suomalaisia rap-artisteja."),
    ],
  },
  {
    id: "j-010",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Valtiomuodot (CIA World Factbook), Kreikan ja olympiakaupunkien viralliset tiedot (olympics.com).",
    tehtavat: [
      // Harhauttimet ovat tasavaltoja (Ranska, Italia, Saksa ja Kreikka entisiä monarkioita).
      // Vaihtoehdot: "EU" ei sovi Norjaan eikä Japaniin; "Nato" ei Japaniin.
      t(["Norja", "Japani", "Espanja"], ["Tanska", "Thaimaa"], ["Ranska", "Italia", "Saksa", "Kreikka"],
        "Kuka istuu valtaistuimella?", "Kaikki viisi ovat monarkioita."),
      // Kypros ja Malta ovat valtioita, Sisilia kuuluu Italiaan, Mallorca Espanjaan.
      // Vaihtoehdot: "Välimeren saari" sopii kaikkiin kuuteen → ei paria.
      // Korjaus 18.12.: vihje "joilla puhutaan samaa kieltä" osoitti myös Kyprokseen (kreikka virallinen kieli).
      t(["Kreeta", "Rodos", "Korfu"], ["Santorini", "Kos"], ["Kypros", "Malta", "Sisilia", "Mallorca"],
        "Mieti, minkä valtion lippu saarella liehuu.", "Kaikki viisi ovat Kreikan saaria."),
      // Lillehammer 1994, Calgary 1988, Nagano 1998, Sarajevo 1984, Torino 2006. Lahti, Åre, Kitzbühel, Zakopane eivät ole isännöineet.
      // Vaihtoehdot: "pääkaupunki" sopii vain Sarajevoon. "Hiihtokeskus" ei erottele.
      t(["Lillehammer", "Calgary", "Nagano"], ["Sarajevo", "Torino"], ["Lahti", "Åre", "Kitzbühel", "Zakopane"],
        "Talven suurin urheilujuhla.", "Kaikki viisi ovat isännöineet talviolympialaiset."),
    ],
  },
  {
    id: "j-011",
    aihe: "Urheilu",
    otsikko: HENKILOT,
    kuva: "urheilu",
    lahde: "fact_attributes (oly_golds, oly_medals, wch_golds) 18.12.2026; Premier League -tilastot.",
    tehtavat: [
      // Niskanen 3 kultaa, Nieminen 1992. Hämäläinen = Kirvesniemi (kolme kultaa 1984). Harhauttimet: oly_golds=0.
      // Vaihtoehdot: "olympiamitali" sopii Niskaseen, Niemiseen ja Poutiaiseen (3) → ei paria. "MM-kulta" sopii vain Niskaseen.
      t(["Matti Nykänen", "Marja-Liisa Hämäläinen", "Samppa Lajunen"], ["Iivo Niskanen", "Toni Nieminen"],
        ["Kiira Korpi", "Laura Lepistö", "Susanna Pöykiö", "Tanja Poutiainen"],
        "Lunta, jäätä ja olympiakultaa.", "Kaikki viisi ovat voittaneet talviolympialaisten kultamitalin."),
      // Litmanen (Liverpool 2001–02), Forssell (Chelsea, Birmingham). Harhauttimet eivät ole pelanneet Valioliigassa.
      // Vaihtoehdot: "Liverpool" sopii vain Litmaseen. "Maalivahti" ei sovi lähtöön (vain Jääskeläinen).
      t(["Sami Hyypiä", "Teemu Pukki", "Jussi Jääskeläinen"], ["Jari Litmanen", "Mikael Forssell"],
        ["Lukáš Hrádecký", "Roman Eremenko", "Tim Sparv", "Mika Väyrynen"],
        "Englannin pääsarja.", "Kaikki viisi ovat pelanneet Englannin Valioliigassa."),
      // Lillak 1983, Räty 1987, Kinnunen 1991, Parviainen 1999, Pitkämäki 2007 (wch_golds=1). Härkönen ja Rantanen olympiavoittajia, ei MM-kultaa.
      // Vaihtoehdot: "olympiavoittaja" ei sovi lähtöön (Lillak, Pitkämäki, Parviainen eivät). "Olympiamitali" ei sovi Parviaiseen.
      t(["Tiina Lillak", "Tero Pitkämäki", "Aki Parviainen"], ["Seppo Räty", "Kimmo Kinnunen"],
        ["Antti Ruuskanen", "Heli Rantanen", "Arto Härkönen", "Mikaela Ingberg"],
        "Keihäs ja maailmanmestaruus.", "Kaikki viisi ovat keihäänheiton maailmanmestareita."),
    ],
  },
  {
    id: "j-012",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Kuntaluettelo 2026 (maakunnat), SYKE (järvien pinta-alat), UNESCO (Suomen maailmanperintökohteet).",
    tehtavat: [
      // Kemijärvi ja Tornio Lapin maakuntaa; Kuusamo ja Pudasjärvi Pohjois-Pohjanmaata, Kajaani ja Suomussalmi Kainuuta.
      // Vaihtoehdot: "napapiirin pohjoispuolella" sopisi vain Kemijärveen. "Venäjän raja" ei sovi lähtöön.
      t(["Rovaniemi", "Inari", "Kittilä"], ["Kemijärvi", "Tornio"], ["Kuusamo", "Pudasjärvi", "Kajaani", "Suomussalmi"],
        "Mieti maakuntarajoja.", "Kaikki viisi kuntaa kuuluvat Lapin maakuntaan."),
      // Pinta-alat: Saimaa 4 400, Päijänne 1 080, Inarijärvi 1 040, Pielinen ~890, Oulujärvi ~930 km²; seuraavaksi Keitele ~490.
      // Vaihtoehdot: "Itä-Suomi" ei sovi Päijänteeseen/Inarijärveen.
      t(["Saimaa", "Päijänne", "Inarijärvi"], ["Pielinen", "Oulujärvi"], ["Näsijärvi", "Kallavesi", "Pyhäjärvi", "Keitele"],
        "Katso karttaa kauempaa.", "Kaikki viisi kuuluvat Suomen viiden suurimman järven joukkoon."),
      // UNESCO: Suomenlinna, Vanha Rauma, Petäjäveden vanha kirkko, Verla, Sammallahdenmäki, Struven ketju, Merenkurkku.
      // Vaihtoehdot: "linna" sopii Olavinlinnaan ja Turun linnaan, mutta ei Vanhaan Raumaan eikä Verlaan → ei sovi lähtöön.
      t(["Suomenlinna", "Vanha Rauma", "Verla"], ["Petäjäveden kirkko", "Merenkurkku"],
        ["Olavinlinna", "Turun tuomiokirkko", "Koli", "Turun linna"],
        "Kansainvälinen suojelulista.", "Kaikki viisi ovat Unescon maailmanperintökohteita."),
    ],
  },
  {
    id: "j-013",
    aihe: "Suomalaiset tarinat",
    otsikko: HENKILOT,
    kuva: "nostalgia",
    lahde: "Väinö Linna: Tuntematon sotilas (1954); Tove Jansson: Muumi-kirjat; Kalevala (1849).",
    tehtavat: [
      // Harhauttimet: Seitsemän veljestä (Juhani, Simeoni, Aapo) ja Uuno Turhapuro.
      // Vaihtoehdot: "Seitsemän veljestä" sopii kolmeen harhauttimeen mutta ei lähtöön.
      t(["Rokka", "Hietanen", "Lahtinen"], ["Vanhala", "Rahikainen"], ["Juhani", "Simeoni", "Aapo", "Uuno Turhapuro"],
        "Jatkosodan konekiväärikomppania.", "Kaikki viisi ovat Tuntemattoman sotilaan henkilöitä."),
      // Harhauttimet: Risto Räppääjä (Nopola), Heinähattu (Nopola), Herra Huu (Mäkelä), Tatu (Tatu ja Patu).
      // Vaihtoehdot: "naiset" ei sovi Nuuskamuikkuseen.
      t(["Pikku Myy", "Niiskuneiti", "Nuuskamuikkunen"], ["Mörkö", "Haisuli"],
        ["Risto Räppääjä", "Heinähattu", "Herra Huu", "Tatu"],
        "Laakso, jossa talvi nukutaan.", "Kaikki viisi ovat Muumi-tarinoiden hahmoja."),
      // Harhauttimet: Pekka Puupää, Heimo Vesa (Fingerpori), Pertsa ja Kilu.
      // Vaihtoehdot: "Pertsa ja Kilu" muodostavat parin, mutta se ei sovi lähtöön. Ukko/Tapio jätetty pois (esiintyvät Kalevalassa).
      t(["Väinämöinen", "Ilmarinen", "Louhi"], ["Joukahainen", "Kullervo"], ["Pekka Puupää", "Heimo Vesa", "Pertsa", "Kilu"],
        "Lönnrotin kokoamat runot.", "Kaikki viisi ovat Kalevalan henkilöitä."),
    ],
  },
  {
    id: "j-014",
    aihe: "Euroviisut",
    otsikko: PAIKAT,
    kuva: "euro",
    lahde: "eurovision.tv (isäntäkaupungit, voittajat 1956–2025). Tarkista 2026 voittaja ennen julkaisua.",
    tehtavat: [
      // Helsinki 2007, Malmö 1992/2013/2024, Liverpool 2023, Basel 2025, Torino 2022. Tampere, Manchester, Zürich ja Milano eivät ole isännöineet.
      // Vaihtoehdot: "pohjoismainen" ei sovi Liverpooliin. Göteborg ja Oslo jätetty pois (isännöineet 1985/2010).
      t(["Helsinki", "Malmö", "Liverpool"], ["Basel", "Torino"], ["Tampere", "Manchester", "Zürich", "Milano"],
        "Mihin kaupunkiin Euroopan katseet kääntyvät toukokuussa?", "Kaikki viisi kaupunkia ovat isännöineet Euroviisut."),
      // Portugali 2017, Itävalta 1966/2014/2025. Islanti, Unkari, Slovakia ja Andorra eivät ole voittaneet (eivät osallistuneet 2026).
      // Vaihtoehdot: "EU" ei sovi Ukrainaan. Tarkistettu 18.12.: 2026 voitti Bulgaria (Dara, "Bangaranga", Wien) →
      // harhauttimet eivät ole voittaneet. Kypros ja Malta pidetty silti poissa.
      t(["Ruotsi", "Irlanti", "Ukraina"], ["Portugali", "Itävalta"], ["Islanti", "Unkari", "Slovakia", "Andorra"],
        "Joku vie pokaalin ja ensi vuoden kisat kotiin.", "Kaikki viisi maata ovat voittaneet Euroviisut."),
      // Arcade (Alankomaat 2019), Toy (Israel 2018). Cha Cha Cha 2., Volare 3. (1958), Space Man 2., Dark Side 6.
      // Vaihtoehdot: "englanninkielinen nimi" sopii Arcadeen, Toyhin, Space Maniin ja Dark Sideen (4) → ei paria.
      t(["Waterloo", "Hard Rock Hallelujah", "Euphoria"], ["Arcade", "Toy"], ["Cha Cha Cha", "Volare", "Space Man", "Dark Side"],
        "Ne kaikki päätyivät palkintopallin korkeimmalle askelmalle.", "Kaikki viisi kappaletta ovat voittaneet Euroviisut."),
    ],
  },
  {
    id: "j-015",
    aihe: "Tunnetut suomalaiset",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "valtioneuvosto.fi (ulkoministerit), kokoomus.fi (puheenjohtajat), Suomen Pankki (markan setelit 1986/1993).",
    tehtavat: [
      // Halonen 1995–2000, Tuomioja, Haavisto 2019–23, Soini 2015–19, Valtonen 2023–. Harhauttimet eivät ole olleet ulkoministereitä.
      // Vaihtoehdot: "presidenttiehdokas" ei sovi Tuomiojaan.
      t(["Tarja Halonen", "Erkki Tuomioja", "Pekka Haavisto"], ["Timo Soini", "Elina Valtonen"],
        ["Anneli Jäätteenmäki", "Li Andersson", "Jussi Halla-aho", "Paula Risikko"],
        "Diplomatian johtopaikka hallituksessa.", "Kaikki viisi ovat toimineet Suomen ulkoministereinä."),
      // Holkeri 1971–79, Niinistö 1994–2001, Katainen 2004–14, Stubb 2014–16, Orpo 2016–. Harhauttimet johtaneet muita puolueita.
      // Vaihtoehdot: "puolueen puheenjohtaja" sopii kaikkiin kuuteen → ei paria. "Pääministeri" ei sovi Niinistöön.
      t(["Sauli Niinistö", "Jyrki Katainen", "Petteri Orpo"], ["Alexander Stubb", "Harri Holkeri"],
        ["Antti Rinne", "Juha Sipilä", "Paavo Väyrynen", "Esko Aho"],
        "Mieti puolueen johtoa.", "Kaikki viisi ovat olleet Kokoomuksen puheenjohtajia."),
      // Markan viimeiset setelit: 10 mk Nurmi, 20 mk Linna, 50 mk Aalto, 100 mk Sibelius, 500 mk Lönnrot, 1000 mk Chydenius.
      // Vaihtoehdot: "kuollut" sopii myös Waltariin, Gallen-Kallelaan ja Kiveen (3) → ei paria.
      t(["Jean Sibelius", "Paavo Nurmi", "Alvar Aalto"], ["Väinö Linna", "Elias Lönnrot"],
        ["Mika Waltari", "Akseli Gallen-Kallela", "Aleksis Kivi", "Lasse Virén"],
        "Lompakon muistoja ennen euroa.", "Kaikkien viiden kuva on ollut markan seteleissä."),
    ],
  },
  {
    id: "j-016",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "peaks",
    lahde: "fact_attributes nato_join_year (18.12.2026), vuorten korkeudet (National Geographic), Kiinan kaupungit.",
    tehtavat: [
      // Islanti 1949, Albania 2009. Harhauttimet EU-maita, jotka eivät ole Natossa.
      // Vaihtoehdot: "EU:n ulkopuolinen" antaa saman parin (Islanti, Albania).
      t(["Norja", "Turkki", "Kanada"], ["Islanti", "Albania"], ["Itävalta", "Irlanti", "Malta", "Kypros"],
        "Mieti puolustusliittoa.", "Kaikki viisi ovat Naton jäsenmaita."),
      // Lhotse 8 516 m, Kangchenjunga 8 586 m. Aconcagua 6 961 m, Denali 6 190 m, Kilimanjaro 5 895 m, Mont Blanc 4 806 m.
      // Vaihtoehdot: "maanosansa korkein" sopii Aconcaguaan, Denaliin, Kilimanjaroon ja Mont Blanciin (4) → ei paria; ei sovi K2:een.
      t(["Mount Everest", "K2", "Annapurna"], ["Lhotse", "Kangchenjunga"], ["Mont Blanc", "Kilimanjaro", "Aconcagua", "Denali"],
        "Ohut ilma ja happipullot.", "Kaikki viisi vuorta ovat yli 8 000 metriä korkeita."),
      // Hongkong ja Taipei jätetty pois (tulkinnanvaraisia).
      // Vaihtoehdot: "Aasian suurkaupunki" sopii kaikkiin kuuteen → ei paria.
      t(["Shanghai", "Peking", "Guangzhou"], ["Wuhan", "Shenzhen"], ["Osaka", "Soul", "Bangkok", "Hanoi"],
        "Pitkään maailman väkirikkain maa.", "Kaikki viisi ovat Kiinan kaupunkeja."),
    ],
  },
  {
    id: "j-017",
    aihe: "Suomalainen kulttuuri",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "Arkkitehtuurimuseo, Kansallisbiografia, Kansallisgalleria; celebrities 18.12.2026.",
    tehtavat: [
      // Harhauttimet ovat muotoilijoita (Iittala/Arabia), eivät arkkitehteja.
      // Vaihtoehdot: "muotoilija" sopii kaikkiin neljään harhauttimeen ja osin Aaltoon → ei paria, ei sovi Sonckiin.
      t(["Alvar Aalto", "Eliel Saarinen", "Lars Sonck"], ["Reima Pietilä", "Eero Saarinen"],
        ["Tapio Wirkkala", "Kaj Franck", "Timo Sarpaneva", "Oiva Toikka"],
        "Piirustuspöydältä talo.", "Kaikki viisi ovat arkkitehteja."),
      // Aaltonen (Nurmen patsas), Vallgren (Havis Amanda), Hiltunen (Sibelius-monumentti), Wikström, Tapper. Harhauttimet taidemaalareita.
      // Vaihtoehdot: "nainen" ei sovi lähtöön (vain Hiltunen).
      t(["Wäinö Aaltonen", "Ville Vallgren", "Eila Hiltunen"], ["Emil Wikström", "Kain Tapper"],
        ["Hugo Simberg", "Helene Schjerfbeck", "Albert Edelfelt", "Pekka Halonen"],
        "Pronssia ja graniittia, ei kangasta.", "Kaikki viisi ovat kuvanveistäjiä."),
      // Harhauttimet oopperalaulajia. Vaihtoehdot: "nainen" ei sovi lähtöön. "Säveltäjä" sopii vain Saloseen.
      t(["Esa-Pekka Salonen", "Susanna Mälkki", "Klaus Mäkelä"], ["Sakari Oramo", "Jukka-Pekka Saraste"],
        ["Karita Mattila", "Matti Salminen", "Soile Isokoski", "Monica Groop"],
        "Tahtipuikko kädessä.", "Kaikki viisi ovat kapellimestareita."),
    ],
  },
  {
    id: "j-018",
    aihe: "Luonto",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Eläintieteellinen luokittelu (Luomus), Suomen kansallissymbolit (Suomen Luonnonsuojeluliitto, kansalliskala 2008).",
    tehtavat: [
      // Vaihtoehdot: "vedessä elävä" ei sovi lepakkoon; "lentävä" vain lepakko. Hai on kala, pingviini lintu, muut matelijoita.
      t(["Delfiini", "Lepakko", "Valas"], ["Mursu", "Siili"], ["Hai", "Pingviini", "Krokotiili", "Kilpikonna"],
        "Poikaset juovat maitoa.", "Kaikki viisi ovat nisäkkäitä."),
      // Hämähäkki, punkki ja skorpioni ovat hämähäkkieläimiä, tuhatjalkainen ei ole hyönteinen.
      // Vaihtoehdot: "pistävät" ei sovi perhoseen.
      t(["Muurahainen", "Mehiläinen", "Perhonen"], ["Sudenkorento", "Heinäsirkka"],
        ["Hämähäkki", "Punkki", "Skorpioni", "Tuhatjalkainen"],
        "Laske jalat.", "Kaikki viisi ovat hyönteisiä."),
      // Karhu (kansalliseläin), laulujoutsen (lintu), ahven (kala), kielo (kukka), rauduskoivu (puu). Muut luontosymbolit:
      // seitsenpistepirkko ja graniitti; harhauttimet eivät ole luontosymboleja. "Kansallissymboli" → "kansallinen luontosymboli" (tarkkuus).
      // Vaihtoehdot: "kasvi" sopii Mäntyyn ja Sinivuokkoon, mutta ei lähtöön.
      t(["Karhu", "Laulujoutsen", "Ahven"], ["Kielo", "Rauduskoivu"], ["Hirvi", "Lohi", "Mänty", "Sinivuokko"],
        "Valittu edustamaan koko maata.", "Kaikki viisi ovat Suomen kansallisia luontosymboleja."),
    ],
  },
  {
    id: "j-019",
    aihe: "Tunnetut suomalaiset",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "vaalit.fi (presidentinvaalit 1994–2024), Suomen Kirjasäätiö (Finlandia-voittajat), Elonet; celebrities 18.12.2026.",
    tehtavat: [
      // 1994 Ahtisaari–E. Rehn, 2000 Halonen–Aho, 2006 Halonen–Niinistö, 2012 Niinistö–Haavisto, 2024 Stubb–Haavisto.
      // Vaihtoehdot: "hävisi toisella kierroksella" ei sovi Haloseen eikä Stubbiin → ei kilpailevaa paria. Kaikki kuusi ovat olleet ehdokkaina.
      t(["Esko Aho", "Pekka Haavisto", "Elisabeth Rehn"], ["Tarja Halonen", "Alexander Stubb"],
        ["Paavo Väyrynen", "Timo Soini", "Jussi Halla-aho", "Olli Rehn"],
        "Viimeiset kaksi ehdokasta.", "Kaikki viisi ovat päässeet presidentinvaalien toiselle kierrokselle."),
      // Hotakainen 2002, Saisio 2003, Westö 2006, Oksanen 2008, Liksom 2011. Finlandia-palkinto alkoi 1984 (Waltari k. 1979).
      // Vaihtoehdot: "elossa" antaa saman parin (Westö, Saisio); harhauttimet kuolleita.
      t(["Sofi Oksanen", "Kari Hotakainen", "Rosa Liksom"], ["Kjell Westö", "Pirkko Saisio"],
        ["Arto Paasilinna", "Tove Jansson", "Mika Waltari", "Väinö Linna"],
        "Kirja-alan arvostetuin vuosittainen palkinto.", "Kaikki viisi ovat voittaneet kaunokirjallisuuden Finlandia-palkinnon."),
      // Harhauttimet näyttelijöitä, jotka eivät ole ohjanneet pitkää elokuvaa.
      // Vaihtoehdot: "miehet" sopii Louhimieheen, Laineen, Edelmannin ja Loirin (4) → ei paria. "Elossa" sopii neljään.
      t(["Aki Kaurismäki", "Renny Harlin", "Klaus Härö"], ["Aku Louhimies", "Edvin Laine"],
        ["Krista Kosonen", "Laura Birn", "Samuli Edelmann", "Vesa-Matti Loiri"],
        "Kameran takana, ei edessä.", "Kaikki viisi ovat elokuvaohjaajia."),
    ],
  },
  {
    id: "j-020",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Euroopan keskuspankki (euroalue 2026, 21 maata), maat.json (maanosat), Global Volcanism Program.",
    tehtavat: [
      // Viro 2011, Portugali 1999. Harhauttimet EU-maita ilman euroa. Bulgaria (euro 2026) jätetty pois.
      // Vaihtoehdot: "Nato" ja "EU" sopivat kaikkiin kuuteen → ei paria.
      t(["Suomi", "Kreikka", "Slovakia"], ["Viro", "Portugali"], ["Ruotsi", "Tanska", "Puola", "Unkari"],
        "Mitä kukkarossa on?", "Kaikissa viidessä maassa valuuttana on euro."),
      // Harhauttimet Pohjois- ja Väli-Amerikkaa. Lähtöön valittu Argentiina, jotta "Tyynenmeren rannikko" ei sovi
      // (Meksiko, Panama, Costa Rica olisivat täyttäneet sen). "Espanjankielinen" sopii kaikkiin kuuteen → ei paria.
      t(["Argentiina", "Peru", "Kolumbia"], ["Uruguay", "Paraguay"], ["Meksiko", "Kuuba", "Panama", "Costa Rica"],
        "Katso Panaman kanavan eteläpuolelle.", "Kaikki viisi ovat Etelä-Amerikan valtioita."),
      // Hekla (Islanti), Kilimanjaro (lepäävä kerrostulivuori). Olympos (Kreikka) ei ole tulivuori.
      // Vaihtoehdot: "Alpit" sopii Matterhorniin, Mont Blanciin ja Zugspitzeen (3) mutta ei lähtöön.
      t(["Vesuvius", "Etna", "Fuji"], ["Hekla", "Kilimanjaro"], ["Matterhorn", "Mont Blanc", "Zugspitze", "Olympos"],
        "Sisältä kuumempi kuin päältä.", "Kaikki viisi ovat tulivuoria."),
    ],
  },
  {
    id: "j-021",
    aihe: "Urheilu",
    otsikko: HENKILOT,
    kuva: "urheilu",
    lahde: "NHL-tilastot (pelipaikat), ATP (tennis), UEFA EM 2020 (pelattu 2021) Suomen ottelukokoonpanot.",
    tehtavat: [
      // Harhauttimet kenttäpelaajia (Rantanen ja Aho hyökkääjiä, Jokinen hyökkääjä, Salo puolustaja).
      // Vaihtoehdot: "Stanley Cup" sopii Raskiin ja Rantaseen, mutta ei Rinneeseen eikä Kiprusoffiin → ei sovi lähtöön.
      t(["Pekka Rinne", "Miikka Kiprusoff", "Tuukka Rask"], ["Juuse Saros", "Kari Lehtonen"],
        ["Olli Jokinen", "Sami Salo", "Mikko Rantanen", "Sebastian Aho"],
        "Mieti, kuka seisoo maalilla.", "Kaikki viisi ovat pelanneet NHL:ssä maalivahtina."),
      // Harhauttimet golfaajia. Vaihtoehdot: "nainen" sopii vain Castréniin.
      t(["Jarkko Nieminen", "Emil Ruusuvuori", "Henri Kontinen"], ["Harri Heliövaara", "Otto Virtanen"],
        ["Mikko Ilonen", "Kalle Samooja", "Sami Välimäki", "Matilda Castrén"],
        "Verkko keskellä kenttää.", "Kaikki viisi ovat tennispelaajia."),
      // Kamara ja Lod pelasivat EM-kisoissa 2021. Litmanen, Hyypiä, Forssell lopettivat ennen, Eremenko ei kuulunut kisajoukkueeseen.
      // Korjattu: naisten maajoukkue pelasi EM-kisoissa jo 2005 → vihje ja perustelu koskevat miesten maajoukkuetta.
      // Vaihtoehdot: "Valioliiga" sopii Hyypiään ja Forsselliin, mutta ei Hrádeckýyn → ei sovi lähtöön.
      t(["Teemu Pukki", "Lukáš Hrádecký", "Joel Pohjanpalo"], ["Glen Kamara", "Robin Lod"],
        ["Jari Litmanen", "Sami Hyypiä", "Mikael Forssell", "Roman Eremenko"],
        "Miesten maajoukkueen ensimmäinen arvokisaturnaus.", "Kaikki viisi pelasivat Suomen miesten maajoukkueessa jalkapallon EM-kisoissa 2021."),
    ],
  },
  {
    id: "j-022",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Maanmittauslaitos (rajakunnat), Ahvenanmaan maakuntahallitus (kunnat), Metsähallitus (kansallispuistot).",
    tehtavat: [
      // Imatra (Svetogorsk) ja Virolahti (Vaalimaa) rajautuvat Venäjään. Kajaani, Rovaniemi, Sotkamo ja Pudasjärvi eivät.
      // Vaihtoehdot: "Kainuu" ei sovi Sallaan. "Lappi" ei sovi Kuhmoon.
      t(["Salla", "Kuusamo", "Kuhmo"], ["Imatra", "Virolahti"], ["Kajaani", "Rovaniemi", "Sotkamo", "Pudasjärvi"],
        "Mieti itärajaa.", "Kaikki viisi kuntaa rajautuvat Venäjään."),
      // Föglö ja Kökar ovat Ahvenanmaan kuntia. Parainen, Kustavi, Kemiönsaari ja Hanko ovat Manner-Suomea.
      // Korjattu: Nauvo → Kustavi (Nauvo on osa Paraisia vuodesta 2009, ei oma kunta → Parainen/Nauvo-päällekkäisyys).
      // Vaihtoehdot: "ruotsinkielinen enemmistö" sopii Föglöön, Kökariin, Paraiseen ja Kemiönsaareen (4) → ei paria.
      t(["Maarianhamina", "Eckerö", "Jomala"], ["Föglö", "Kökar"], ["Parainen", "Kustavi", "Kemiönsaari", "Hanko"],
        "Itsehallinto ja oma lippu.", "Kaikki viisi ovat Ahvenanmaan kuntia."),
      // Repovesi ja Lemmenjoki ovat kansallispuistoja; harhauttimet ovat matkailu- ja laskettelukeskuksia.
      // Vaihtoehdot: "Itä-Suomi" ei sovi Nuuksioon.
      t(["Nuuksio", "Koli", "Oulanka"], ["Repovesi", "Lemmenjoki"], ["Ruka", "Levi", "Tahko", "Himos"],
        "Metsähallitus pitää huolta.", "Kaikki viisi ovat kansallispuistoja."),
    ],
  },
  {
    id: "j-023",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Liikennesäännöt (vasemmanpuoleinen liikenne), Reinin varren kaupungit, leveyspiirit (GeoNames).",
    tehtavat: [
      // Irlanti ja Thaimaa: vasemmanpuoleinen liikenne. Harhauttimet oikeanpuoleisia.
      // Vaihtoehdot: "englanti virallisena kielenä" ei sovi Japaniin. Islanti jätetty pois (saarivaltio-tulkinta).
      t(["Iso-Britannia", "Japani", "Australia"], ["Irlanti", "Thaimaa"], ["Ranska", "Kanada", "Kiina", "Saksa"],
        "Kummalla puolella tietä?", "Kaikissa viidessä maassa ajetaan vasemmanpuoleista liikennettä."),
      // Hampuri ja Dresden (Elbe), Berliini (Spree), München (Isar). Frankfurt jätetty pois (Main laskee Reiniin).
      // Vaihtoehdot: "Saksan kaupunki" ei sovi Baseliin eikä Strasbourgiin.
      t(["Köln", "Basel", "Düsseldorf"], ["Strasbourg", "Mainz"], ["Hampuri", "Berliini", "München", "Dresden"],
        "Seuraa Alpeilta Pohjanmereen virtaavaa jokea.", "Kaikki viisi kaupunkia sijaitsevat Reinin varrella."),
      // Lima 12° S, Auckland 37° S. Bogotá 4,6° N, Singapore 1,3° N, Lagos 6,5° N, Mumbai 19° N. Nairobi jätetty pois (1° S).
      // Vaihtoehdot: "pääkaupunki" ei sovi Sydneyyn. "Rannikkokaupunki" sopii useaan → ei paria.
      t(["Sydney", "Buenos Aires", "Kapkaupunki"], ["Lima", "Auckland"], ["Bogotá", "Singapore", "Lagos", "Mumbai"],
        "Joulu osuu siellä kesään.", "Kaikki viisi kaupunkia ovat eteläisellä pallonpuoliskolla."),
    ],
  },
  {
    id: "j-024",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "maat.json ja valtioiden rannikkotiedot (sisämaavaltiot), valtioiden liput, Kanadan kaupungit.",
    tehtavat: [
      // Mongolia ja Tšekki ovat sisämaavaltioita. Romania, Kroatia, Peru, Vietnam rannikkovaltioita.
      // Vaihtoehdot: "EU" ei sovi Sveitsiin eikä Boliviaan.
      t(["Sveitsi", "Unkari", "Bolivia"], ["Mongolia", "Tšekki"], ["Romania", "Kroatia", "Peru", "Vietnam"],
        "Merenrantaa ei löydy.", "Kaikki viisi ovat sisämaavaltioita ilman merenrantaa."),
      // Vaihtoehdot: "Pohjoismaa" antaa saman parin. "Nato" sopii kaikkiin kuuteen → ei paria.
      t(["Norja", "Tanska", "Ruotsi"], ["Islanti", "Suomi"], ["Viro", "Alankomaat", "Ranska", "Italia"],
        "Katso lippua.", "Kaikkien viiden lipussa on pohjoismainen risti."),
      // Vaihtoehdot: "NHL-kaupunki" sopii kaikkiin kuuteen → ei paria.
      t(["Toronto", "Vancouver", "Montreal"], ["Calgary", "Winnipeg"], ["Chicago", "Boston", "Seattle", "Detroit"],
        "Vaahteranlehti.", "Kaikki viisi ovat Kanadan kaupunkeja."),
    ],
  },
  {
    id: "j-025",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Kuntaluettelo 2026 (maakunnat), Maanmittauslaitos (rannikko).",
    tehtavat: [
      // Raahe ja Pietarsaari ovat Pohjanlahden rannalla; harhauttimet sisämaassa.
      // Vaihtoehdot: "kaksikielinen" ei sovi Ouluun. "Pohjanmaa nimessä" sopii viiteen vaihtoehtoon → ei paria.
      t(["Vaasa", "Oulu", "Kokkola"], ["Raahe", "Pietarsaari"], ["Seinäjoki", "Kajaani", "Lapua", "Ylivieska"],
        "Mieti, mistä näkee merelle.", "Kaikki viisi kaupunkia sijaitsevat Pohjanlahden rannikolla."),
      // Nurmes ja Kitee Pohjois-Karjalaa; Iisalmi ja Varkaus Pohjois-Savoa, Savonlinna ja Mikkeli Etelä-Savoa.
      // Vaihtoehdot: "Venäjän raja" sopisi enintään Kiteeseen → ei paria.
      t(["Joensuu", "Lieksa", "Ilomantsi"], ["Nurmes", "Kitee"], ["Iisalmi", "Varkaus", "Savonlinna", "Mikkeli"],
        "Mieti maakuntarajoja idässä.", "Kaikki viisi kuntaa kuuluvat Pohjois-Karjalaan."),
      // Riihimäki ja Hämeenlinna Kanta-Hämettä, Lahti Päijät-Hämettä, Kouvola Kymenlaaksoa.
      // Vaihtoehdot: "rannikko" ei sovi Hyvinkäähän.
      t(["Porvoo", "Lohja", "Hyvinkää"], ["Järvenpää", "Raasepori"], ["Hämeenlinna", "Riihimäki", "Lahti", "Kouvola"],
        "Mieti pääkaupunkiseudun maakuntaa.", "Kaikki viisi kuuluvat Uudenmaan maakuntaan."),
    ],
  },
  {
    id: "j-026",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "isles",
    lahde: "G7 (g7.utoronto.ca), jokien laskualueet (Britannica), Espanjan itsehallintoalueet (Baleaarit, Kanariansaaret).",
    tehtavat: [
      // G7: Yhdysvallat, Kanada, Iso-Britannia, Ranska, Saksa, Italia, Japani. Venäjä erotettiin G8:sta 2014.
      // Vaihtoehdot: "BRICS" sopii kaikkiin neljään harhauttimeen mutta ei lähtöön. "Nato" ei sovi Japaniin.
      t(["Japani", "Kanada", "Italia"], ["Saksa", "Ranska"], ["Kiina", "Venäjä", "Intia", "Brasilia"],
        "Seitsemän suuren kokous.", "Kaikki viisi ovat G7-maita."),
      // Niger ja Limpopo virtaavat Afrikassa. Amazonjoki, Orinoco (Etelä-Amerikka), Mekong, Ganges (Aasia).
      // Vaihtoehdot: "maailman pisimmät" ei erottele lähtöä.
      t(["Niili", "Kongo", "Sambesi"], ["Niger", "Limpopo"], ["Amazonjoki", "Mekong", "Ganges", "Orinoco"],
        "Mieti maanosaa.", "Kaikki viisi jokea virtaavat Afrikassa."),
      // Madeira (Portugali), Korsika (Ranska), Sardinia (Italia), Kreeta (Kreikka).
      // Vaihtoehdot: "Välimeren saari" ei sovi Teneriffaan eikä Gran Canariaan.
      t(["Mallorca", "Teneriffa", "Ibiza"], ["Gran Canaria", "Menorca"], ["Madeira", "Korsika", "Sardinia", "Kreeta"],
        "Mieti, minkä maan saaria ne ovat.", "Kaikki viisi ovat Espanjan saaria."),
    ],
  },
  {
    id: "j-027",
    aihe: "Luonto",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Lintujen ja eläinten luokittelu (BirdLife, Luomus).",
    tehtavat: [
      // Harhauttimet lentäviä lintuja. Vaihtoehdot: "Australiassa elävä" ei sovi strutsiin.
      t(["Pingviini", "Strutsi", "Emu"], ["Kiivi", "Kasuaari"], ["Kotka", "Pelikaani", "Riikinkukko", "Albatrossi"],
        "Siivet ovat, mutta ilmaan ei nousta.", "Kaikki viisi ovat lentokyvyttömiä lintuja."),
      // Merihevonen ja ankerias ovat kaloja, rausku rustokala. Valas ja delfiini nisäkkäitä, mustekala nilviäinen, rapu äyriäinen.
      // Vaihtoehdot: "meressä elävä" sopii useaan → ei paria.
      t(["Merihevonen", "Hai", "Ankerias"], ["Rausku", "Lohi"], ["Valas", "Delfiini", "Mustekala", "Rapu"],
        "Kidukset ja evät.", "Kaikki viisi ovat kaloja."),
      // Opossumi (Amerikka) ja pussipiru (Tasmania) ovat pussieläimiä. Nokkaeläin ja nokkasiili nokkaeläimiä, dingo koira.
      // Vaihtoehdot: "Australiassa elävä" sopii pussipiruun, nokkaeläimeen, dingoon ja nokkasiiliin (4) → ei paria.
      t(["Kenguru", "Koala", "Vompatti"], ["Opossumi", "Pussipiru"], ["Nokkaeläin", "Dingo", "Nokkasiili", "Pesukarhu"],
        "Poikanen kasvaa vatsan suojassa.", "Kaikki viisi ovat pussieläimiä."),
    ],
  },
  {
    id: "j-028",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Päiväntasaajan kulku (GeoNames), Neuvostoliiton tasavallat 1940–1991, Kalifornian kaupungit.",
    tehtavat: [
      // Päiväntasaaja: Ecuador, Kolumbia, Brasilia, Indonesia, Kenia (sekä Kongo, Gabon, Uganda, Somalia ym.).
      // Vaihtoehdot: "tropiikissa" sopii Meksikoon, Etiopiaan, Thaimaahan ja Intiaan (4) → ei paria.
      t(["Ecuador", "Indonesia", "Kenia"], ["Brasilia", "Kolumbia"], ["Meksiko", "Etiopia", "Thaimaa", "Intia"],
        "Nolla astetta leveyttä.", "Päiväntasaaja kulkee kaikkien viiden maan kautta."),
      // Harhauttimet olivat Varsovan liiton maita, mutta eivät Neuvostoliiton osia.
      // Vaihtoehdot: "EU" ja "Nato" sopivat kaikkiin neljään harhauttimeen mutta eivät Ukrainaan/Georgiaan.
      t(["Viro", "Ukraina", "Georgia"], ["Moldova", "Kazakstan"], ["Puola", "Unkari", "Romania", "Bulgaria"],
        "Mieti vuotta 1991.", "Kaikki viisi olivat Neuvostoliiton osatasavaltoja."),
      // Vaihtoehdot: "espanjankielinen nimi" antaa saman parin (Las Vegas jätetty pois). "Tyynenmeren rannikko" sopisi vain Seattleen.
      t(["Los Angeles", "San Diego", "San Francisco"], ["Sacramento", "San Jose"], ["Phoenix", "Seattle", "Houston", "Denver"],
        "Mieti Yhdysvaltain länsirannikon osavaltiota.", "Kaikki viisi ovat Kalifornian kaupunkeja."),
    ],
  },
  {
    id: "j-029",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Maanmittauslaitos (rannikko, Ruotsin raja), Kuntaluettelo 2026 (maakunnat).",
    tehtavat: [
      // Loviisa ja Espoo Suomenlahden rannalla; Lahti, Kouvola, Lappeenranta ja Hyvinkää sisämaassa.
      // Vaihtoehdot: "Kymenlaakso" ei sovi Porvooseen.
      t(["Kotka", "Porvoo", "Hamina"], ["Loviisa", "Espoo"], ["Lahti", "Kouvola", "Lappeenranta", "Hyvinkää"],
        "Mieti etelärannikkoa.", "Kaikki viisi kaupunkia ovat Suomenlahden rannalla."),
      // Ruotsiin rajautuvat: Tornio, Ylitornio, Pello, Kolari, Muonio, Enontekiö.
      // Vaihtoehdot: "Lappi" sopii kaikkiin kuuteen → ei paria.
      t(["Tornio", "Pello", "Kolari"], ["Muonio", "Ylitornio"], ["Kittilä", "Kemi", "Rovaniemi", "Simo"],
        "Mieti länsirajaa.", "Kaikki viisi kuntaa rajautuvat Ruotsiin."),
      // Varkaus ja Suonenjoki Pohjois-Savoa; Mikkeli, Pieksämäki, Savonlinna Etelä-Savoa, Joensuu Pohjois-Karjalaa.
      // Vaihtoehdot: "Savo" yleisesti sopii Mikkeliin, Pieksämäkeen ja Savonlinnaan (3) → ei paria.
      t(["Kuopio", "Iisalmi", "Siilinjärvi"], ["Varkaus", "Suonenjoki"], ["Mikkeli", "Pieksämäki", "Savonlinna", "Joensuu"],
        "Tarkka maakunta, ei pelkkä murre.", "Kaikki viisi kuntaa kuuluvat Pohjois-Savoon."),
    ],
  },
  {
    id: "j-030",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Valtioiden liput, Alppien valtiot (Alppisopimus), Itämeren satamakaupungit.",
    tehtavat: [
      // Chilen ja Kuuban lipuissa on yksi tähti. Japani (aurinko), Kanada (lehti), Intia (pyörä), Ruotsi (risti).
      // Vaihtoehdot: "kommunistinen valtio" ei sovi Turkkiin.
      t(["Kiina", "Vietnam", "Turkki"], ["Chile", "Kuuba"], ["Japani", "Kanada", "Intia", "Ruotsi"],
        "Katso lippua tarkkaan.", "Kaikkien viiden lipussa on tähti."),
      // Alppisopimus: Ranska, Italia, Sveitsi, Itävalta, Saksa, Slovenia, Liechtenstein, Monaco.
      // Vaihtoehdot: "saksankielinen" ei sovi Sloveniaan. Harhauttimissa on vuoria, mutta ei Alppeja.
      t(["Itävalta", "Slovenia", "Sveitsi"], ["Ranska", "Italia"], ["Norja", "Puola", "Tšekki", "Unkari"],
        "Mieti Euroopan korkeinta vuoristoa.", "Alpit ulottuvat kaikkien viiden maan alueelle."),
      // Rostock ja Pietari ovat Itämeren rannalla. Oslo ja Bergen (Pohjanmeren puoli), Hampuri (Elbe), Amsterdam.
      // Göteborg jätetty pois (Kattegat on rajatapaus). Vaihtoehdot: "pääkaupunki" ei sovi Gdańskiin.
      t(["Tallinna", "Riika", "Gdańsk"], ["Rostock", "Pietari"], ["Oslo", "Hampuri", "Bergen", "Amsterdam"],
        "Murtovesi, jota Suomikin rajaa.", "Kaikki viisi kaupunkia sijaitsevat Itämeren rannalla."),
    ],
  },
  {
    id: "j-031",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "lib/rajanaapurit (Saksan rajat), olympics.com (kesäkisojen isännät), Pohjois-Amerikan Suuret järvet.",
    tehtavat: [
      // Saksan naapurit: Tanska, Puola, Tšekki, Itävalta, Sveitsi, Ranska, Luxemburg, Belgia, Alankomaat.
      // Vaihtoehdot: "EU" sopii kaikkiin kuuteen → ei paria.
      t(["Tanska", "Puola", "Ranska"], ["Tšekki", "Belgia"], ["Unkari", "Slovakia", "Italia", "Ruotsi"],
        "Mieti yhtä naapuria.", "Kaikki viisi rajautuvat Saksaan."),
      // Ateena 1896/2004, Atlanta 1996. Madrid, Chicago, Wien ja Praha eivät ole isännöineet (Chicagolta 1904 kisat siirrettiin St. Louisiin).
      // Vaihtoehdot: "rannikkokaupunki" ei sovi Atlantaan, eikä harhauttimiin → ei paria.
      t(["Helsinki", "Sydney", "Barcelona"], ["Ateena", "Atlanta"], ["Madrid", "Chicago", "Wien", "Praha"],
        "Kesän suurin urheilujuhla.", "Kaikki viisi kaupunkia ovat isännöineet kesäolympialaiset."),
      // Superiorjärvi (suom. myös Yläjärvi). Harhauttimet maailman suuria järviä muualla.
      // Vaihtoehdot: "maailman viiden suurimman joukossa" sopii vain Victoriajärveen → ei paria; ei sovi Eriejärveen.
      t(["Michiganjärvi", "Huronjärvi", "Eriejärvi"], ["Ontariojärvi", "Superiorjärvi"],
        ["Baikaljärvi", "Laatokka", "Victoriajärvi", "Titicacajärvi"],
        "Kanadan ja Yhdysvaltain rajaseudulla.", "Kaikki viisi ovat Pohjois-Amerikan Suuria järviä."),
    ],
  },
  {
    id: "j-032",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Venäjän maarajat (CIA World Factbook), CPLP (portugalinkieliset maat), Australian kaupungit.",
    tehtavat: [
      // Venäjän naapureita myös Pohjois-Korea (~17 km) ja Azerbaidžan. Armenia, Turkki ja Japani eivät rajaudu maitse.
      // Vaihtoehdot: "Kiinan naapuri" ei sovi Norjaan.
      t(["Norja", "Mongolia", "Georgia"], ["Pohjois-Korea", "Azerbaidžan"], ["Ruotsi", "Armenia", "Turkki", "Japani"],
        "Maailman suurin naapuri.", "Kaikki viisi rajautuvat Venäjään."),
      // Vaihtoehdot: "Atlantin rannikko" sopii Kap Verdeen ja kaikkiin harhauttimiin (5) → ei paria.
      t(["Brasilia", "Angola", "Portugali"], ["Mosambik", "Kap Verde"], ["Argentiina", "Espanja", "Meksiko", "Marokko"],
        "Mieti kieltä.", "Kaikkien viiden virallinen kieli on portugali."),
      // Harhauttimet: Uuden-Seelannin kaupungit ja Kapkaupunki.
      // Vaihtoehdot: "eteläinen pallonpuolisko" ja "rannikkokaupunki" sopivat kaikkiin kuuteen → ei paria.
      t(["Sydney", "Melbourne", "Perth"], ["Brisbane", "Adelaide"], ["Auckland", "Wellington", "Christchurch", "Kapkaupunki"],
        "Kengurujen maa.", "Kaikki viisi ovat Australian kaupunkeja."),
    ],
  },
  {
    id: "j-033",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "YK:n väestötiedot 2025, valtioiden pääkaupungit, FIFA (miesten MM-kisojen isännät 1930–2026).",
    tehtavat: [
      // Indonesia ~280, Brasilia ~212, Nigeria ~230, Meksiko ~130, Japani ~123 milj. Turkki ~86, Saksa ~84, Ranska ~68, Etelä-Korea ~51.
      // Egypti, Filippiinit ja Vietnam jätetty pois (yli 100 milj.).
      t(["Japani", "Meksiko", "Nigeria"], ["Indonesia", "Brasilia"], ["Saksa", "Ranska", "Turkki", "Etelä-Korea"],
        "Laske asukkaat.", "Kaikissa viidessä maassa on yli 100 miljoonaa asukasta."),
      // Pääkaupungit: Luxemburg, Singapore, Monaco, San Marino, Kuwait. Vaduz, Valletta, Manama, Doha.
      // Vaihtoehdot: "pieni valtio" sopii kaikkiin kuuteen → ei paria.
      t(["Luxemburg", "Singapore", "Monaco"], ["San Marino", "Kuwait"], ["Liechtenstein", "Malta", "Bahrain", "Qatar"],
        "Mikä on pääkaupungin nimi?", "Kaikkien viiden valtion pääkaupungilla on sama nimi kuin maalla."),
      // Ruotsi 1958, Chile 1962. Alankomaat, Belgia, Kroatia ja Kolumbia eivät ole isännöineet miesten MM-kisoja
      // (Kolumbia luopui vuoden 1986 kisoista). Korjattu: Portugali → Kolumbia, koska Portugali isännöi 2030 (ehto vanhenisi).
      // Vaihtoehdot: "maailmanmestari" ei sovi Etelä-Afrikkaan.
      t(["Etelä-Afrikka", "Venäjä", "Uruguay"], ["Ruotsi", "Chile"], ["Kolumbia", "Alankomaat", "Belgia", "Kroatia"],
        "Neljän vuoden välein koko maailma katsoo.", "Kaikki viisi ovat isännöineet jalkapallon miesten MM-kisat."),
    ],
  },
  // ───────── Lisäys 18.12.2026: j-034–j-090 (90 päivän varanto). Samat toimitussäännöt kuin yllä. ─────────
  // Koneellisesti tarkistetut ehdot: ks. VIITE ja MAAKUNTA tarkistimessa (scripts/alypelit-joukko.ts).
  // Vuosien 2025–2026 tulokset (Wimbledon, Ballon d'Or, Tour, F1, sarjamestaruudet) on kierretty: harhauttimet ovat
  // uransa päättäneitä tai seuroja, jotka eivät voi olla voittaneet, joten ehto ei vanhene.
  {
    id: "j-034",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat), Wikipedia: Andit, Afrikan valtioiden pääkaupungit.",
    tehtavat: [
      // Kiina rajautuu 14 valtioon. Thaimaa, Bangladesh, Kambodža ja Japani eivät. Vaihtoehdot: "Aasian maa" sopii kaikkiin.
      t(["Intia", "Mongolia", "Vietnam"], ["Nepal", "Laos"], ["Thaimaa", "Bangladesh", "Kambodža", "Japani"],
        "Maailman väkirikkain naapurusto.", "Kaikki viisi rajautuvat Kiinaan."),
      // Andit: Venezuela, Kolumbia, Ecuador, Peru, Bolivia, Chile, Argentiina. Vaihtoehdot: "Tyynenmeren rannikko"
      // sopii lähtöön ja oikeisiin, mutta ei Boliviaan (lähtö) → ei kilpailevaa paria.
      t(["Chile", "Peru", "Bolivia"], ["Ecuador", "Kolumbia"], ["Uruguay", "Paraguay", "Brasilia", "Guyana"],
        "Laamat ja korkeat huiput.", "Kaikkien viiden alueelle ulottuu Andien vuoristo."),
      // Lagos (entinen), Johannesburg, Casablanca ja Mombasa ovat suurkaupunkeja, mutta eivät pääkaupunkeja.
      t(["Nairobi", "Accra", "Kairo"], ["Addis Abeba", "Dakar"], ["Lagos", "Johannesburg", "Casablanca", "Mombasa"],
        "Missä hallitus istuu?", "Kaikki viisi ovat Afrikan valtioiden pääkaupunkeja."),
    ],
  },
  {
    id: "j-035",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (kunnat.json), Helsingin kaupunki (kaupunginosat), Maanmittauslaitos (rajajoet).",
    tehtavat: [
      // Koneellisesti: kunnat.json. Vaihtoehdot: "yli 30 000 asukasta" ei sovi Valkeakoskeen ja Kangasalaan yhtä aikaa harhauttimia vastaan.
      t(["Tampere", "Nokia", "Ylöjärvi"], ["Kangasala", "Valkeakoski"], ["Hämeenlinna", "Jyväskylä", "Pori", "Lahti"],
        "Näsijärven ja Pyhäjärven ympärillä.", "Kaikki viisi kuntaa kuuluvat Pirkanmaahan."),
      // Tapiola ja Leppävaara ovat Espoota, Tikkurila ja Myyrmäki Vantaata.
      t(["Kallio", "Töölö", "Punavuori"], ["Kruununhaka", "Vallila"], ["Tapiola", "Tikkurila", "Leppävaara", "Myyrmäki"],
        "Raitiovaunun kolinaa.", "Kaikki viisi ovat Helsingin kaupunginosia."),
      // Tornionjoki, Muonionjoki ja Könkämäeno: Ruotsin raja; Tenojoki ja Inarijoki: Norjan raja. Harhauttimet virtaavat
      // kokonaan Suomessa (Kemijoki, Iijoki, Oulujoki) tai Suomesta mereen (Kymijoki).
      t(["Tornionjoki", "Tenojoki", "Muonionjoki"], ["Könkämäeno", "Inarijoki"], ["Kemijoki", "Oulujoki", "Kymijoki", "Iijoki"],
        "Toisella rannalla on toinen valtio.", "Kaikki viisi jokea virtaavat Suomen valtakunnanrajalla."),
    ],
  },
  {
    id: "j-036",
    aihe: "Urheilu",
    otsikko: HENKILOT,
    kuva: "urheilu",
    lahde: "Wimbledon (wimbledon.com, miesten kaksinpelin voittajat), NBA (basketball-reference), Wikipedia: mailapelit.",
    tehtavat: [
      // Lendl, Vilas ja Rosewall eivät koskaan voittaneet Wimbledonia (Lendl ja Rosewall finaalissa). Kaikki ovat
      // lopettaneet uransa, joten ehto ei muutu.
      t(["Roger Federer", "Björn Borg", "Pete Sampras"], ["Novak Djokovic", "Andy Murray"], ["Ivan Lendl", "Guillermo Vilas", "Ken Rosewall", "Jarkko Nieminen"],
        "Nurmikenttä ja mansikat.", "Kaikki viisi ovat voittaneet Wimbledonin miesten kaksinpelin."),
      // Möttölä pelasi Atlanta Hawksissa 2000–2002. Koponen varattiin 2007, mutta ei pelannut NBA:ssa; Salin, Huff ja
      // Rannikko eivät ole pelanneet NBA:ssa.
      t(["Michael Jordan", "LeBron James", "Dirk Nowitzki"], ["Lauri Markkanen", "Hanno Möttölä"], ["Petteri Koponen", "Sasu Salin", "Shawn Huff", "Teemu Rannikko"],
        "Pohjois-Amerikan kovin koripalloliiga.", "Kaikki viisi ovat pelanneet NBA:ssa."),
      // Vaihtoehdot: kaikki kahdeksan ovat pallopelejä; "maali" sopii jääkiekkoon ja harhauttimiin → ei paria.
      t(["Tennis", "Golf", "Jääkiekko"], ["Sulkapallo", "Squash"], ["Lentopallo", "Koripallo", "Käsipallo", "Vesipallo"],
        "Mitä pelaajalla on kädessä?", "Kaikki viisi ovat mailapelejä."),
    ],
  },
  {
    id: "j-037",
    aihe: "Luonto",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Suomen lajitietokeskus (laji.fi), Luonnontieteellinen keskusmuseo, IAU (tähdet).",
    tehtavat: [
      // Sisilisko, kameleontti, gekko ja kilpikonna ovat matelijoita. Aksolotli ja salamanteri ovat sammakkoeläimiä.
      t(["Rupikonna", "Viitasammakko", "Vesilisko"], ["Salamanteri", "Aksolotli"], ["Sisilisko", "Kameleontti", "Gekko", "Kilpikonna"],
        "Elämä alkaa vedessä nuijapäänä tai toukkana.", "Kaikki viisi ovat sammakkoeläimiä."),
      // Lehtikuusi on havupuu, vaikka pudottaa neulasensa (ansa). Kataja on havupuu tai -pensas.
      t(["Koivu", "Tammi", "Vaahtera"], ["Haapa", "Lehmus"], ["Kuusi", "Mänty", "Kataja", "Lehtikuusi"],
        "Syksyllä ne ovat keltaisia ja punaisia.", "Kaikki viisi ovat lehtipuita."),
      // Kuu on kuu, Jupiter planeetta, Halleyn komeetta komeetta ja Andromeda galaksi.
      t(["Aurinko", "Sirius", "Betelgeuse"], ["Vega", "Pohjantähti"], ["Kuu", "Jupiter", "Halleyn komeetta", "Andromeda"],
        "Ne loistavat omaa valoaan.", "Kaikki viisi ovat tähtiä."),
    ],
  },
  {
    id: "j-038",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (rannikot), Yhdysvaltain osavaltiot, YK:n peruskirja (turvallisuusneuvosto).",
    tehtavat: [
      // Mustanmeren rantavaltiot: Bulgaria, Romania, Ukraina, Venäjä, Georgia, Turkki. Moldovalla ei ole rannikkoa.
      t(["Bulgaria", "Romania", "Georgia"], ["Ukraina", "Turkki"], ["Kreikka", "Armenia", "Moldova", "Unkari"],
        "Rannalla Varna, Odessa ja Batumi.", "Kaikki viisi ovat Mustanmeren rantavaltioita."),
      // Ontario ja Quebec ovat Kanadan provinsseja, Queensland Australian osavaltio, Baijeri Saksan osavaltio.
      t(["Texas", "Florida", "Ohio"], ["Alaska", "Montana"], ["Ontario", "Quebec", "Queensland", "Baijeri"],
        "Tähtiä on lipussa viisikymmentä.", "Kaikki viisi ovat Yhdysvaltojen osavaltioita."),
      // Pysyviä jäseniä on täsmälleen viisi. Saksa, Japani, Intia ja Brasilia tavoittelevat paikkaa (G4).
      t(["Kiina", "Venäjä", "Ranska"], ["Yhdysvallat", "Iso-Britannia"], ["Saksa", "Japani", "Intia", "Brasilia"],
        "Niillä on veto-oikeus.", "Kaikki viisi ovat YK:n turvallisuusneuvoston pysyviä jäseniä."),
    ],
  },
  {
    id: "j-039",
    aihe: "Musiikki",
    otsikko: HENKILOT,
    kuva: "cd",
    lahde: "en.wikipedia: The Beatles (jäsenet), Giuseppe Verdi (oopperat), Michael Jackson discography (studioalbumit).",
    tehtavat: [
      // Pete Best oli rumpali 1960–62 ennen Ringoa. Jagger, May, Mercury ja Clapton eivät olleet jäseniä (Clapton soitti
      // levyllä vierailijana, ei jäsenenä).
      t(["John Lennon", "Paul McCartney", "George Harrison"], ["Ringo Starr", "Pete Best"], ["Mick Jagger", "Brian May", "Freddie Mercury", "Eric Clapton"],
        "Liverpoolin poikia.", "Kaikki viisi ovat olleet The Beatlesin jäseniä."),
      // Carmen (Bizet), Tosca ja La Bohème (Puccini), Taikahuilu (Mozart). Rossinikin sävelsi Otellon, mutta Verdin
      // Otello on yhtä lailla Verdin.
      t(["Aida", "La traviata", "Rigoletto"], ["Otello", "Nabucco"], ["Carmen", "Tosca", "Taikahuilu", "La Bohème"],
        "Italialainen mestari, 1800-luku.", "Kaikki viisi ovat Giuseppe Verdin oopperoita."),
      // Purple Rain (Prince), Like a Virgin (Madonna), Born in the U.S.A. (Springsteen), Rumours (Fleetwood Mac).
      t(["Thriller", "Bad", "Dangerous"], ["Off the Wall", "HIStory"], ["Purple Rain", "Like a Virgin", "Born in the U.S.A.", "Rumours"],
        "Kuunkävelyn kuningas.", "Kaikki viisi ovat Michael Jacksonin albumeita."),
    ],
  },
  {
    id: "j-040",
    aihe: "Ruoka ja juoma",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Toimituksen yleistieto; Wikipedia: pastalaadut, juustot, ristikukkaiskasvit (Brassicaceae).",
    tehtavat: [
      // Risotto on riisiruoka, polenta maissipuuro, bruschetta ja focaccia leipää. Gnocchi jätetty pois (rajatapaus).
      t(["Spagetti", "Penne", "Fusilli"], ["Tagliatelle", "Farfalle"], ["Risotto", "Polenta", "Bruschetta", "Focaccia"],
        "Durumvehnää ja kiehuvaa vettä.", "Kaikki viisi ovat pastalaatuja."),
      // Tofu on soijaa, hummus kikhernettä, tzatziki jogurttia, pesto basilikaa. Rahka jätetty pois (rajatapaus).
      t(["Brie", "Gouda", "Emmental"], ["Feta", "Halloumi"], ["Tofu", "Hummus", "Tzatziki", "Pesto"],
        "Maidosta juoksetettu.", "Kaikki viisi ovat juustoja."),
      // Lanttu ja retiisi ovat ristikukkaisia kaalikasveja (Brassicaceae). Porkkana, peruna, tomaatti ja kurkku eivät.
      t(["Parsakaali", "Kukkakaali", "Lanttu"], ["Retiisi", "Lehtikaali"], ["Porkkana", "Peruna", "Tomaatti", "Kurkku"],
        "Samaa kasviheimoa kuin sinappi.", "Kaikki viisi ovat kaalikasveja."),
    ],
  },
  {
    id: "j-041",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat ja hallintomuoto), Wikipedia: Volga.",
    tehtavat: [
      // Ranskan naapurit Euroopassa: Belgia, Luxemburg, Saksa, Sveitsi, Italia, Monaco, Espanja, Andorra; lisäksi
      // Brasilia, Suriname ja Alankomaat merentakaisten alueiden kautta. Alankomaat jätetty pois harhauttimista.
      t(["Espanja", "Belgia", "Sveitsi"], ["Andorra", "Luxemburg"], ["Portugali", "Itävalta", "Tanska", "Puola"],
        "Pariisista pääsee junalla ilman välimaata.", "Kaikki viisi rajautuvat Ranskaan."),
      // Moskova on Moskvajoen, Pietari Nevan, Kiova Dneprin ja Minsk Svislatšin varrella.
      t(["Kazan", "Samara", "Volgograd"], ["Nižni Novgorod", "Astrahan"], ["Moskova", "Pietari", "Kiova", "Minsk"],
        "Euroopan pisin joki.", "Kaikki viisi kaupunkia sijaitsevat Volgan varrella."),
      // Liittovaltioita: Saksa, Yhdysvallat, Australia, Brasilia, Kanada (myös Sveitsi, Itävalta, Intia …). Ranska,
      // Japani, Kiina ja Italia ovat yhtenäisvaltioita.
      t(["Saksa", "Yhdysvallat", "Australia"], ["Brasilia", "Kanada"], ["Ranska", "Japani", "Kiina", "Italia"],
        "Osavaltiot tai provinssit omine parlamentteineen.", "Kaikki viisi ovat liittovaltioita."),
    ],
  },
  {
    id: "j-042",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (kunnat.json) ja väestö 31.12.2025, hiihtokeskusten sijaintikunnat.",
    tehtavat: [
      // Koneellisesti: kunnat.json. Rauma ja Kokemäki ovat Satakuntaa, Hanko Uuttamaata, Forssa Kanta-Hämettä.
      t(["Turku", "Salo", "Naantali"], ["Raisio", "Uusikaupunki"], ["Rauma", "Hanko", "Forssa", "Kokemäki"],
        "Aurajoen maakunta.", "Kaikki viisi kuntaa kuuluvat Varsinais-Suomeen."),
      // Levi (Kittilä), Ylläs (Kolari), Pyhä (Pelkosenniemi), Saariselkä (Inari), Olos (Muonio) ovat Lapissa. Ruka on
      // Kuusamossa (Pohjois-Pohjanmaa), Vuokatti Sotkamossa (Kainuu), Tahko Kuopiossa, Himos Jämsässä.
      t(["Levi", "Ylläs", "Pyhä"], ["Saariselkä", "Olos"], ["Ruka", "Vuokatti", "Tahko", "Himos"],
        "Napapiirin pohjoispuolella vai ei?", "Kaikki viisi hiihtokeskusta sijaitsevat Lapin maakunnassa."),
      // Kuusi suurinta 31.12.2025: Helsinki, Espoo, Tampere, Vantaa, Oulu, Turku. Seitsemäs Jyväskylä.
      t(["Helsinki", "Espoo", "Tampere"], ["Oulu", "Vantaa"], ["Jyväskylä", "Lahti", "Kuopio", "Pori"],
        "Mieti asukaslukua.", "Kaikki viisi kuuluvat Suomen kuuden suurimman kaupungin joukkoon."),
    ],
  },
  {
    id: "j-043",
    aihe: "Tunnetut suomalaiset",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "SDP (puheenjohtajat 1963–), Kansallisbiografia, Suomen Hiihtoliitto (mäkihyppy).",
    tehtavat: [
      // Halonen, Tuomioja ja Ahtisaari eivät ole olleet SDP:n puheenjohtajia; Koivisto ei myöskään.
      // Vaihtoehdot: "pääministeri" sopii lähtöön ja Koivistoon, mutta ei kumpaankaan oikeaan → ei paria.
      t(["Kalevi Sorsa", "Paavo Lipponen", "Sanna Marin"], ["Jutta Urpilainen", "Antti Lindtman"], ["Tarja Halonen", "Erkki Tuomioja", "Martti Ahtisaari", "Mauno Koivisto"],
        "Punainen ruusu rinnassa puoluekokouksessa.", "Kaikki viisi ovat olleet SDP:n puheenjohtajia."),
      // Harhauttimet ovat hiihtäjiä ja alppihiihtäjä; yhdistetyn urheilijat jätetty pois (hyppäävät myös mäkeä).
      t(["Matti Nykänen", "Janne Ahonen", "Toni Nieminen"], ["Jari Puikkonen", "Janne Happonen"], ["Mika Myllylä", "Eero Mäntyranta", "Juha Mieto", "Kalle Palander"],
        "Lentoa ja telemark-alastulo.", "Kaikki viisi ovat mäkihyppääjiä."),
      // Wäinö Aaltonen oli kuvanveistäjä, Aalto arkkitehti, Sibelius säveltäjä, Leino runoilija.
      t(["Akseli Gallen-Kallela", "Albert Edelfelt", "Helene Schjerfbeck"], ["Hugo Simberg", "Pekka Halonen"], ["Wäinö Aaltonen", "Alvar Aalto", "Jean Sibelius", "Eino Leino"],
        "Sivellin ja öljyvärit.", "Kaikki viisi ovat taidemaalareita."),
    ],
  },
  {
    id: "j-044",
    aihe: "Luonto",
    otsikko: PAIKAT,
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi), Wikipedia: valaat (Cetacea).",
    tehtavat: [
      // Muurahainen ja sudenkorento ovat hyönteisiä, tuhatjalkainen tuhatjalkaisia, rapu äyriäinen.
      t(["Puutiainen", "Skorpioni", "Lukki"], ["Tarantella", "Ristihämähäkki"], ["Muurahainen", "Tuhatjalkainen", "Rapu", "Sudenkorento"],
        "Laske jalat: niitä on kahdeksan.", "Kaikki viisi ovat hämähäkkieläimiä."),
      // Sammal, saniainen, kanerva ja suopursu ovat kasveja. Jäkälä jätetty pois (sienen ja levän yhteiselämä).
      t(["Kantarelli", "Herkkutatti", "Kärpässieni"], ["Mustatorvisieni", "Korvasieni"], ["Sammal", "Saniainen", "Kanerva", "Suopursu"],
        "Itiöemä metsän pohjalla.", "Kaikki viisi ovat sieniä."),
      // Miekkavalas ja pullokuonodelfiini ovat hammasvalaita. Valashai on hai, mursu ja merileijona hylkeiden
      // sukulaisia, manaatti sireeni.
      t(["Sinivalas", "Kaskelotti", "Ryhävalas"], ["Miekkavalas", "Pullokuonodelfiini"], ["Valashai", "Mursu", "Merileijona", "Manaatti"],
        "Nisäkkäitä, jotka eivät koskaan nouse maihin.", "Kaikki viisi ovat valaita."),
    ],
  },
  {
    id: "j-045",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Valtioiden liput (CIA World Factbook), Kaspianmeren rantavaltiot, Japanin kaupungit.",
    tehtavat: [
      // Puolikuu: Turkki, Pakistan, Algeria, Tunisia, Malesia (myös Azerbaidžan, Turkmenistan ym.). Saudi-Arabian,
      // Egyptin, Indonesian ja Libanonin (setri) lipuissa ei ole puolikuuta eikä tähteä, joten
      // vaihtoehtoinen ehto "tähti lipussa" ei tuota kilpailevaa paria. Jordania jätetty pois (tähti).
      t(["Turkki", "Pakistan", "Algeria"], ["Tunisia", "Malesia"], ["Saudi-Arabia", "Egypti", "Indonesia", "Libanon"],
        "Katso lippua: taivaankappale.", "Kaikkien viiden lipussa on puolikuu."),
      // Kaspianmeren rantavaltiot: Venäjä, Kazakstan, Turkmenistan, Iran, Azerbaidžan.
      t(["Iran", "Kazakstan", "Turkmenistan"], ["Azerbaidžan", "Venäjä"], ["Georgia", "Armenia", "Uzbekistan", "Irak"],
        "Maailman suurin järvi.", "Kaikki viisi rajautuvat Kaspianmereen."),
      // Soul ja Busan ovat Etelä-Koreassa, Shanghai Kiinassa, Taipei Taiwanissa.
      t(["Osaka", "Kioto", "Nagoya"], ["Sapporo", "Hiroshima"], ["Soul", "Busan", "Shanghai", "Taipei"],
        "Nousevan auringon maa.", "Kaikki viisi ovat Japanin kaupunkeja."),
    ],
  },
  {
    id: "j-046",
    aihe: "Kirjat ja elokuvat",
    otsikko: HENKILOT,
    kuva: "nostalgia",
    lahde: "Aleksis Kivi: Seitsemän veljestä; J. K. Rowling: Harry Potter; Shakespearen näytelmät (fi.wikipedia).",
    tehtavat: [
      // Veljekset: Juhani, Tuomas, Aapo, Simeoni, Timo, Lauri, Eero. Antti, Matti, Jussi ja Pentti eivät ole veljeksiä.
      t(["Juhani", "Tuomas", "Aapo"], ["Simeoni", "Lauri"], ["Antti", "Matti", "Jussi", "Pentti"],
        "Jukolan talo, eteläisessä Hämeessä.", "Kaikki viisi ovat Seitsemän veljeksen veljeksiä."),
      // Gandalf, Frodo, Aragorn ja Legolas ovat Taru sormusten herrasta -hahmoja.
      t(["Hermione", "Ron", "Dumbledore"], ["Hagrid", "Snape"], ["Gandalf", "Frodo", "Aragorn", "Legolas"],
        "Tylypahkan käytävillä.", "Kaikki viisi ovat Harry Potter -kirjojen hahmoja."),
      // Faust (Goethe), Nukkekoti (Ibsen), Kirsikkapuisto (Tšehov), Tartuffe (Molière). Myrsky = The Tempest.
      t(["Hamlet", "Macbeth", "Othello"], ["Kuningas Lear", "Myrsky"], ["Faust", "Nukkekoti", "Kirsikkapuisto", "Tartuffe"],
        "Lontoon Globe-teatteri.", "Kaikki viisi ovat William Shakespearen näytelmiä."),
    ],
  },
  {
    id: "j-047",
    aihe: "Historia",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "Wikipedia: antiikin Kreikan filosofit, Rooman keisarit, Yhdysvaltain presidentit.",
    tehtavat: [
      // Cicero, Seneca, Marcus Aurelius ja Augustinus olivat roomalaisia (Augustinus Pohjois-Afrikasta).
      t(["Sokrates", "Platon", "Aristoteles"], ["Diogenes", "Pythagoras"], ["Cicero", "Seneca", "Marcus Aurelius", "Augustinus"],
        "Ateenan torilla väiteltiin.", "Kaikki viisi ovat antiikin Kreikan filosofeja."),
      // Julius Caesar oli diktaattori, ei keisari (ansa). Hannibal, Kleopatra ja Spartacus eivät hallinneet Roomaa.
      t(["Augustus", "Nero", "Caligula"], ["Hadrianus", "Trajanus"], ["Julius Caesar", "Hannibal", "Kleopatra", "Spartacus"],
        "Purppuraviitta Roomassa.", "Kaikki viisi ovat olleet Rooman keisareita."),
      // Franklin oli perustajaisä, ei presidentti. Gore, Hillary Clinton ja Harris hävisivät presidentinvaalinsa.
      t(["Abraham Lincoln", "John F. Kennedy", "Barack Obama"], ["Dwight Eisenhower", "Harry S. Truman"], ["Benjamin Franklin", "Al Gore", "Hillary Clinton", "Kamala Harris"],
        "Valkoisen talon asukkaita.", "Kaikki viisi ovat olleet Yhdysvaltojen presidenttejä."),
    ],
  },
  {
    id: "j-048",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat ja rannikot), Intian kaupungit.",
    tehtavat: [
      // Italian naapurit: Ranska, Sveitsi, Itävalta, Slovenia, San Marino, Vatikaani. Monaco rajautuu vain Ranskaan.
      t(["Ranska", "Sveitsi", "Itävalta"], ["Slovenia", "San Marino"], ["Kroatia", "Unkari", "Malta", "Monaco"],
        "Saappaan naapurit.", "Kaikki viisi rajautuvat Italiaan."),
      // Punaisenmeren rantavaltiot: Egypti, Sudan, Eritrea, Djibouti, Jemen, Saudi-Arabia (Jordania ja Israel Akaban
      // lahdella). Oman on Arabianmeren, Somalia Adeninlahden rannalla; Etiopia on sisämaavaltio.
      t(["Egypti", "Sudan", "Eritrea"], ["Saudi-Arabia", "Jemen"], ["Oman", "Etiopia", "Libya", "Somalia"],
        "Mooseksen ylittämä meri.", "Kaikki viisi ovat Punaisenmeren rantavaltioita."),
      // Karachi ja Lahore ovat Pakistanissa, Dhaka Bangladeshissa, Kathmandu Nepalissa.
      t(["Mumbai", "Delhi", "Kolkata"], ["Chennai", "Bangalore"], ["Karachi", "Lahore", "Dhaka", "Kathmandu"],
        "Maailman väkirikkain demokratia.", "Kaikki viisi ovat Intian kaupunkeja."),
    ],
  },
  {
    id: "j-049",
    aihe: "Musiikki",
    otsikko: HENKILOT,
    kuva: "cd",
    lahde: "en.wikipedia: The Rolling Stones (jäsenet), Mozartin oopperat, The Beatles discography.",
    tehtavat: [
      // Brian Jones oli perustajajäsen, Ronnie Wood mukana vuodesta 1975. Page ja Plant (Led Zeppelin), Daltrey ja
      // Townshend (The Who) eivät ole olleet jäseniä.
      t(["Mick Jagger", "Keith Richards", "Charlie Watts"], ["Ronnie Wood", "Brian Jones"], ["Jimmy Page", "Robert Plant", "Roger Daltrey", "Pete Townshend"],
        "Kieli ja huulet logossa.", "Kaikki viisi ovat olleet The Rolling Stonesin jäseniä."),
      // Carmen (Bizet), Aida (Verdi), Tosca (Puccini), Fidelio (Beethoven).
      t(["Taikahuilu", "Don Giovanni", "Figaron häät"], ["Così fan tutte", "Idomeneo"], ["Carmen", "Aida", "Tosca", "Fidelio"],
        "Salzburgin ihmelapsi.", "Kaikki viisi ovat Wolfgang Amadeus Mozartin oopperoita."),
      // Pet Sounds (Beach Boys), Tommy (The Who), Aftermath ja Exile on Main St. (Rolling Stones).
      t(["Abbey Road", "Revolver", "Help!"], ["Let It Be", "Rubber Soul"], ["Pet Sounds", "Tommy", "Aftermath", "Exile on Main St."],
        "Neljä liverpoolilaista studiossa.", "Kaikki viisi ovat The Beatlesin albumeita."),
    ],
  },
  {
    id: "j-050",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (kunnat.json), Tampereen kaupunki (kaupunginosat), evl.fi (hiippakunnat).",
    tehtavat: [
      // Koneellisesti: kunnat.json. Mikkeli on Etelä-Savoa, Kuopio ja Varkaus Pohjois-Savoa, Seinäjoki Etelä-Pohjanmaata.
      t(["Jyväskylä", "Jämsä", "Äänekoski"], ["Laukaa", "Keuruu"], ["Mikkeli", "Kuopio", "Seinäjoki", "Varkaus"],
        "Päijänteen pohjoispää.", "Kaikki viisi kuntaa kuuluvat Keski-Suomeen."),
      // Kupittaa ja Varissuo ovat Turkua, Linnanmaa Oulua, Kuokkala Jyväskylää.
      t(["Hervanta", "Pyynikki", "Kaleva"], ["Tesoma", "Härmälä"], ["Kupittaa", "Varissuo", "Linnanmaa", "Kuokkala"],
        "Kahden järven välissä.", "Kaikki viisi ovat Tampereen kaupunginosia."),
      // Ev.-lut. hiippakuntien tuomiokirkot: Turku, Tampere, Oulu, Mikkeli, Kuopio, Lapua, Helsinki, Espoo, Porvoo.
      t(["Turku", "Tampere", "Helsinki"], ["Oulu", "Lapua"], ["Lahti", "Pori", "Vaasa", "Rovaniemi"],
        "Piispan kirkko.", "Kaikissa viidessä kaupungissa on evankelis-luterilainen tuomiokirkko."),
    ],
  },
  {
    id: "j-051",
    aihe: "Urheilu",
    otsikko: HENKILOT,
    kuva: "urheilu",
    lahde: "France Football (Ballon d'Or), FIA (F1-maailmanmestarit), Premier League ja Football League (mestarit).",
    tehtavat: [
      // Litmanen, Henry, Maldini ja Xavi eivät voittaneet Ballon d'Oria; kaikki ovat lopettaneet uransa.
      t(["Lionel Messi", "Cristiano Ronaldo", "Zinédine Zidane"], ["Luka Modrić", "Karim Benzema"], ["Jari Litmanen", "Thierry Henry", "Paolo Maldini", "Xavi"],
        "Kultainen pallo.", "Kaikki viisi ovat voittaneet Ballon d'Or -palkinnon."),
      // Moss, Barrichello, Webber ja Coulthard eivät koskaan voittaneet mestaruutta; kaikki ovat lopettaneet.
      t(["Michael Schumacher", "Ayrton Senna", "Lewis Hamilton"], ["Max Verstappen", "Fernando Alonso"], ["Stirling Moss", "Rubens Barrichello", "Mark Webber", "David Coulthard"],
        "Kauden paras kuski.", "Kaikki viisi ovat voittaneet Formula 1 -maailmanmestaruuden."),
      // Leicester 2016, Blackburn 1995. West Ham, Southampton, Fulham ja Crystal Palace eivät ole voittaneet
      // Englannin mestaruutta (Palace voitti FA Cupin 2025, ei liigaa).
      t(["Arsenal", "Chelsea", "Liverpool"], ["Leicester City", "Blackburn Rovers"], ["West Ham", "Southampton", "Fulham", "Crystal Palace"],
        "Kauden lopussa pokaali ja mestaruusmitalit.", "Kaikki viisi seuraa ovat voittaneet Englannin mestaruuden."),
    ],
  },
  {
    id: "j-052",
    aihe: "Luonto",
    otsikko: PAIKAT,
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi), BirdLife Suomi (muuttolinnut), Wikipedia: kissaeläimet (Felidae).",
    tehtavat: [
      // Kani on jäniseläin (ansa), siili ja päästäinen hyönteissyöjiä, lepakko lepakko.
      t(["Orava", "Majava", "Hamsteri"], ["Marsu", "Piikkisika"], ["Kani", "Siili", "Päästäinen", "Lepakko"],
        "Etuhampaat kasvavat koko elämän.", "Kaikki viisi ovat jyrsijöitä."),
      // Talitiainen, harakka, pyy ja kuukkeli ovat paikkalintuja. Kottaraisista ja kiuruista valtaosa muuttaa.
      t(["Kurki", "Kottarainen", "Kiuru"], ["Haarapääsky", "Käki"], ["Talitiainen", "Harakka", "Pyy", "Kuukkeli"],
        "Syksyllä etelään.", "Kaikki viisi ovat Suomen muuttolintuja."),
      // Hyeena (hyeenat), mangusti (mangustit), näätä (näätäeläimet) ja sivettikissa (sivettieläimet) eivät ole kissaeläimiä.
      t(["Ilves", "Leijona", "Gepardi"], ["Puuma", "Jaguaari"], ["Hyeena", "Mangusti", "Näätä", "Sivettikissa"],
        "Sisäänvedettävät kynnet ja kehräys.", "Kaikki viisi ovat kissaeläimiä."),
    ],
  },
  {
    id: "j-053",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (rannikot), Kanadan provinssit, Brasilian kaupungit.",
    tehtavat: [
      // Adrianmeren rantavaltiot: Italia, Slovenia, Kroatia, Bosnia ja Hertsegovina, Montenegro, Albania. Kreikan
      // rannikko on Joonianmerta.
      t(["Italia", "Kroatia", "Albania"], ["Slovenia", "Montenegro"], ["Kreikka", "Serbia", "Unkari", "Itävalta"],
        "Venetsia ja Dubrovnik samalla merellä.", "Kaikki viisi ovat Adrianmeren rantavaltioita."),
      // Maine ja Vermont ovat Yhdysvaltain osavaltioita, Victoria ja Tasmania Australian.
      t(["Ontario", "Quebec", "Alberta"], ["Manitoba", "Nova Scotia"], ["Maine", "Victoria", "Tasmania", "Vermont"],
        "Vaahteranlehti lipussa.", "Kaikki viisi ovat Kanadan provinsseja."),
      // Buenos Aires (Argentiina), Montevideo (Uruguay), Lima (Peru), Asunción (Paraguay).
      t(["Rio de Janeiro", "São Paulo", "Salvador"], ["Recife", "Manaus"], ["Buenos Aires", "Montevideo", "Lima", "Asunción"],
        "Sambaa ja portugalia.", "Kaikki viisi ovat Brasilian kaupunkeja."),
    ],
  },
  {
    id: "j-054",
    aihe: "Ruoka ja juoma",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Toimituksen yleistieto; Wikipedia: sitrushedelmät (Citrus), palkokasvit (Fabaceae), kahvijuomat.",
    tehtavat: [
      // Ananas, kiivi, mango ja persimoni eivät ole sitrushedelmiä.
      t(["Appelsiini", "Sitruuna", "Greippi"], ["Lime", "Mandariini"], ["Ananas", "Kiivi", "Mango", "Persimoni"],
        "C-vitamiinia ja hapanta mehua.", "Kaikki viisi ovat sitrushedelmiä."),
      // Maapähkinä on palkokasvi (ansa); hasselpähkinä ja manteli eivät. Maissi ja vehnä ovat heiniä.
      t(["Herne", "Papu", "Linssi"], ["Kikherne", "Maapähkinä"], ["Hasselpähkinä", "Manteli", "Maissi", "Vehnä"],
        "Siemenet kasvavat palossa.", "Kaikki viisi ovat palkokasveja."),
      // Chai ja rooibos ovat teetä, matcha vihreää teetä, kaakao kaakaota.
      t(["Espresso", "Cappuccino", "Latte"], ["Macchiato", "Americano"], ["Chai", "Matcha", "Kaakao", "Rooibos"],
        "Paahdettuja papuja.", "Kaikki viisi ovat kahvijuomia."),
    ],
  },
  {
    id: "j-055",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Saksan osavaltiot (bundesrat.de), valtioiden pinta-alat (CIA World Factbook), Afrikan järvet.",
    tehtavat: [
      // Tiroli ja Salzburg ovat Itävallan osavaltioita, Elsass Ranskaa, Böömi Tšekkiä.
      t(["Baijeri", "Saksi", "Hessen"], ["Brandenburg", "Thüringen"], ["Tiroli", "Elsass", "Böömi", "Salzburg"],
        "Kuusitoista Land-aluetta.", "Kaikki viisi ovat Saksan osavaltioita."),
      // Malta 316 km², Andorra 468 km². Luxemburg 2 586 km², Kypros, Viro ja Slovenia paljon suurempia.
      t(["Monaco", "San Marino", "Liechtenstein"], ["Malta", "Andorra"], ["Luxemburg", "Kypros", "Viro", "Slovenia"],
        "Mittaa pinta-ala.", "Kaikkien viiden valtion pinta-ala on alle 1 000 neliökilometriä."),
      // Baikal (Venäjä), Titicaca (Peru/Bolivia), Laatokka (Venäjä), Balaton (Unkari).
      t(["Victoriajärvi", "Tanganjikajärvi", "Malawijärvi"], ["Tšadjärvi", "Turkanajärvi"], ["Baikal", "Titicaca", "Laatokka", "Balaton"],
        "Savannin vesistöjä.", "Kaikki viisi järveä ovat Afrikassa."),
    ],
  },
  {
    id: "j-056",
    aihe: "Suomalainen kulttuuri",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "Kansallisbiografia, Suomen Kansallisooppera, Alvar Aalto -säätiö (teosluettelo).",
    tehtavat: [
      // Linna, Paasilinna, Päätalo ja Oksanen ovat proosakirjailijoita (ei runokokoelmia).
      t(["Eino Leino", "Edith Södergran", "J. L. Runeberg"], ["Uuno Kailas", "Aaro Hellaakoski"], ["Väinö Linna", "Arto Paasilinna", "Kalle Päätalo", "Sofi Oksanen"],
        "Säkeitä ja runomittaa.", "Kaikki viisi ovat runoilijoita."),
      // Saijonmaa, Katri Helena, Loiri ja Virta ovat iskelmä- ja viihdelaulajia.
      t(["Karita Mattila", "Soile Isokoski", "Jorma Hynninen"], ["Matti Salminen", "Martti Talvela"], ["Arja Saijonmaa", "Katri Helena", "Vesa-Matti Loiri", "Olavi Virta"],
        "Aariat maailman suurilla näyttämöillä.", "Kaikki viisi ovat oopperalaulajia."),
      // Temppeliaukion kirkko (Timo ja Tuomo Suomalainen), Kansallismuseo (Gesellius, Lindgren, Saarinen),
      // Kiasma (Steven Holl), Musiikkitalo (LPR-arkkitehdit).
      t(["Finlandia-talo", "Paimion parantola", "Villa Mairea"], ["Savoy-maljakko", "Kulttuuritalo"], ["Temppeliaukion kirkko", "Kansallismuseo", "Kiasma", "Musiikkitalo"],
        "Sama suunnittelija, myös maljakko.", "Kaikki viisi ovat Alvar Aallon suunnittelemia."),
    ],
  },
  {
    id: "j-057",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat), Wikipedia: Niili, Kravun kääntöpiiri.",
    tehtavat: [
      // Brasilian naapurit: Uruguay, Argentiina, Paraguay, Bolivia, Peru, Kolumbia, Venezuela, Guyana, Suriname, Ranska
      // (Ranskan Guayana). Chile ja Ecuador ovat Etelä-Amerikan ainoat, jotka eivät rajaudu Brasiliaan.
      t(["Uruguay", "Guyana", "Peru"], ["Venezuela", "Bolivia"], ["Chile", "Ecuador", "Panama", "Meksiko"],
        "Etelä-Amerikan suurin naapuri.", "Kaikki viisi rajautuvat Brasiliaan."),
      // Assuan (Egypti) ja Juba (Etelä-Sudan, Valkoinen Niili). Addis Abeba, Nairobi, Tripoli ja Mogadishu eivät ole Niilin varrella.
      t(["Kairo", "Khartum", "Luxor"], ["Assuan", "Juba"], ["Addis Abeba", "Nairobi", "Tripoli", "Mogadishu"],
        "Faaraoiden joki.", "Kaikki viisi kaupunkia sijaitsevat Niilin varrella."),
      // Kravun kääntöpiiri (23,4° P): Meksiko, Egypti, Intia, Saudi-Arabia, Kiina, Algeria ym. Australia on Kauriin
      // kääntöpiirillä; Thaimaa, Turkki ja Indonesia eivät ole kummallakaan.
      t(["Egypti", "Intia", "Saudi-Arabia"], ["Kiina", "Algeria"], ["Australia", "Thaimaa", "Turkki", "Indonesia"],
        "Pohjoisen pallonpuoliskon tropiikin raja.", "Kravun kääntöpiiri kulkee kaikkien viiden maan kautta."),
    ],
  },
  {
    id: "j-058",
    aihe: "Urheilu",
    otsikko: HENKILOT,
    kuva: "urheilu",
    lahde: "Tour de France (letour.fr), World Marathon Majors (worldmarathonmajors.com), NHL.com.",
    tehtavat: [
      // Sagan, Cavendish, Zabel ja Cipollini voittivat etappeja ja pistekisoja, eivät kokonaiskilpailua; kaikki ovat lopettaneet.
      t(["Eddy Merckx", "Miguel Induráin", "Bernard Hinault"], ["Tadej Pogačar", "Chris Froome"], ["Peter Sagan", "Mark Cavendish", "Erik Zabel", "Mario Cipollini"],
        "Keltainen paita Pariisissa.", "Kaikki viisi ovat voittaneet Tour de Francen."),
      // World Marathon Majors: Tokio, Boston, Lontoo, Berliini, Chicago, New York, Sydney (2025–) ja Kapkaupunki (2027–).
      t(["New York", "Berliini", "Lontoo"], ["Tokio", "Boston"], ["Pariisi", "Rooma", "Helsinki", "Tukholma"],
        "42 195 metriä suurimpien joukossa.", "Kaikissa viidessä kaupungissa juostaan World Marathon Majors -maraton."),
      // Chicago Bulls ja LA Lakers (NBA), New York Yankees (MLB), Dallas Cowboys (NFL).
      t(["Detroit Red Wings", "Chicago Blackhawks", "Montreal Canadiens"], ["Anaheim Ducks", "Florida Panthers"], ["Chicago Bulls", "New York Yankees", "Dallas Cowboys", "LA Lakers"],
        "Kiekko ja kaukalo.", "Kaikki viisi ovat NHL-joukkueita."),
    ],
  },
  {
    id: "j-059",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (kunnat.json), Saimaa (Järviwiki), Helsingin kaupunki (saaret).",
    tehtavat: [
      // Koneellisesti: kunnat.json. Uusikaupunki ja Loimaa ovat Varsinais-Suomea, Vaasa Pohjanmaata, Parkano Pirkanmaata.
      t(["Pori", "Rauma", "Ulvila"], ["Kankaanpää", "Harjavalta"], ["Uusikaupunki", "Vaasa", "Parkano", "Loimaa"],
        "Kokemäenjoen suulla.", "Kaikki viisi kuntaa kuuluvat Satakuntaan."),
      // Lahti (Vesijärvi), Jyväskylä (Päijänne), Hämeenlinna (Vanajavesi), Tampere (Näsi- ja Pyhäjärvi). Joensuu jätetty
      // pois (Pyhäselkä luetaan joskus Suur-Saimaaseen).
      t(["Lappeenranta", "Savonlinna", "Imatra"], ["Mikkeli", "Puumala"], ["Lahti", "Jyväskylä", "Hämeenlinna", "Tampere"],
        "Norppa naapurina.", "Kaikki viisi sijaitsevat Saimaan rannalla."),
      // Ruissalo (Turku), Hailuoto (oma kunta), Seili (Parainen), Örö (Kemiönsaari).
      t(["Seurasaari", "Korkeasaari", "Pihlajasaari"], ["Vallisaari", "Lauttasaari"], ["Ruissalo", "Hailuoto", "Seili", "Örö"],
        "Lautalla tai sillalla pääkaupungista.", "Kaikki viisi ovat Helsingin saaria."),
    ],
  },
  {
    id: "j-060",
    aihe: "Luonto",
    otsikko: PAIKAT,
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi), Suomen Kennelliitto (kotimaiset rodut), Wikipedia: jalokivet.",
    tehtavat: [
      // Gibboni ja paviaani ovat kädellisiä. Laiskiainen, koala, pesukarhu ja surikaatti eivät.
      t(["Gorilla", "Simpanssi", "Oranki"], ["Gibboni", "Paviaani"], ["Laiskiainen", "Koala", "Pesukarhu", "Surikaatti"],
        "Ihmisen lähisukulaisia.", "Kaikki viisi ovat kädellisiä."),
      // Kennelliiton kotimaiset rodut: suomenpystykorva, suomenlapinkoira, lapinporokoira, suomenajokoira, karjalankarhukoira.
      t(["Suomenpystykorva", "Lapinkoira", "Suomenajokoira"], ["Karjalankarhukoira", "Lapinporokoira"], ["Kultainennoutaja", "Saksanpaimenkoira", "Islanninlammaskoira", "Norjanharmaahirvikoira"],
        "Kotimaisia rotuja.", "Kaikki viisi ovat suomalaisia koirarotuja."),
      // Meripihka on fossiilihartsia, helmi ja koralli eliöperäisiä, graniitti kivilaji.
      t(["Timantti", "Rubiini", "Safiiri"], ["Smaragdi", "Topaasi"], ["Meripihka", "Helmi", "Koralli", "Graniitti"],
        "Hiottu kide sormuksessa.", "Kaikki viisi ovat jalokiviä."),
    ],
  },
  {
    id: "j-061",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "YK:n kaupunkitilastot, Etelä-Amerikan pääkaupungit, Skotlannin kaupungit (Wikipedia).",
    tehtavat: [
      // Bern/Zürich, Canberra/Sydney, Ottawa/Toronto, Ankara/Istanbul, Brasília/São Paulo. Ranskan, Japanin, Ruotsin
      // ja Suomen pääkaupunki on maan suurin.
      t(["Sveitsi", "Australia", "Kanada"], ["Turkki", "Brasilia"], ["Ranska", "Japani", "Ruotsi", "Suomi"],
        "Onko pääkaupunki myös suurin kaupunki?", "Kaikissa viidessä maassa pääkaupunki on jokin muu kuin suurin kaupunki."),
      // Rio ja São Paulo eivät ole pääkaupunkeja (Brasília), Medellín ja Guayaquil eivät myöskään.
      t(["Lima", "Quito", "Bogotá"], ["Caracas", "Montevideo"], ["Rio de Janeiro", "São Paulo", "Medellín", "Guayaquil"],
        "Hallitus asuu täällä.", "Kaikki viisi ovat Etelä-Amerikan valtioiden pääkaupunkeja."),
      // Cardiff (Wales), Belfast (Pohjois-Irlanti), York ja Newcastle (Englanti).
      t(["Edinburgh", "Glasgow", "Aberdeen"], ["Dundee", "Inverness"], ["Cardiff", "Belfast", "York", "Newcastle"],
        "Säkkipilli ja kilttihame.", "Kaikki viisi ovat Skotlannin kaupunkeja."),
    ],
  },
  {
    id: "j-062",
    aihe: "Kirjat ja elokuvat",
    otsikko: HENKILOT,
    kuva: "nostalgia",
    lahde: "Disney Princess -kokoelma, Tähtien sota (starwars.com), H. C. Andersenin sadut (fi.wikipedia).",
    tehtavat: [
      // Peppi ja Ronja (Lindgren), Liisa (Disney, mutta ei prinsessa), Dorothy (Oz).
      t(["Lumikki", "Tuhkimo", "Ariel"], ["Belle", "Jasmine"], ["Peppi Pitkätossu", "Ronja", "Liisa", "Dorothy"],
        "Disneyn kruunupäät.", "Kaikki viisi ovat Disneyn prinsessoja."),
      // Spock ja James T. Kirk (Star Trek), Gandalf (Tolkien), Neo (Matrix).
      t(["Luke Skywalker", "Han Solo", "Chewbacca"], ["Yoda", "Leia"], ["Spock", "James T. Kirk", "Gandalf", "Neo"],
        "Kauan sitten kaukaisessa galaksissa.", "Kaikki viisi ovat Tähtien sodan hahmoja."),
      // Punahilkka, Hannu ja Kerttu, Ruusunen (Grimm), Saapasjalkakissa (Perrault).
      t(["Pieni merenneito", "Ruma ankanpoikanen", "Lumikuningatar"], ["Peukaloliisa", "Tulitikkutyttö"], ["Punahilkka", "Hannu ja Kerttu", "Ruusunen", "Saapasjalkakissa"],
        "Tanskalainen sadusetä.", "Kaikki viisi ovat H. C. Andersenin satuja."),
    ],
  },
  {
    id: "j-063",
    aihe: "Historia",
    otsikko: HENKILOT,
    kuva: null,
    lahde: "gov.uk (pääministerit), bundesregierung.de (liittokanslerit), elysee.fr (presidentit).",
    tehtavat: [
      // Corbyn ja Miliband johtivat työväenpuoluetta, Farage brexit-liikettä, Clegg oli varapääministeri.
      t(["Winston Churchill", "Margaret Thatcher", "Tony Blair"], ["Boris Johnson", "Theresa May"], ["Jeremy Corbyn", "Nigel Farage", "Ed Miliband", "Nick Clegg"],
        "Downing Street 10.", "Kaikki viisi ovat olleet Ison-Britannian pääministereitä."),
      // Schäuble, Baerbock, Fischer ja Schulz olivat ministereitä tai kansleriehdokkaita, eivät liittokanslereita.
      t(["Angela Merkel", "Helmut Kohl", "Willy Brandt"], ["Olaf Scholz", "Gerhard Schröder"], ["Wolfgang Schäuble", "Annalena Baerbock", "Joschka Fischer", "Martin Schulz"],
        "Berliinin kanslerinvirasto.", "Kaikki viisi ovat olleet Saksan liittokanslereita."),
      // Napoleon oli keisari (ja konsuli), ei tasavallan presidentti. Le Penit ja Royal hävisivät vaalinsa.
      t(["Charles de Gaulle", "François Mitterrand", "Jacques Chirac"], ["Nicolas Sarkozy", "Emmanuel Macron"], ["Marine Le Pen", "Napoleon", "Ségolène Royal", "Jean-Marie Le Pen"],
        "Élysée-palatsi.", "Kaikki viisi ovat olleet Ranskan presidenttejä."),
    ],
  },
  {
    id: "j-064",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat), YK:n jäsenvaltiot (Oseania).",
    tehtavat: [
      // Intian naapurit: Pakistan, Kiina, Nepal, Bhutan, Bangladesh, Myanmar (ja Afganistan Kashmirin kautta, kiistanalainen).
      t(["Pakistan", "Nepal", "Kiina"], ["Bangladesh", "Myanmar"], ["Sri Lanka", "Thaimaa", "Iran", "Malediivit"],
        "Ganges ja Himalaja.", "Kaikki viisi rajautuvat Intiaan."),
      // Itävallan naapurit: Saksa, Tšekki, Slovakia, Unkari, Slovenia, Italia, Sveitsi, Liechtenstein.
      t(["Saksa", "Sveitsi", "Italia"], ["Unkari", "Liechtenstein"], ["Puola", "Ranska", "Kroatia", "Serbia"],
        "Wieniläisvalssin naapurit.", "Kaikki viisi rajautuvat Itävaltaan."),
      // Mauritius ja Seychellit ovat Intian valtameressä, Jamaika ja Barbados Karibialla.
      t(["Fidži", "Samoa", "Tonga"], ["Vanuatu", "Palau"], ["Mauritius", "Seychellit", "Jamaika", "Barbados"],
        "Maailman suurin valtameri.", "Kaikki viisi ovat Tyynenmeren saarivaltioita."),
    ],
  },
  {
    id: "j-065",
    aihe: "Musiikki",
    otsikko: HENKILOT,
    kuva: "rock",
    lahde: "fi.wikipedia: HIM ja The Rasmus (jäsenet); sinfoniaorkesterin soittimet.",
    tehtavat: [
      // HIM: Ville Valo, Mige (Mikko Paananen), Linde (Mikko Lindström), Burton (Janne Puurtinen), Gas Lipstick
      // (Mika Karppinen). Harhauttimet: Turunen (Nightwish), Monroe ja McCoy (Hanoi Rocks), Saaresto (Poets of the Fall).
      t(["Ville Valo", "Mige", "Linde"], ["Burton", "Gas Lipstick"], ["Tarja Turunen", "Michael Monroe", "Andy McCoy", "Marko Saaresto"],
        "Heartagrammi logona.", "Kaikki viisi ovat soittaneet tai laulaneet HIMissä."),
      // The Rasmus: Ylönen, Heinonen, Hakala, Rantasalmi (1994–2022) ja Suhonen (2022–).
      t(["Lauri Ylönen", "Eero Heinonen", "Aki Hakala"], ["Pauli Rantasalmi", "Emilia Suhonen"], ["Samu Haber", "Mr. Lordi", "Jesse Kaikuranta", "Ismo Alanko"],
        "In the Shadows.", "Kaikki viisi ovat soittaneet tai laulaneet The Rasmuksessa."),
      // Saksofoni on puupuhallin (lehdykkä), vaikka runko on metallia (ansa). Trumpetti, käyrätorvi, pasuuna ja tuuba ovat vaskia.
      t(["Huilu", "Oboe", "Klarinetti"], ["Fagotti", "Saksofoni"], ["Trumpetti", "Käyrätorvi", "Pasuuna", "Tuuba"],
        "Orkesterin puupuhallinryhmä.", "Kaikki viisi ovat puupuhaltimia."),
    ],
  },
  {
    id: "j-066",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (kunnat.json), Finavia (lentoasemat 2026).",
    tehtavat: [
      // Koneellisesti: kunnat.json. Kuusamo ja Pudasjärvi ovat Pohjois-Pohjanmaata, Nurmes Pohjois-Karjalaa, Iisalmi Pohjois-Savoa.
      t(["Kajaani", "Kuhmo", "Sotkamo"], ["Suomussalmi", "Paltamo"], ["Kuusamo", "Nurmes", "Iisalmi", "Pudasjärvi"],
        "Vuokatin vaarat ja Oulujärvi.", "Kaikki viisi kuntaa kuuluvat Kainuuseen."),
      // Finavian lentoasemat: mm. Kittilä, Rovaniemi, Ivalo, Joensuu, Kemi-Tornio (Kemissä). Lahdessa, Hämeenlinnassa,
      // Porvoossa ja Salossa ei ole Finavian lentoasemaa (Kouvola jätetty pois: Utti on Finavian). finavia.fi 12/2026.
      t(["Kittilä", "Rovaniemi", "Ivalo"], ["Joensuu", "Kemi"], ["Lahti", "Hämeenlinna", "Porvoo", "Salo"],
        "Kiitotie ja lähtöselvitys.", "Kaikilla viidellä paikkakunnalla on Finavian lentoasema."),
      // Koneellisesti: kunnat.json. Vaasa, Kristiinankaupunki ja Pietarsaari ovat Pohjanmaata, Kokkola Keski-Pohjanmaata.
      t(["Seinäjoki", "Lapua", "Kauhajoki"], ["Alavus", "Kurikka"], ["Vaasa", "Kokkola", "Kristiinankaupunki", "Pietarsaari"],
        "Lakeus ja härmäläiset.", "Kaikki viisi kuntaa kuuluvat Etelä-Pohjanmaahan."),
    ],
  },
  {
    id: "j-067",
    aihe: "Pelit ja vapaa-aika",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Wikipedia: lautapelit, Nintendo (pelisarjat), suomalaiset pelistudiot (Neogames).",
    tehtavat: [
      // Pasianssi ja pokeri ovat korttipelejä, sudoku numeropulma, mölkky pihapeli.
      t(["Shakki", "Monopoli", "Afrikan tähti"], ["Kimble", "Scrabble"], ["Pasianssi", "Pokeri", "Sudoku", "Mölkky"],
        "Pöydällä pelilauta ja nappulat.", "Kaikki viisi ovat lautapelejä."),
      // Sonic (Sega), Tetris (Aleksei Pažitnov), Minecraft (Mojang/Microsoft), Pac-Man (Namco).
      t(["Super Mario", "Zelda", "Donkey Kong"], ["Metroid", "Kirby"], ["Sonic", "Tetris", "Minecraft", "Pac-Man"],
        "Japanilainen pelijätti Kiotosta.", "Kaikki viisi ovat Nintendon pelisarjoja."),
      // Rovio, Supercell, Remedy (Max Payne, Alan Wake), Fingersoft. Candy Crush (King), Fortnite (Epic),
      // The Sims (Maxis), Counter-Strike (Valve).
      t(["Angry Birds", "Clash of Clans", "Max Payne"], ["Alan Wake", "Hill Climb Racing"], ["Candy Crush", "Fortnite", "The Sims", "Counter-Strike"],
        "Tehty Suomessa.", "Kaikki viisi ovat suomalaisten pelistudioiden pelejä."),
    ],
  },
  {
    id: "j-068",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat ja rannikot), Jugoslavian hajoaminen (Wikipedia).",
    tehtavat: [
      // Puolan naapurit: Saksa, Tšekki, Slovakia, Ukraina, Valko-Venäjä, Liettua, Venäjä (Kaliningrad).
      t(["Saksa", "Tšekki", "Ukraina"], ["Liettua", "Valko-Venäjä"], ["Latvia", "Unkari", "Itävalta", "Romania"],
        "Varsovan naapurit.", "Kaikki viisi rajautuvat Puolaan."),
      // Kolumbia (Karibianmeri = Atlantti) ja Panama. Perulla ja Ecuadorilla vain Tyynimeri, Brasilialla ja Argentiinalla
      // vain Atlantti. Chile jätetty pois (rannikkoa molemmilla puolin Tulimaata).
      t(["Yhdysvallat", "Kanada", "Meksiko"], ["Kolumbia", "Panama"], ["Peru", "Ecuador", "Brasilia", "Argentiina"],
        "Kaksi valtamerta, yksi maa.", "Kaikilla viidellä on rannikkoa sekä Atlantilla että Tyynellämerellä."),
      // Entiset Jugoslavian tasavallat: Slovenia, Kroatia, Bosnia ja Hertsegovina, Serbia, Montenegro, Pohjois-Makedonia.
      t(["Slovenia", "Kroatia", "Serbia"], ["Montenegro", "Pohjois-Makedonia"], ["Albania", "Bulgaria", "Kreikka", "Moldova"],
        "Titon valtio.", "Kaikki viisi kuuluivat Jugoslaviaan."),
    ],
  },
  {
    id: "j-069",
    aihe: "Urheilu",
    otsikko: PAIKAT,
    kuva: "urheilu",
    lahde: "LaLiga ja Serie A (mestaruushistoria), olympics.com ja lajiliitot (kamppailulajit).",
    tehtavat: [
      // Mestarit: Real, Barcelona, Atlético, Athletic, Valencia, Real Sociedad, Deportivo, Sevilla, Betis. Mallorca,
      // Celta, Espanyol ja Getafe eivät ole koskaan voittaneet Espanjan mestaruutta (tilanne 12/2026).
      t(["Real Madrid", "FC Barcelona", "Atlético Madrid"], ["Valencia", "Athletic Bilbao"], ["Mallorca", "Celta Vigo", "Espanyol", "Getafe"],
        "La Liga -pokaali vitriinissä.", "Kaikki viisi seuraa ovat voittaneet Espanjan mestaruuden."),
      // Roma 1942, 1983, 2001; Napoli 1987, 1990, 2023, 2025. Udinese, Parma, Empoli ja Sassuolo eivät ole voittaneet.
      t(["Juventus", "AC Milan", "Inter"], ["Napoli", "Roma"], ["Udinese", "Parma", "Empoli", "Sassuolo"],
        "Scudetto rinnassa.", "Kaikki viisi seuraa ovat voittaneet Italian mestaruuden."),
      // Jooga ja pilates ovat kehonhuoltoa, curling ja parkour eivät ole kamppailua. Tai chi ja capoeira jätetty pois.
      t(["Karate", "Judo", "Taekwondo"], ["Kendo", "Aikido"], ["Jooga", "Pilates", "Curling", "Parkour"],
        "Vyöarvot ja kumarrus.", "Kaikki viisi ovat kamppailulajeja."),
    ],
  },
  {
    id: "j-070",
    aihe: "Luonto",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "IUPAC (jaksollinen järjestelmä), Ilmatieteen laitos ja WMO (pilvilajit).",
    tehtavat: [
      // Happi, rikki, hiili ja fosfori ovat epämetalleja.
      t(["Rauta", "Kupari", "Sinkki"], ["Alumiini", "Titaani"], ["Happi", "Rikki", "Hiili", "Fosfori"],
        "Johtaa sähköä ja kiiltää.", "Kaikki viisi ovat metalleja."),
      // Jalokaasut: helium, neon, argon, krypton, ksenon, radon. Vety, typpi, kloori ja fluori reagoivat herkästi.
      t(["Helium", "Neon", "Argon"], ["Krypton", "Ksenon"], ["Vety", "Typpi", "Kloori", "Fluori"],
        "Jaksollisen järjestelmän oikea reuna.", "Kaikki viisi ovat jalokaasuja."),
      // Tornado on pyörremyrsky, monsuuni, sirokko ja föhn ovat tuulia.
      t(["Cumulus", "Stratus", "Cirrus"], ["Nimbostratus", "Cumulonimbus"], ["Tornado", "Monsuuni", "Sirokko", "Föhn"],
        "Katso taivaalle: latinankielisiä nimiä.", "Kaikki viisi ovat pilvilajeja."),
    ],
  },
  {
    id: "j-071",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat), Wikipedia: Mississippi, Aasian pääkaupungit.",
    tehtavat: [
      // Turkin naapurit: Kreikka, Bulgaria, Georgia, Armenia, Azerbaidžan (Nahitšivan), Iran, Irak, Syyria.
      t(["Kreikka", "Bulgaria", "Georgia"], ["Iran", "Syyria"], ["Libanon", "Romania", "Jordania", "Ukraina"],
        "Kahden maanosan valtion naapurit.", "Kaikki viisi rajautuvat Turkkiin."),
      // Chicago (Michiganjärvi), Houston, Dallas ja Kansas City (Missourijoki) eivät ole Mississippin varrella.
      t(["New Orleans", "Memphis", "St. Louis"], ["Minneapolis", "Baton Rouge"], ["Chicago", "Houston", "Dallas", "Kansas City"],
        "Huckleberry Finnin joki.", "Kaikki viisi kaupunkia sijaitsevat Mississippijoen varrella."),
      // Kuala Lumpur on Malesian virallinen pääkaupunki (hallinto Putrajayassa). Shanghai, Mumbai, Osaka ja Karachi
      // ovat suurkaupunkeja, eivät pääkaupunkeja. Jakarta jätetty pois (pääkaupungin siirto Nusantaraan kesken).
      t(["Bangkok", "Hanoi", "Manila"], ["Kuala Lumpur", "Phnom Penh"], ["Shanghai", "Mumbai", "Osaka", "Karachi"],
        "Hallituksen kaupunki.", "Kaikki viisi ovat Aasian valtioiden pääkaupunkeja."),
    ],
  },
  {
    id: "j-072",
    aihe: "Matkailu",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "NYC.gov (boroughs), Paris je t'aime (nähtävyydet), New7Wonders (2007).",
    tehtavat: [
      // New Yorkin viisi kaupunginosaa (borough): Manhattan, Brooklyn, Queens, Bronx, Staten Island.
      t(["Manhattan", "Brooklyn", "Queens"], ["Bronx", "Staten Island"], ["Hollywood", "Notting Hill", "Kreuzberg", "Trastevere"],
        "Iso Omena.", "Kaikki viisi ovat New Yorkin kaupunginosia."),
      // Colosseum (Rooma), Big Ben (Lontoo), Brandenburgin portti (Berliini), Sagrada Família (Barcelona).
      t(["Louvre", "Eiffel-torni", "Notre-Dame"], ["Riemukaari", "Sacré-Cœur"], ["Colosseum", "Big Ben", "Brandenburgin portti", "Sagrada Família"],
        "Seinen rannoilla.", "Kaikki viisi ovat Pariisin nähtävyyksiä."),
      // Uudet seitsemän ihmettä: Kiinan muuri, Petra, Kristus-patsas, Machu Picchu, Chichén Itzá, Colosseum, Taj Mahal.
      // Stonehenge, Akropolis, Angkor Wat ja Alhambra olivat finalisteja.
      t(["Machu Picchu", "Taj Mahal", "Petra"], ["Kiinan muuri", "Chichén Itzá"], ["Stonehenge", "Akropolis", "Angkor Wat", "Alhambra"],
        "Valittiin maailmanlaajuisella äänestyksellä 2007.", "Kaikki viisi ovat maailman seitsemän uuden ihmeen joukossa."),
    ],
  },
  {
    id: "j-073",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (lib/kuntaliitos/kunnat.json).",
    tehtavat: [
      // Koneellisesti: kunnat.json. Kemi ja Tornio ovat Lappia, Kokkola Keski-Pohjanmaata, Kajaani Kainuuta.
      t(["Oulu", "Raahe", "Kuusamo"], ["Ylivieska", "Kempele"], ["Kemi", "Tornio", "Kokkola", "Kajaani"],
        "Perämeren rannalta Rukalle.", "Kaikki viisi kuntaa kuuluvat Pohjois-Pohjanmaahan."),
      // Koneellisesti: kunnat.json. Varkaus on Pohjois-Savoa, Lappeenranta Etelä-Karjalaa, Heinola Päijät-Hämettä.
      t(["Mikkeli", "Savonlinna", "Pieksämäki"], ["Juva", "Mäntyharju"], ["Varkaus", "Lappeenranta", "Heinola", "Jyväskylä"],
        "Oopperajuhlat ja Olavinlinna.", "Kaikki viisi kuntaa kuuluvat Etelä-Savoon."),
      // Koneellisesti: kunnat.json. Lahti on Päijät-Hämettä, Porvoo ja Loviisa Uuttamaata, Imatra Etelä-Karjalaa.
      t(["Kotka", "Kouvola", "Hamina"], ["Pyhtää", "Miehikkälä"], ["Lahti", "Porvoo", "Loviisa", "Imatra"],
        "Kymijoen laakso.", "Kaikki viisi kuntaa kuuluvat Kymenlaaksoon."),
    ],
  },
  {
    id: "j-074",
    aihe: "Ruoka ja juoma",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Toimituksen yleistieto; Wikipedia: ranskalaiset leivonnaiset, japanilainen keittiö, Ruokatieto (perinneruoat).",
    tehtavat: [
      // Baklava (Turkki/Lähi-itä), strudel (Itävalta), tiramisu (Italia), churro (Espanja).
      t(["Croissant", "Éclair", "Macaron"], ["Madeleine", "Mille-feuille"], ["Baklava", "Strudel", "Tiramisu", "Churro"],
        "Pariisilaisen konditorian vitriini.", "Kaikki viisi ovat ranskalaisia leivonnaisia."),
      // Kimchi (Korea), pad thai (Thaimaa), dim sum (Kiina), pho (Vietnam).
      t(["Sushi", "Ramen", "Tempura"], ["Sashimi", "Yakitori"], ["Kimchi", "Pad thai", "Dim sum", "Pho"],
        "Puikoilla Tokiossa.", "Kaikki viisi ovat japanilaisia ruokia."),
      // Surströmming ja köttbullar (Ruotsi), smørrebrød (Tanska), pierogi (Puola). Lipeäkala jätetty pois (myös suomalainen).
      t(["Kalakukko", "Karjalanpiirakka", "Mämmi"], ["Rössypottu", "Leipäjuusto"], ["Surströmming", "Smørrebrød", "Köttbullar", "Pierogi"],
        "Kotimaan perinnepöytä.", "Kaikki viisi ovat suomalaisia perinneruokia."),
    ],
  },
  {
    id: "j-075",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat ja historia), Wikipedia: Sahara.",
    tehtavat: [
      // Etelä-Afrikan naapurit: Namibia, Botswana, Zimbabwe, Mosambik, Eswatini, Lesotho (enklaavi).
      t(["Namibia", "Botswana", "Zimbabwe"], ["Mosambik", "Lesotho"], ["Sambia", "Angola", "Malawi", "Tansania"],
        "Kapkaupungin maan naapurit.", "Kaikki viisi rajautuvat Etelä-Afrikkaan."),
      // Sahara ulottuu mm. Algeriaan, Libyaan, Egyptiin, Maliin, Nigeriin, Tšadiin, Sudaniin, Mauritaniaan.
      t(["Algeria", "Libya", "Egypti"], ["Mali", "Niger"], ["Kamerun", "Kenia", "Etiopia", "Ghana"],
        "Maailman suurin kuuma aavikko.", "Saharan aavikko ulottuu kaikkien viiden valtion alueelle."),
      // Vietnam (Ranska), Indonesia (Alankomaat), Filippiinit (Espanja, Yhdysvallat), Brasilia (Portugali).
      t(["Intia", "Australia", "Nigeria"], ["Malesia", "Uganda"], ["Vietnam", "Indonesia", "Filippiinit", "Brasilia"],
        "Imperiumi, jossa aurinko ei laskenut.", "Kaikki viisi ovat olleet Britannian siirtomaita."),
    ],
  },
  {
    id: "j-076",
    aihe: "Kirjat ja elokuvat",
    otsikko: HENKILOT,
    kuva: "nostalgia",
    lahde: "Aku Ankka (akuankka.fi, Ankkojen sukupuu), Tolkien: Taru sormusten herrasta, eon.co.uk (Bond-elokuvat).",
    tehtavat: [
      // Hansu Ankka on Akun serkku. Iines on Akun tyttöystävä (ansa), Mikki, Hessu ja Pelle eivät ole sukua.
      t(["Roope Ankka", "Tupu", "Hupu"], ["Lupu", "Hansu Ankka"], ["Iines Ankka", "Mikki Hiiri", "Hessu Hopo", "Pelle Peloton"],
        "Ankkojen sukupuu.", "Kaikki viisi ovat Aku Ankan sukulaisia."),
      // Klonkku = Gollum. Dumbledore (Potter), Aslan (Narnia), Merlin (Arthur-tarut), Conan (Robert E. Howard).
      t(["Frodo", "Gandalf", "Aragorn"], ["Legolas", "Klonkku"], ["Dumbledore", "Aslan", "Merlin", "Conan"],
        "Yksi sormus hallitsee kaikkia.", "Kaikki viisi ovat Taru sormusten herrasta -hahmoja."),
      // Top Gun, Die Hard, Speed ja Rambo ovat toimintaelokuvia, mutta eivät Bond-elokuvia.
      t(["Goldfinger", "Skyfall", "Moonraker"], ["Spectre", "GoldenEye"], ["Top Gun", "Die Hard", "Speed", "Rambo"],
        "Ravistettu, ei sekoitettu.", "Kaikki viisi ovat James Bond -elokuvia."),
    ],
  },
  {
    id: "j-077",
    aihe: "Luonto",
    otsikko: PAIKAT,
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi), Kasvimuseo (petokasvit), Luke (viljakasvit).",
    tehtavat: [
      // Saukko (näätäeläin), manaatti (sireeni), majava (jyrsijä), delfiini (valas).
      t(["Norppa", "Harmaahylje", "Kirjohylje"], ["Grönlanninhylje", "Leopardihylje"], ["Saukko", "Manaatti", "Majava", "Delfiini"],
        "Rannalla makoilevat räpylät.", "Kaikki viisi ovat hylkeitä."),
      // Kihokki, kärpäsloukku, vesiherne, kannukasvi ja yökönlehti pyydystävät hyönteisiä.
      t(["Kihokki", "Kärpäsloukku", "Vesiherne"], ["Kannukasvi", "Yökönlehti"], ["Voikukka", "Nokkonen", "Kaktus", "Kielo"],
        "Kasvi, joka syö hyönteisiä.", "Kaikki viisi ovat lihansyöjäkasveja."),
      // Tattari, kvinoa, amarantti ja chia ovat näennäisviljoja (eivät heinäkasveja).
      t(["Vehnä", "Ohra", "Ruis"], ["Kaura", "Hirssi"], ["Tattari", "Kvinoa", "Amarantti", "Chia"],
        "Heinäkasvien jyviä.", "Kaikki viisi ovat viljakasveja."),
    ],
  },
  {
    id: "j-078",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Wikipedia: Kauriin kääntöpiiri; CIA World Factbook (siirtomaahistoria, rannikot).",
    tehtavat: [
      // Kauriin kääntöpiiri (23,4° E): Brasilia, Australia, Chile, Argentiina, Madagaskar ym. Uruguay, Uusi-Seelanti,
      // Peru ja Indonesia eivät ole kääntöpiirillä.
      t(["Brasilia", "Australia", "Chile"], ["Argentiina", "Madagaskar"], ["Uruguay", "Uusi-Seelanti", "Peru", "Indonesia"],
        "Eteläisen tropiikin raja.", "Kauriin kääntöpiiri kulkee kaikkien viiden maan kautta."),
      // Kambodža (protektoraatti) ja Mali (Ranskan Sudan). Kenia ja Ghana (Britannia), Filippiinit (Espanja), Mosambik (Portugali).
      t(["Vietnam", "Senegal", "Algeria"], ["Kambodža", "Mali"], ["Kenia", "Ghana", "Filippiinit", "Mosambik"],
        "Virallinen kieli oli ranska.", "Kaikki viisi ovat olleet Ranskan siirtomaita."),
      // Portugalilla vain Atlantti, Bulgarialla Mustameri, Jordanialla Akabanlahti, Serbia on sisämaavaltio.
      t(["Espanja", "Italia", "Kreikka"], ["Libanon", "Tunisia"], ["Portugali", "Bulgaria", "Jordania", "Serbia"],
        "Mare Nostrum.", "Kaikki viisi ovat Välimeren rantavaltioita."),
    ],
  },
  {
    id: "j-079",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (lib/kuntaliitos/kunnat.json).",
    tehtavat: [
      // Koneellisesti: kunnat.json. Kouvola on Kymenlaaksoa, Mikkeli Etelä-Savoa, Kerava Uuttamaata.
      t(["Lahti", "Heinola", "Orimattila"], ["Hollola", "Asikkala"], ["Kouvola", "Jyväskylä", "Mikkeli", "Kerava"],
        "Salpausselän hyppyrimäet.", "Kaikki viisi kuntaa kuuluvat Päijät-Hämeeseen."),
      // Koneellisesti: kunnat.json. Hyvinkää on Uuttamaata, Akaa ja Valkeakoski Pirkanmaata, Loimaa Varsinais-Suomea.
      t(["Hämeenlinna", "Riihimäki", "Forssa"], ["Janakkala", "Hattula"], ["Hyvinkää", "Akaa", "Valkeakoski", "Loimaa"],
        "Hämeen linnan maakunta.", "Kaikki viisi kuntaa kuuluvat Kanta-Hämeeseen."),
      // Koneellisesti: kunnat.json. Savonlinna on Etelä-Savoa, Hamina ja Kotka Kymenlaaksoa, Joensuu Pohjois-Karjalaa.
      t(["Lappeenranta", "Imatra", "Parikkala"], ["Ruokolahti", "Taipalsaari"], ["Savonlinna", "Hamina", "Joensuu", "Kotka"],
        "Saimaan eteläranta ja Imatrankoski.", "Kaikki viisi kuntaa kuuluvat Etelä-Karjalaan."),
    ],
  },
  {
    id: "j-080",
    aihe: "Tiede",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "BIPM (SI-järjestelmä), Wikipedia: ohjelmointikielet, nobelprize.org.",
    tehtavat: [
      // SI-perusyksiköt: metri, kilogramma, sekunti, ampeeri, kelvin, mooli, kandela. Litra, newton, watti ja joule
      // ovat johdannaisyksiköitä tai SI:n ulkopuolisia.
      t(["Metri", "Kilogramma", "Sekunti"], ["Ampeeri", "Kelvin"], ["Litra", "Newton", "Watti", "Joule"],
        "Seitsemän peruspalikkaa.", "Kaikki viisi ovat SI-järjestelmän perusyksiköitä."),
      // HTML on merkintäkieli, Linux käyttöjärjestelmä, Excel ja Photoshop ohjelmistoja.
      t(["Python", "Java", "Rust"], ["Kotlin", "Haskell"], ["HTML", "Linux", "Excel", "Photoshop"],
        "Koodia kirjoitetaan näillä.", "Kaikki viisi ovat ohjelmointikieliä."),
      // Tesla, Hawking, Newton ja Darwin eivät saaneet Nobel-palkintoa (Newton ja Darwin elivät ennen palkintoa).
      t(["Albert Einstein", "Marie Curie", "Niels Bohr"], ["Max Planck", "Richard Feynman"], ["Nikola Tesla", "Stephen Hawking", "Isaac Newton", "Charles Darwin"],
        "Kunniaa Tukholmassa joulukuussa.", "Kaikki viisi ovat saaneet Nobelin fysiikan tai kemian palkinnon."),
    ],
  },
  {
    id: "j-081",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat), Wikipedia: aavikot, kanavat.",
    tehtavat: [
      // Saudi-Arabian naapurit: Jordania, Irak, Kuwait, Qatar, Arabiemiirikunnat, Oman, Jemen.
      t(["Jemen", "Oman", "Irak"], ["Jordania", "Kuwait"], ["Syyria", "Iran", "Egypti", "Libanon"],
        "Arabian niemimaan suurin maa.", "Kaikki viisi rajautuvat Saudi-Arabiaan."),
      // Serengeti on savanni, pampa ruohotasanko, Siperia ja Lappi metsää ja tunturia.
      t(["Sahara", "Gobi", "Kalahari"], ["Atacama", "Namib"], ["Serengeti", "Pampa", "Siperia", "Lappi"],
        "Kuivaa ja hiekkaa.", "Kaikki viisi ovat aavikoita."),
      // Salmet ovat luonnon muovaamia, kanavat kaivettuja.
      t(["Suezin kanava", "Panaman kanava", "Kielin kanava"], ["Korintin kanava", "Saimaan kanava"], ["Bosporinsalmi", "Gibraltarinsalmi", "Juutinrauma", "Beringinsalmi"],
        "Ihminen kaivoi väylän.", "Kaikki viisi ovat kaivettuja kanavia."),
    ],
  },
  {
    id: "j-082",
    aihe: "Elokuvat ja tv",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "pixar.com (elokuvat), oscars.org (paras elokuva), Yle Areena ja MTV (kotimaiset sarjat).",
    tehtavat: [
      // Shrek ja Madagascar (DreamWorks), Frozen ja Leijonakuningas (Walt Disney Animation, ei Pixar).
      t(["Toy Story", "Autot", "Up"], ["Coco", "WALL-E"], ["Shrek", "Frozen", "Madagascar", "Leijonakuningas"],
        "Pöytälamppu hyppii logossa.", "Kaikki viisi ovat Pixarin elokuvia."),
      // Gladiaattori (2000) ja Oppenheimer (2023). Tähtien sota, Avatar, Tappajahai ja Psyko eivät voittaneet parhaan
      // elokuvan Oscaria.
      t(["Titanic", "Casablanca", "Kummisetä"], ["Gladiaattori", "Oppenheimer"], ["Tähtien sota", "Avatar", "Tappajahai", "Psyko"],
        "Kultainen patsas, pääpalkinto.", "Kaikki viisi ovat voittaneet parhaan elokuvan Oscarin."),
      // Frendit, Dallas, Emmerdale ja Kauniit ja rohkeat ovat ulkomaisia.
      t(["Kummeli", "Salatut elämät", "Kotikatu"], ["Hovimäki", "Pasila"], ["Frendit", "Dallas", "Emmerdale", "Kauniit ja rohkeat"],
        "Tehty kotimaassa.", "Kaikki viisi ovat kotimaisia tv-sarjoja."),
    ],
  },
  {
    id: "j-083",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (maarajat), Amazonin valuma-alue (Wikipedia), Tanskan kuningaskunta.",
    tehtavat: [
      // Unkarin naapurit: Itävalta, Slovakia, Ukraina, Romania, Serbia, Kroatia, Slovenia.
      t(["Itävalta", "Slovakia", "Romania"], ["Serbia", "Kroatia"], ["Tšekki", "Puola", "Bulgaria", "Albania"],
        "Budapestin naapurit.", "Kaikki viisi rajautuvat Unkariin."),
      // Amazonin sademetsää: Brasilia, Peru, Kolumbia, Bolivia, Ecuador, Venezuela, Guyana, Suriname, Ranskan Guayana.
      t(["Brasilia", "Peru", "Kolumbia"], ["Ecuador", "Bolivia"], ["Chile", "Argentiina", "Uruguay", "Paraguay"],
        "Maailman suurin sademetsä.", "Amazonin sademetsä ulottuu kaikkien viiden maan alueelle."),
      // Fyn ja Seelanti ovat Tanskan saaria. Gotlanti (Ruotsi), Ahvenanmaa (Suomi), Islanti (itsenäinen),
      // Huippuvuoret (Norja).
      t(["Grönlanti", "Färsaaret", "Bornholm"], ["Fyn", "Seelanti"], ["Gotlanti", "Ahvenanmaa", "Islanti", "Huippuvuoret"],
        "Legoja ja smørrebrødia.", "Kaikki viisi kuuluvat Tanskan kuningaskuntaan."),
    ],
  },
  {
    id: "j-084",
    aihe: "Pelit ja vapaa-aika",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Wikipedia: korttipelit, paritanssit, lentoyhtiöt ja lentokonevalmistajat.",
    tehtavat: [
      // Shakki, kimble, tammi ja go ovat lautapelejä.
      t(["Pokeri", "Ristiseiska", "Kasino"], ["Bridge", "Musta Maija"], ["Shakki", "Kimble", "Tammi", "Go"],
        "Pakka sekaisin ja jako.", "Kaikki viisi ovat korttipelejä."),
      // Sumo, kendo ja karate ovat kamppailulajeja, jooga kehonhuoltoa.
      t(["Valssi", "Tango", "Salsa"], ["Rumba", "Foksi"], ["Sumo", "Kendo", "Jooga", "Karate"],
        "Saanko luvan?", "Kaikki viisi ovat paritansseja."),
      // Airbus, Boeing, Embraer ja Bombardier valmistavat lentokoneita, eivät lennä matkustajia.
      t(["Finnair", "Lufthansa", "KLM"], ["Ryanair", "Emirates"], ["Airbus", "Boeing", "Embraer", "Bombardier"],
        "Lennä meillä.", "Kaikki viisi ovat lentoyhtiöitä."),
    ],
  },
  {
    id: "j-085",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Italian ja Espanjan alueet sekä Australian osavaltiot (Wikipedia).",
    tehtavat: [
      // Bretagne ja Provence ovat Ranskaa, Algarve Portugalia, Baijeri Saksaa.
      t(["Toscana", "Lombardia", "Sisilia"], ["Piemonte", "Umbria"], ["Bretagne", "Algarve", "Provence", "Baijeri"],
        "Saappaan maakunnat.", "Kaikki viisi ovat Italian alueita."),
      // Normandia (Ranska), Flanderi ja Valloonia (Belgia), Tiroli (Itävalta).
      t(["Katalonia", "Andalusia", "Galicia"], ["Baskimaa", "Navarra"], ["Normandia", "Flanderi", "Valloonia", "Tiroli"],
        "Pyreneiden eteläpuolella.", "Kaikki viisi ovat Espanjan itsehallintoalueita."),
      // Ontario ja Yukon (Kanada), Florida ja Texas (Yhdysvallat).
      t(["Queensland", "Victoria", "Tasmania"], ["Uusi Etelä-Wales", "Länsi-Australia"], ["Ontario", "Florida", "Texas", "Yukon"],
        "Kenguru vaakunassa.", "Kaikki viisi ovat Australian osavaltioita."),
    ],
  },
  {
    id: "j-086",
    aihe: "Matkailu",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Visit London, Turismo Roma, Tourism Ireland.",
    tehtavat: [
      // Montmartre (Pariisi), Kreuzberg (Berliini), Brooklyn (New York), Trastevere (Rooma).
      t(["Soho", "Camden", "Chelsea"], ["Notting Hill", "Greenwich"], ["Montmartre", "Kreuzberg", "Brooklyn", "Trastevere"],
        "Thamesin varrella.", "Kaikki viisi ovat Lontoon kaupunginosia."),
      // Akropolis (Ateena), Louvre (Pariisi), Big Ben (Lontoo), Alhambra (Granada). Pietarinkirkko jätetty pois (Vatikaani).
      t(["Colosseum", "Pantheon", "Trevin suihkulähde"], ["Forum Romanum", "Espanjalaiset portaat"], ["Akropolis", "Louvre", "Big Ben", "Alhambra"],
        "Kaikki tiet vievät sinne.", "Kaikki viisi ovat Rooman nähtävyyksiä."),
      // Belfast on Pohjois-Irlannissa, mutta Irlannin saarella. Glasgow, Liverpool, Cardiff ja Reykjavik eivät ole.
      t(["Dublin", "Cork", "Belfast"], ["Galway", "Limerick"], ["Glasgow", "Liverpool", "Cardiff", "Reykjavik"],
        "Smaragdisaari.", "Kaikki viisi kaupunkia sijaitsevat Irlannin saarella."),
    ],
  },
  {
    id: "j-087",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "Wikipedia: Aasian joet, Itämeren valuma-alue, Karibian valtiot.",
    tehtavat: [
      // Niili (Afrikka), Volga (Eurooppa), Amazon (Etelä-Amerikka), Mississippi (Pohjois-Amerikka).
      t(["Jangtse", "Mekong", "Ganges"], ["Indus", "Huanghe"], ["Niili", "Volga", "Amazon", "Mississippi"],
        "Maailman suurimman maanosan vesiä.", "Kaikki viisi jokea virtaavat Aasiassa."),
      // Neva, Väinäjoki (Daugava), Veiksel, Oder ja Kemijoki laskevat Itämereen. Elbe ja Rein Pohjanmereen, Dnepr
      // Mustaanmereen, Seine Englannin kanaaliin.
      t(["Neva", "Väinäjoki", "Veiksel"], ["Oder", "Kemijoki"], ["Elbe", "Rein", "Dnepr", "Seine"],
        "Kotimeri on lähellä.", "Kaikki viisi jokea laskevat Itämereen."),
      // Malediivit ja Mauritius (Intian valtameri), Fidži (Tyynimeri), Sri Lanka (Intian valtameri).
      t(["Jamaika", "Kuuba", "Barbados"], ["Grenada", "Saint Lucia"], ["Malediivit", "Fidži", "Mauritius", "Sri Lanka"],
        "Rommia ja reggaeta.", "Kaikki viisi ovat Karibian saarivaltioita."),
    ],
  },
  {
    id: "j-088",
    aihe: "Maailman paikat",
    otsikko: PAIKAT,
    kuva: "world",
    lahde: "CIA World Factbook (siirtomaahistoria), YK:n jäsenvaltiot, Ison-Britannian kaupungit.",
    tehtavat: [
      // Brasilia (Portugali), Intia, Kanada ja Australia (Britannia; Kanadassa myös Ranska).
      t(["Meksiko", "Peru", "Filippiinit"], ["Kuuba", "Kolumbia"], ["Brasilia", "Intia", "Kanada", "Australia"],
        "Konkistadorien jäljet.", "Kaikki viisi ovat olleet Espanjan siirtomaita."),
      // Fidži (Tyynimeri), Jamaika (Karibia), Kypros ja Malta (Välimeri).
      t(["Malediivit", "Mauritius", "Seychellit"], ["Sri Lanka", "Madagaskar"], ["Fidži", "Jamaika", "Kypros", "Malta"],
        "Afrikan ja Aasian välinen meri.", "Kaikki viisi ovat Intian valtameren saarivaltioita."),
      // Dublin ja Cork (Irlanti), Calais (Ranska), Bergen (Norja).
      t(["Manchester", "Leeds", "Bristol"], ["Cardiff", "Belfast"], ["Dublin", "Cork", "Calais", "Bergen"],
        "Kuningas Kaarle III:n valtakunta.", "Kaikki viisi ovat Yhdistyneen kuningaskunnan kaupunkeja."),
    ],
  },
  {
    id: "j-089",
    aihe: "Suomen paikat",
    otsikko: PAIKAT,
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (kunnat.json), HSL (metroasemat 2026).",
    tehtavat: [
      // Koneellisesti: kunnat.json. Seinäjoki, Kauhava, Lapua ja Kauhajoki ovat Etelä-Pohjanmaata.
      t(["Vaasa", "Pietarsaari", "Närpiö"], ["Mustasaari", "Kristiinankaupunki"], ["Seinäjoki", "Kauhava", "Lapua", "Kauhajoki"],
        "Merenkurkun rannikko.", "Kaikki viisi kuntaa kuuluvat Pohjanmaan maakuntaan."),
      // Koneellisesti: kunnat.json. Raahe, Kalajoki ja Haapajärvi ovat Pohjois-Pohjanmaata, Alajärvi Etelä-Pohjanmaata.
      t(["Kokkola", "Kannus", "Kaustinen"], ["Veteli", "Toholampi"], ["Raahe", "Kalajoki", "Haapajärvi", "Alajärvi"],
        "Kansanmusiikkijuhlien maakunta.", "Kaikki viisi kuntaa kuuluvat Keski-Pohjanmaahan."),
      // Tapiola on Espoossa, mutta metroasema (Länsimetro, ansa). Pasilassa, Tikkurilassa, Leppävaarassa ja Malmilla on
      // vain juna-asema.
      t(["Kamppi", "Sörnäinen", "Itäkeskus"], ["Ruoholahti", "Tapiola"], ["Pasila", "Tikkurila", "Leppävaara", "Malmi"],
        "Oranssi juna maan alla.", "Kaikki viisi ovat pääkaupunkiseudun metroasemia."),
    ],
  },
  {
    id: "j-090",
    aihe: "Suomalainen kulttuuri",
    otsikko: PAIKAT,
    kuva: null,
    lahde: "Sibelius-seura (teosluettelo), Museovirasto (museot), Elonet (Kaurismäen filmografia).",
    tehtavat: [
      // Maamme (Pacius), Porilaisten marssi (kansansävelmä), Kesäpäivä Kangasalla (Linsén), Hoosianna (Vogler).
      t(["Finlandia", "Valse triste", "Karelia-sarja"], ["Tapiola", "Kullervo"], ["Maamme", "Porilaisten marssi", "Kesäpäivä Kangasalla", "Hoosianna"],
        "Ainolan säveltäjä.", "Kaikki viisi ovat Jean Sibeliuksen teoksia."),
      // Serlachius (Mänttä), Sara Hildén (Tampere), EMMA (Espoo), Aboa Vetus (Turku).
      t(["Ateneum", "Kiasma", "Amos Rex"], ["Kansallismuseo", "HAM"], ["Serlachius", "Sara Hildén", "EMMA", "Aboa Vetus"],
        "Pääkaupungin taide ja historia.", "Kaikki viisi ovat Helsingin museoita."),
      // Tuntematon sotilas (Laine, Mollberg, Louhimies), Paha maa (Louhimies), Leijonasydän ja Napapiirin sankarit (Karukoski).
      t(["Kuolleet lehdet", "Le Havre", "Varjoja paratiisissa"], ["Kauas pilvet karkaavat", "Toivon tuolla puolen"], ["Tuntematon sotilas", "Paha maa", "Leijonasydän", "Napapiirin sankarit"],
        "Niukkaa puhetta ja koiria.", "Kaikki viisi ovat Aki Kaurismäen elokuvia."),
    ],
  },
];
