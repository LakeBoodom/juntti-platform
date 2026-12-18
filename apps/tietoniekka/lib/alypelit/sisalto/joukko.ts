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
];
