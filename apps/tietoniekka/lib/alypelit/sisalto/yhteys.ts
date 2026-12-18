// Älypelit 1.0 — Löydä yhteys: toimitetut ruudukot (18.12.2026). Yksi ruudukko päivässä, järjestys on pysyvä
// (päivän valinta lukee indeksin). Uudet ruudukot lisätään loppuun; id:tä ei koskaan uudelleenkäytetä.
// Tarkistin: node scripts/run-ts.cjs scripts/alypelit-yhteys.ts (rakenne, pituudet, toistot, maakunnat ja maanosat
// lib/kuntaliitos/kunnat.json- ja lib/rajanaapurit/maat.json-aineistoista).
//
// Laatuperiaate: jokainen kohde sopii vain yhteen ruudukon kolmesta ryhmästä. Kunkin ruudukon yläpuolella on
// kommentti "Vaihtoehtoiset tulkinnat", jossa on käyty läpi kohteet, jotka voisivat näyttää sopivan toiseenkin ryhmään.
// Musiikissa (laji "musiikki") esittäjä on kappaleen alkuperäinen esittäjä, eikä mikään kappale ole tunnettu toisen
// saman ruudukon yhtyeen coverina. Laji "elaimet" = eläinaiheinen ruudukko (Luonto-kokoelman nosto).
import type { YhteysRuudukko } from "../tyypit";

export const YHTEYDET: YhteysRuudukko[] = [
  // Vaihtoehtoiset tulkinnat: ei tunnettuja ristiincovereita Dingon, Eppujen ja Apulannan välillä. "Sinä ja minä"
  // on yleinen nimi, mutta näistä kolmesta vain Dingolla.
  {
    id: "y-001",
    aihe: "Suomirock",
    kysymys: "Dingo, Eppu Normaali vai Apulanta? Löydätkö jokaisen bändin neljä hittiä?",
    ohje: "Etsi saman yhtyeen neljä kappaletta.",
    ryhmat: [
      { nimi: "Dingo", kohteet: ["Autiotalo", "Levoton tuhkimo", "Sinä ja minä", "Nahkatakkinen tyttö"] },
      { nimi: "Eppu Normaali", kohteet: ["Tahroja paperilla", "Vihreän joen rannalla", "Murheellisten laulujen maa", "Kitara, taivas ja tähdet"] },
      { nimi: "Apulanta", kohteet: ["Armo", "Mato", "Pahempi toistaan", "Valot pimeyksien reunoilla"] },
    ],
    kuva: "rock",
    lahde: "Proto 1.4; fi.wikipedia: Dingo, Eppu Normaali ja Apulanta – diskografiat",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: kaikki kunnat ovat vain yhdessä maakunnassa (kunnat.json). Lohja ja Porvoo ovat
  // Uudellamaalla, vaikka Lohja liitetään joskus Länsi-Uusimaahan ja Porvoo Itä-Uusimaahan (ei omia maakuntia).
  {
    id: "y-002",
    aihe: "Suomen kaupungit",
    kysymys: "Mitkä kaupungit ovat samasta maakunnasta?",
    ohje: "Etsi neljä samaan maakuntaan kuuluvaa kaupunkia.",
    ryhmat: [
      { nimi: "Uusimaa", kohteet: ["Espoo", "Porvoo", "Lohja", "Kerava"] },
      { nimi: "Pirkanmaa", kohteet: ["Tampere", "Nokia", "Virrat", "Orivesi"] },
      { nimi: "Varsinais-Suomi", kohteet: ["Turku", "Salo", "Naantali", "Paimio"] },
    ],
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (lib/kuntaliitos/kunnat.json)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: norppa ja saukko elävät vedessä, mutta ovat nisäkkäitä; kaakkuri, telkkä ja kuovi ovat
  // vesi- tai rantalintuja, eivät kaloja. "Made" on kala (ei sana-arvoitus).
  {
    id: "y-003",
    aihe: "Eläimet",
    kysymys: "Saukko, kuovi ja kuha viihtyvät veden äärellä. Entä ketkä kuuluvat samaan eläinryhmään?",
    ohje: "Ryhmittele eläimet kolmeen eläinryhmään.",
    ryhmat: [
      { nimi: "Nisäkkäät", kohteet: ["Saukko", "Ahma", "Hirvi", "Norppa"] },
      { nimi: "Linnut", kohteet: ["Sääksi", "Kaakkuri", "Telkkä", "Kuovi"] },
      { nimi: "Kalat", kohteet: ["Hauki", "Made", "Lahna", "Kuha"] },
    ],
    kuva: "animal",
    lahde: "Proto 1.4; Suomen lajitietokeskus (laji.fi): luokat nisäkkäät, linnut, luukalat",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: ei mannerten rajalla olevia maita (ei Turkkia, Egyptiä, Venäjää tai Panamaa).
  // Suriname ja Guyana ovat Etelä-Amerikan mantereella, vaikka kuuluvat kulttuurisesti Karibiaan.
  {
    id: "y-004",
    aihe: "Maailma",
    kysymys: "Tunnistatko, mitkä maat jakavat saman maanosan?",
    ohje: "Etsi neljä samalla mantereella sijaitsevaa maata.",
    ryhmat: [
      { nimi: "Aasia", kohteet: ["Nepal", "Laos", "Bhutan", "Vietnam"] },
      { nimi: "Afrikka", kohteet: ["Ghana", "Togo", "Senegal", "Angola"] },
      { nimi: "Etelä-Amerikka", kohteet: ["Chile", "Suriname", "Guyana", "Peru"] },
    ],
    kuva: "world",
    lahde: "Natural Earth (lib/rajanaapurit/maat.json)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: Kimi Räikkönen ajoi myös rallin MM-sarjaa, mutta ruudukossa ei ole rallia; kukaan
  // F1-kuljettajista ei ole mäkihyppääjä tai jääkiekkoilija.
  {
    id: "y-005",
    aihe: "Lajit",
    kysymys: "Kuka hyppäsi mäkeä, kuka kiisi radalla ja kuka luisteli kaukalossa?",
    ohje: "Yhdistä suomalaiset urheilijat lajin mukaan.",
    ryhmat: [
      { nimi: "Jääkiekko", kohteet: ["Mikko Koivu", "Jari Kurri", "Teemu Selänne", "Aleksander Barkov"] },
      { nimi: "Formula 1", kohteet: ["Mika Häkkinen", "Valtteri Bottas", "Kimi Räikkönen", "Keke Rosberg"] },
      { nimi: "Mäkihyppy", kohteet: ["Matti Nykänen", "Janne Ahonen", "Matti Hautamäki", "Toni Nieminen"] },
    ],
    kuva: "urheilu",
    lahde: "Proto 1.4; fi.wikipedia: henkilöartikkelit",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: proton pitkät nimet lyhennetty ruudukkoon ("Everybody (Backstreet’s Back)" ja "Quit
  // Playing Games (With My Heart)" → "Larger than Life" ja "All I Have to Give"; "Don’t Look Back in Anger" →
  // "Supersonic"). "Stop" ja "Wonderwall" ovat alkuperäisesityksiä; tunnetut coverit (Ryan Adams, Mike Flowers Pops)
  // eivät ole ruudukon yhtyeiltä.
  {
    id: "y-006",
    aihe: "90-luvun bändit",
    kysymys: "Oasis, Spice Girls vai Backstreet Boys? Yhdistä ysärin hitit bändeihin.",
    ohje: "Yhdistä neljä kappaletta samaan yhtyeeseen.",
    ryhmat: [
      { nimi: "Spice Girls", kohteet: ["Wannabe", "Spice Up Your Life", "2 Become 1", "Stop"] },
      { nimi: "Oasis", kohteet: ["Wonderwall", "Live Forever", "Supersonic", "Champagne Supernova"] },
      { nimi: "Backstreet Boys", kohteet: ["I Want It That Way", "As Long as You Love Me", "Larger than Life", "All I Have to Give"] },
    ],
    kuva: "cd",
    lahde: "en.wikipedia: Spice Girls, Oasis ja Backstreet Boys discography (singlet)",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: kinkkua syödään joskus pääsiäisenäkin, siksi "Joulukinkku". Munkkeja syödään myös
  // laskiaisena, mutta laskiainen ei ole tässä ruudukossa. Rairuoho ja serpentiini ovat perinteitä, eivät herkkuja,
  // siksi aihe on "Juhlapyhät".
  {
    id: "y-007",
    aihe: "Juhlapyhät",
    kysymys: "Mämmi, sima vai rosolli? Tiedätkö, mihin juhlaan kukin kuuluu?",
    ohje: "Yhdistä herkut ja perinteet oikeaan juhlaan.",
    ryhmat: [
      { nimi: "Joulu", kohteet: ["Joulukinkku", "Rosolli", "Lanttulaatikko", "Joulutorttu"] },
      { nimi: "Pääsiäinen", kohteet: ["Mämmi", "Pasha", "Mignon-muna", "Rairuoho"] },
      { nimi: "Vappu", kohteet: ["Sima", "Tippaleipä", "Munkki", "Serpentiini"] },
    ],
    kuva: "nostalgia",
    lahde: "Toimituksen yleistieto: suomalaiset juhlaperinteet",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: varpuspöllö (pöllö) ja varpushaukka (haukka) ovat tahallinen pari. Pöllöt eivät ole
  // haukkoja eivätkä kotkia, vaikka molemmat ovat petolintuja; siksi ryhmä ei ole "Petolinnut". Palokärki on tikka.
  {
    id: "y-008",
    aihe: "Suomen linnut",
    kysymys: "Varpuspöllö vai varpushaukka? Erotatko pöllöt, haukat ja tikat?",
    ohje: "Etsi neljä saman lintuheimon lajia.",
    ryhmat: [
      { nimi: "Pöllöt", kohteet: ["Huuhkaja", "Lapinpöllö", "Varpuspöllö", "Helmipöllö"] },
      { nimi: "Haukat ja kotkat", kohteet: ["Maakotka", "Merikotka", "Kanahaukka", "Varpushaukka"] },
      { nimi: "Tikat", kohteet: ["Käpytikka", "Palokärki", "Pikkutikka", "Harmaapäätikka"] },
    ],
    kuva: "animal",
    lahde: "BirdLife Suomi: Suomen lintulista (pöllöt Strigidae, haukat ja kotkat Accipitridae, tikat Picidae)",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: kaikki kaupungit tarkistettu kunnat.json-aineistosta. Ylivieska ja Kalajoki ovat
  // Pohjois-Pohjanmaata (ei Keski-Pohjanmaata). Kuusamo jätetty pois, koska sitä luullaan usein Lapiksi.
  {
    id: "y-009",
    aihe: "Kaupungit pohjoisessa ja idässä",
    kysymys: "Oulu, Joensuu vai Jyväskylä? Mitkä kaupungit ovat samaa maakuntaa?",
    ohje: "Etsi neljä samaan maakuntaan kuuluvaa kaupunkia.",
    ryhmat: [
      { nimi: "Pohjois-Pohjanmaa", kohteet: ["Oulu", "Raahe", "Ylivieska", "Kalajoki"] },
      { nimi: "Pohjois-Karjala", kohteet: ["Joensuu", "Lieksa", "Nurmes", "Kitee"] },
      { nimi: "Keski-Suomi", kohteet: ["Jyväskylä", "Jämsä", "Äänekoski", "Keuruu"] },
    ],
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (lib/kuntaliitos/kunnat.json)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: presidenteistä valittu vain sellaisia, jotka eivät ole olleet pääministereitä
  // (Ståhlberg, Halonen, Ahtisaari, Niinistö; ei Kekkosta, Koivistoa tai Stubbia). Pääministereistä kukaan ei ole ollut
  // presidentti (Vanhanen oli ehdokkaana). Kirjailijoista kukaan ei ole ollut presidentti tai pääministeri.
  {
    id: "y-010",
    aihe: "Merkkihenkilöt",
    kysymys: "Presidentti, pääministeri vai kirjailija? Tunnistatko heidän tehtävänsä?",
    ohje: "Yhdistä neljä henkilöä saman tehtävän mukaan.",
    ryhmat: [
      { nimi: "Presidentit", kohteet: ["K. J. Ståhlberg", "Tarja Halonen", "Martti Ahtisaari", "Sauli Niinistö"] },
      { nimi: "Pääministerit", kohteet: ["Paavo Lipponen", "Matti Vanhanen", "Juha Sipilä", "Sanna Marin"] },
      { nimi: "Kirjailijat", kohteet: ["Aleksis Kivi", "Mika Waltari", "Väinö Linna", "Tove Jansson"] },
    ],
    kuva: null,
    lahde: "valtioneuvosto.fi: pääministerit; presidentti.fi: tasavallan presidentit",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: HIMin tunnettu cover "Wicked Game" jätetty pois. Ruudukon kappaleet ovat yhtyeiden omia
  // alkuperäisesityksiä; yksikään ei ole toisen ruudukon yhtyeen cover.
  {
    id: "y-011",
    aihe: "2000-luvun suomirock",
    kysymys: "HIM, The Rasmus vai Nightwish? Kenen maailmanhitti on kyseessä?",
    ohje: "Etsi saman yhtyeen neljä kappaletta.",
    ryhmat: [
      { nimi: "HIM", kohteet: ["Join Me in Death", "Wings of a Butterfly", "The Funeral of Hearts", "Right Here in My Arms"] },
      { nimi: "The Rasmus", kohteet: ["In the Shadows", "Guilty", "First Day of My Life", "No Fear"] },
      { nimi: "Nightwish", kohteet: ["Nemo", "Wish I Had an Angel", "Amaranth", "Sleeping Sun"] },
    ],
    kuva: "stage",
    lahde: "en.wikipedia: HIM, The Rasmus ja Nightwish discography (singlet)",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: suomenkieliset levitysnimet. "Uusi toivo" on Tähtien sodan IV jakso. Bond-elokuvat
  // valittu nimistä, joilla ei ole Potter- tai Tähtien sota -vastinetta.
  {
    id: "y-012",
    aihe: "Elokuvasarjat",
    kysymys: "Bond, Tähtien sota vai Harry Potter? Mihin sarjaan elokuva kuuluu?",
    ohje: "Etsi saman elokuvasarjan neljä osaa.",
    ryhmat: [
      { nimi: "James Bond", kohteet: ["Tohtori No", "Goldfinger", "Casino Royale", "Skyfall"] },
      { nimi: "Tähtien sota", kohteet: ["Uusi toivo", "Imperiumin vastaisku", "Jedin paluu", "Pimeä uhka"] },
      { nimi: "Harry Potter", kohteet: ["Viisasten kivi", "Salaisuuksien kammio", "Liekehtivä pikari", "Kuoleman varjelukset"] },
    ],
    kuva: null,
    lahde: "Elonet ja fi.wikipedia: elokuvien suomenkieliset nimet",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: Korsika (Ranska) ja Malta (oma valtio) jätetty pois. Kanariansaaret ovat Espanjaa,
  // vaikka sijaitsevat Afrikan rannikolla.
  {
    id: "y-013",
    aihe: "Lomasaaret",
    kysymys: "Rodos, Mallorca vai Sisilia? Mihin maahan lomasaari kuuluu?",
    ohje: "Etsi neljä saman maan saarta.",
    ryhmat: [
      { nimi: "Kreikan saaret", kohteet: ["Kreeta", "Rodos", "Korfu", "Kos"] },
      { nimi: "Espanjan saaret", kohteet: ["Mallorca", "Ibiza", "Teneriffa", "Gran Canaria"] },
      { nimi: "Italian saaret", kohteet: ["Sisilia", "Sardinia", "Capri", "Elba"] },
    ],
    kuva: "isles",
    lahde: "Toimituksen yleistieto (valtioiden alueet)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: sisilisko on matelija, vesilisko sammakkoeläin (tahallinen pari). Vaskitsa on jalaton
  // lisko eli matelija, ei käärme, mutta käärmekin olisi matelija. Hämähäkkejä ei ole (eivät ole hyönteisiä).
  {
    id: "y-014",
    aihe: "Pikkueläimet",
    kysymys: "Sisilisko vai vesilisko? Kumpi on matelija ja kumpi sammakkoeläin?",
    ohje: "Ryhmittele pikkueläimet kolmeen eläinryhmään.",
    ryhmat: [
      { nimi: "Hyönteiset", kohteet: ["Mehiläinen", "Sudenkorento", "Leppäkerttu", "Muurahainen"] },
      { nimi: "Matelijat", kohteet: ["Kyy", "Rantakäärme", "Sisilisko", "Vaskitsa"] },
      { nimi: "Sammakkoeläimet", kohteet: ["Rupikonna", "Vesilisko", "Viitasammakko", "Ruskosammakko"] },
    ],
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi): Suomen matelijat ja sammakkoeläimet",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: Kimi Räikkönen ja Kankkunen eivät ole hiihtäjiä; kukaan rallikuskeista ei heittänyt
  // keihästä. Kalle Rovanperä on rallin maailmanmestari, ei F1-kuljettaja.
  {
    id: "y-015",
    aihe: "Suomalaiset urheilijat",
    kysymys: "Ladulla, rallipoluilla vai keihäspaikalla? Kuka kilpaili missäkin?",
    ohje: "Yhdistä neljä urheilijaa saman lajin mukaan.",
    ryhmat: [
      { nimi: "Hiihto", kohteet: ["Iivo Niskanen", "Juha Mieto", "Mika Myllylä", "Krista Pärmäkoski"] },
      { nimi: "Ralli", kohteet: ["Marcus Grönholm", "Tommi Mäkinen", "Juha Kankkunen", "Kalle Rovanperä"] },
      { nimi: "Keihäänheitto", kohteet: ["Tero Pitkämäki", "Tiina Lillak", "Seppo Räty", "Aki Parviainen"] },
    ],
    kuva: "urheilu",
    lahde: "fi.wikipedia: henkilöartikkelit",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: "Dancing Queen" on ABBAn kappale, vaikka nimessä on Queen (tahallinen harhautus).
  // Queenin "Somebody to Love" jätetty pois, koska samanniminen kappale on myös Jefferson Airplanella.
  {
    id: "y-016",
    aihe: "Klassikkobändit",
    kysymys: "ABBA, Queen vai The Beatles? Löydätkö jokaisen yhtyeen neljä hittiä?",
    ohje: "Etsi saman yhtyeen neljä kappaletta.",
    ryhmat: [
      { nimi: "ABBA", kohteet: ["Dancing Queen", "Waterloo", "Mamma Mia", "Fernando"] },
      { nimi: "Queen", kohteet: ["Bohemian Rhapsody", "We Will Rock You", "Radio Ga Ga", "Killer Queen"] },
      { nimi: "The Beatles", kohteet: ["Yesterday", "Hey Jude", "Let It Be", "Help!"] },
    ],
    kuva: "band",
    lahde: "en.wikipedia: ABBA, Queen ja The Beatles discography (singlet)",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: ramen ja tempura ovat alun perin muualta (Kiina, Portugali), mutta tunnetaan
  // japanilaisina ruokina; burrito on meksikolainen (myös tex-mex). Ei kiinalaisia ruokia, ettei ramen sotkeudu.
  {
    id: "y-017",
    aihe: "Ruoat maailmalta",
    kysymys: "Tiramisu, taco vai tempura? Mistä maasta ruoka on kotoisin?",
    ohje: "Etsi saman maan neljä ruokaa.",
    ryhmat: [
      { nimi: "Italialainen keittiö", kohteet: ["Pizza", "Lasagne", "Risotto", "Tiramisu"] },
      { nimi: "Meksikolainen keittiö", kohteet: ["Taco", "Burrito", "Quesadilla", "Guacamole"] },
      { nimi: "Japanilainen keittiö", kohteet: ["Sushi", "Ramen", "Tempura", "Misokeitto"] },
    ],
    kuva: null,
    lahde: "Toimituksen yleistieto",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: Pohjanmaa ja Etelä-Pohjanmaa ovat eri maakuntia (kunnat.json). Uusikaarlepyy ja Närpiö
  // ovat Pohjanmaata, Lapua ja Ähtäri Etelä-Pohjanmaata. Kokkola (Keski-Pohjanmaa) jätetty pois.
  {
    id: "y-018",
    aihe: "Länsirannikon kaupungit",
    kysymys: "Pori, Seinäjoki vai Vaasa? Mitkä kaupungit kuuluvat samaan maakuntaan?",
    ohje: "Etsi neljä samaan maakuntaan kuuluvaa kaupunkia.",
    ryhmat: [
      { nimi: "Satakunta", kohteet: ["Pori", "Rauma", "Huittinen", "Ulvila"] },
      { nimi: "Etelä-Pohjanmaa", kohteet: ["Seinäjoki", "Lapua", "Kauhava", "Ähtäri"] },
      { nimi: "Pohjanmaa", kohteet: ["Vaasa", "Pietarsaari", "Närpiö", "Uusikaarlepyy"] },
    ],
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (lib/kuntaliitos/kunnat.json)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: lakka = hilla (marja). Haapa on puu; haaparousku ei ole mukana. Mänty, kuusi ja koivu
  // eivät ole sieniä (männynherkkutattia ei ole mukana). Kuusi on myös numero, mutta ruudukossa ei ole numeroita.
  {
    id: "y-019",
    aihe: "Suomen metsä",
    kysymys: "Lakka, kantarelli vai haapa? Mitä metsästä löytyy?",
    ohje: "Ryhmittele metsän lajit kolmeen ryhmään.",
    ryhmat: [
      { nimi: "Marjat", kohteet: ["Mustikka", "Puolukka", "Lakka", "Variksenmarja"] },
      { nimi: "Sienet", kohteet: ["Kantarelli", "Herkkutatti", "Suppilovahvero", "Karvarousku"] },
      { nimi: "Puut", kohteet: ["Kuusi", "Mänty", "Koivu", "Haapa"] },
    ],
    kuva: null,
    lahde: "Toimituksen yleistieto; laji.fi",
    laji: "luonto",
  },
  // Vaihtoehtoiset tulkinnat: kaikki ovat yhtyeen tai artistin omia alkuperäisesityksiä. Yön "Vie mut minne vaan"
  // (ei "Vie minut"). "Sankarit" on myös muiden yhtyeiden kappaleen nimi, mutta ei Popedan eikä Yön.
  {
    id: "y-020",
    aihe: "80-luvun suomirock",
    kysymys: "Popeda, Yö vai J. Karjalainen? Kenen hitistä on kyse?",
    ohje: "Etsi saman artistin neljä kappaletta.",
    ryhmat: [
      { nimi: "Popeda", kohteet: ["Mörri-Möykky", "Matkalla Alabamaan", "Kuuma kesä", "Kersantti Karoliina"] },
      { nimi: "Yö", kohteet: ["Joutsenlaulu", "Tia-Maria", "Ihmisen poika", "Vie mut minne vaan"] },
      { nimi: "J. Karjalainen", kohteet: ["Doris", "Telepatiaa", "Sankarit", "Missä se Väinö on?"] },
    ],
    kuva: "rock",
    lahde: "fi.wikipedia: Popeda, Yö (yhtye) ja J. Karjalainen (tarkistettu 18.12.2026)",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: riemukaari (myös Roomassa) ja Pantheon (myös Pariisissa) jätetty pois. Pietarinkirkko
  // jätetty pois, koska se on Vatikaanissa.
  {
    id: "y-021",
    aihe: "Maailman nähtävyydet",
    kysymys: "Pariisi, Lontoo vai Rooma? Missä kaupungissa nähtävyys on?",
    ohje: "Etsi saman kaupungin neljä nähtävyyttä.",
    ryhmat: [
      { nimi: "Pariisi", kohteet: ["Eiffel-torni", "Louvre", "Notre-Dame", "Montmartre"] },
      { nimi: "Lontoo", kohteet: ["Big Ben", "Tower Bridge", "London Eye", "Buckinghamin palatsi"] },
      { nimi: "Rooma", kohteet: ["Colosseum", "Forum Romanum", "Trevin suihkulähde", "Espanjalaiset portaat"] },
    ],
    kuva: "euro",
    lahde: "Toimituksen yleistieto",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: "Vaarallinen juhannus" on Tove Janssonin muumikirja (juhannus ei viittaa muuhun).
  // Oksasen "Baby Jane" on romaani (myös vanha elokuvanimi, mutta ei ruudukon muiden kirjailijoiden).
  {
    id: "y-022",
    aihe: "Kirjat",
    kysymys: "Waltari, Oksanen vai Jansson? Kuka kirjoitti minkäkin kirjan?",
    ohje: "Etsi saman kirjailijan neljä teosta.",
    ryhmat: [
      { nimi: "Mika Waltari", kohteet: ["Sinuhe egyptiläinen", "Mikael Karvajalka", "Turms kuolematon", "Johannes Angelos"] },
      { nimi: "Sofi Oksanen", kohteet: ["Puhdistus", "Stalinin lehmät", "Baby Jane", "Norma"] },
      { nimi: "Tove Jansson", kohteet: ["Taikurin hattu", "Vaarallinen juhannus", "Muumipapan urotyöt", "Kesäkirja"] },
    ],
    kuva: null,
    lahde: "fi.wikipedia: kirjailijoiden bibliografiat",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: leijona (myös Intiassa) ja tapiiri (myös Aasiassa) jätetty pois. Jaguaari ja laiskiainen
  // elävät myös Väli-Amerikassa, mutta eivät Afrikassa tai Australiassa. Laama on kesyeläin (villinä ei elä), siksi
  // kysymys on "kotoisin", ei "elää luonnossa".
  {
    id: "y-023",
    aihe: "Eläimet maailmalla",
    kysymys: "Kenguru, kirahvi vai laama? Mistä maanosasta eläin on kotoisin?",
    ohje: "Etsi neljä samasta maanosasta kotoisin olevaa eläintä.",
    ryhmat: [
      { nimi: "Afrikan eläimet", kohteet: ["Kirahvi", "Seepra", "Virtahepo", "Gnuu"] },
      { nimi: "Australian eläimet", kohteet: ["Kenguru", "Koala", "Vompatti", "Nokkaeläin"] },
      { nimi: "Etelä-Amerikan eläimet", kohteet: ["Laama", "Laiskiainen", "Kapybara", "Jaguaari"] },
    ],
    kuva: "animal",
    lahde: "Toimituksen yleistieto (lajien luontainen levinneisyys)",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: Paavo Nurmi ja Lasse Virén ovat juoksijoita (ei suunnistajia tai hiihtäjiä). Kukaan
  // jalkapalloilijoista ei pelannut koripalloa ammatikseen eikä päinvastoin.
  {
    id: "y-024",
    aihe: "Urheilijat",
    kysymys: "Juoksurata, nurmi vai parketti? Missä he tekivät uransa?",
    ohje: "Yhdistä neljä urheilijaa saman lajin mukaan.",
    ryhmat: [
      { nimi: "Juoksu", kohteet: ["Paavo Nurmi", "Lasse Virén", "Hannes Kolehmainen", "Juha Väätäinen"] },
      { nimi: "Jalkapallo", kohteet: ["Jari Litmanen", "Sami Hyypiä", "Teemu Pukki", "Jussi Jääskeläinen"] },
      { nimi: "Koripallo", kohteet: ["Lauri Markkanen", "Hanno Möttölä", "Sasu Salin", "Petteri Koponen"] },
    ],
    kuva: "urheilu",
    lahde: "fi.wikipedia: henkilöartikkelit",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: kaikki ovat artistien omia singlejä. "Maailman toisella puolen" (Haloo Helsinki!)
  // jätetty pois pituuden vuoksi. Chisu on kirjoittanut omat kappaleensa; PMMP:n "Pikkuveli" (cover) jätetty pois.
  {
    id: "y-025",
    aihe: "Suomipop",
    kysymys: "PMMP, Chisu vai Haloo Helsinki!? Kenen hitti soi?",
    ohje: "Etsi saman artistin neljä kappaletta.",
    ryhmat: [
      { nimi: "PMMP", kohteet: ["Rusketusraidat", "Joku raja", "Matkalaulu", "Pariterapiaa"] },
      { nimi: "Chisu", kohteet: ["Baden-Baden", "Sama nainen", "Kolmas pyörä", "Mun koti ei oo täällä"] },
      { nimi: "Haloo Helsinki!", kohteet: ["Beibi", "Hulluuden Highway", "Vapaus käteen jää", "Kokeile minua"] },
    ],
    kuva: "stage",
    lahde: "fi.wikipedia: PMMP, Chisu ja Haloo Helsinki! (singlet, tarkistettu 18.12.2026)",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: Frankfurt on Saksassa molemmissa merkityksissä (Main ja Oder). Valencia on myös
  // Venezuelassa, mutta ruudukossa ei ole Venezuelaa. Barcelona ja Madrid jätetty pois liian helppoina.
  {
    id: "y-026",
    aihe: "Euroopan kaupungit",
    kysymys: "München, Milano vai Malaga? Missä maassa kaupunki on?",
    ohje: "Etsi saman maan neljä kaupunkia.",
    ryhmat: [
      { nimi: "Saksan kaupungit", kohteet: ["Hampuri", "München", "Köln", "Frankfurt"] },
      { nimi: "Italian kaupungit", kohteet: ["Milano", "Napoli", "Torino", "Firenze"] },
      { nimi: "Espanjan kaupungit", kohteet: ["Sevilla", "Valencia", "Bilbao", "Malaga"] },
    ],
    kuva: "euro",
    lahde: "Toimituksen yleistieto",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: Pohjanmaalla poltetaan kokkoja myös pääsiäisenä, mutta pääsiäinen ei ole tässä
  // ruudukossa. Hernekeittoa syödään torstaisin, mutta ruudukon juhlista se kuuluu laskiaiseen. "Tuntematon sotilas"
  // on itsenäisyyspäivän tv-perinne. "Pitkät pellavat" = laskiaisen mäenlaskutoivotus.
  {
    id: "y-027",
    aihe: "Juhlaperinteet",
    kysymys: "Kokko, Linnan juhlat vai laskiaispulla? Mihin juhlaan perinne kuuluu?",
    ohje: "Yhdistä neljä perinnettä samaan juhlaan.",
    ryhmat: [
      { nimi: "Juhannus", kohteet: ["Kokko", "Juhannussalko", "Seitsemän kukkaa", "Juhannuskoivu"] },
      { nimi: "Itsenäisyyspäivä", kohteet: ["Linnan juhlat", "Tuntematon sotilas", "Kaksi kynttilää", "Soihtukulkue"] },
      { nimi: "Laskiainen", kohteet: ["Laskiaispulla", "Pulkkamäki", "Hernekeitto", "Pitkät pellavat"] },
    ],
    kuva: "nostalgia",
    lahde: "Toimituksen yleistieto: suomalaiset juhlaperinteet",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: labradorinnoutaja (Kanada/Britannia) jätetty pois. Lapinkoira = suomenlapinkoira
  // (FCI: Suomi). Cockerspanieli = englanninspanieli (Britannia), ei amerikancockerspanieli.
  {
    id: "y-028",
    aihe: "Koirarodut",
    kysymys: "Mäyräkoira, beagle vai lapinkoira? Mistä maasta rotu on lähtöisin?",
    ohje: "Etsi saman maan neljä koirarotua.",
    ryhmat: [
      { nimi: "Suomalaiset rodut", kohteet: ["Suomenpystykorva", "Lapinkoira", "Karjalankarhukoira", "Suomenajokoira"] },
      { nimi: "Saksalaiset rodut", kohteet: ["Saksanpaimenkoira", "Dobermanni", "Rottweiler", "Mäyräkoira"] },
      { nimi: "Brittiläiset rodut", kohteet: ["Beagle", "Bordercollie", "Cockerspanieli", "Yorkshirenterrieri"] },
    ],
    kuva: "animal",
    lahde: "Suomen Kennelliitto / FCI: rotujen alkuperämaat",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: merkit ryhmitelty alkuperämaan mukaan, ei nykyisen omistajan (Volkswagen omistaa
  // Porschen, Stellantis Peugeot'n ja Citroënin). Bugatti (Ranska/Italia/Kroatia) jätetty pois.
  {
    id: "y-029",
    aihe: "Automerkit",
    kysymys: "Audi, Mazda vai Peugeot? Mistä maasta automerkki on lähtöisin?",
    ohje: "Etsi saman maan neljä automerkkiä.",
    ryhmat: [
      { nimi: "Saksalaiset merkit", kohteet: ["Volkswagen", "BMW", "Audi", "Porsche"] },
      { nimi: "Japanilaiset merkit", kohteet: ["Toyota", "Honda", "Mazda", "Nissan"] },
      { nimi: "Ranskalaiset merkit", kohteet: ["Peugeot", "Renault", "Citroën", "Simca"] },
    ],
    kuva: "nostalgia",
    lahde: "Toimituksen yleistieto (valmistajien alkuperämaat)",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: Kairo on Afrikassa (Egypti ulottuu Siinailla Aasiaan, mutta Kairo on Afrikan puolella).
  // Ankara ja Moskova jätetty pois, koska Turkki ja Venäjä ulottuvat kahteen maanosaan.
  {
    id: "y-030",
    aihe: "Pääkaupungit",
    kysymys: "Lissabon, Hanoi vai Nairobi? Minkä maanosan pääkaupunki?",
    ohje: "Etsi neljä saman maanosan pääkaupunkia.",
    ryhmat: [
      { nimi: "Euroopan pääkaupungit", kohteet: ["Lissabon", "Dublin", "Wien", "Praha"] },
      { nimi: "Aasian pääkaupungit", kohteet: ["Tokio", "Bangkok", "Hanoi", "Soul"] },
      { nimi: "Afrikan pääkaupungit", kohteet: ["Nairobi", "Kairo", "Dakar", "Addis Abeba"] },
    ],
    kuva: "world",
    lahde: "Toimituksen yleistieto; maanosat lib/rajanaapurit/maat.json",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: Kuhmo on Kainuuta, Kuusamo (ei mukana) Pohjois-Pohjanmaata. Sotkamo ja Suomussalmi
  // ovat kuntia, siksi aihe on "kunnat". Siilinjärvi on Pohjois-Savoa (kunnat.json).
  {
    id: "y-031",
    aihe: "Suomen kunnat",
    kysymys: "Inari, Sotkamo vai Siilinjärvi? Mitkä kunnat ovat samaa maakuntaa?",
    ohje: "Etsi neljä samaan maakuntaan kuuluvaa kuntaa.",
    ryhmat: [
      { nimi: "Lappi", kohteet: ["Rovaniemi", "Inari", "Kittilä", "Sodankylä"] },
      { nimi: "Kainuu", kohteet: ["Kajaani", "Sotkamo", "Kuhmo", "Suomussalmi"] },
      { nimi: "Pohjois-Savo", kohteet: ["Kuopio", "Iisalmi", "Varkaus", "Siilinjärvi"] },
    ],
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (lib/kuntaliitos/kunnat.json)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: mäyrä on näätäeläin (ei koiraeläin, vaikka mäyräkoira). Supikoira ja naali ovat
  // koiraeläimiä. Ilves on Suomen ainoa luonnonvarainen kissaeläin. Ahma ja saukko (myös näätäeläimiä) eivät ole tässä.
  {
    id: "y-032",
    aihe: "Petoeläimet",
    kysymys: "Mäyrä, supikoira vai ilves? Mihin heimoon peto kuuluu?",
    ohje: "Etsi neljä saman eläinheimon petoa.",
    ryhmat: [
      { nimi: "Kissaeläimet", kohteet: ["Ilves", "Leijona", "Tiikeri", "Gepardi"] },
      { nimi: "Koiraeläimet", kohteet: ["Susi", "Kettu", "Naali", "Supikoira"] },
      { nimi: "Näätäeläimet", kohteet: ["Näätä", "Mäyrä", "Kärppä", "Minkki"] },
    ],
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi): heimot kissaeläimet Felidae, koiraeläimet Canidae, näätäeläimet Mustelidae",
    laji: "elaimet",
  },
  // ───────── Lisäys 18.12.2026: y-033–y-090 (90 päivän varanto). Samat laatuperiaatteet kuin yllä. ─────────
  // Vaihtoehtoiset tulkinnat: kunnat kunnat.json-aineistosta; tarkistin varmistaa, ettei mikään kunta kuulu toiseen
  // ruudukon maakuntaan. Hollola ja Orimattila ovat Päijät-Hämettä, Janakkala Kanta-Hämettä, Pyhtää Kymenlaaksoa.
  {
    id: "y-033",
    aihe: "Hämeen ja Kymen kaupungit",
    kysymys: "Forssa, Heinola vai Hamina? Mitkä kunnat ovat samaa maakuntaa?",
    ohje: "Etsi neljä samaan maakuntaan kuuluvaa kuntaa.",
    ryhmat: [
      { nimi: "Kanta-Häme", kohteet: ["Hämeenlinna", "Riihimäki", "Forssa", "Janakkala"] },
      { nimi: "Päijät-Häme", kohteet: ["Lahti", "Heinola", "Orimattila", "Hollola"] },
      { nimi: "Kymenlaakso", kohteet: ["Kotka", "Kouvola", "Hamina", "Pyhtää"] },
    ],
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (lib/kuntaliitos/kunnat.json)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: kaikki kappaleet ovat esittäjänsä alkuperäisiä singlejä. "Kiss" on Princen (Tom Jonesin
  // ja Art of Noisen versio on cover, ei tässä). "Thriller" ja "Bad" ovat myös albumeita; "Bad" ei ole ruudukossa.
  // Madonnan ja Michael Jacksonin välillä ei ole yhteisiä kappaleita.
  {
    id: "y-034",
    aihe: "80-luvun pop",
    kysymys: "Michael Jackson, Madonna vai Prince? Kenen hittejä nämä ovat?",
    ohje: "Yhdistä neljä kappaletta samaan artistiin.",
    ryhmat: [
      { nimi: "Michael Jackson", kohteet: ["Billie Jean", "Beat It", "Thriller", "Smooth Criminal"] },
      { nimi: "Madonna", kohteet: ["Like a Virgin", "Vogue", "Material Girl", "La Isla Bonita"] },
      { nimi: "Prince", kohteet: ["Purple Rain", "When Doves Cry", "Kiss", "1999"] },
    ],
    kuva: "cd",
    lahde: "en.wikipedia: Michael Jackson singles discography, Madonna singles discography, Prince singles discography",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: valashai on hai, ei valas (tahallinen ansa). Miekkavalas on delfiini, mutta delfiinit
  // kuuluvat valaisiin. Hylkeiksi on valittu aidot hylkeet (ei mursua eikä merileijonaa).
  {
    id: "y-035",
    aihe: "Meren eläimet",
    kysymys: "Valashai vai miekkavalas? Erotatko hait, valaat ja hylkeet?",
    ohje: "Etsi neljä saman eläinryhmän lajia.",
    ryhmat: [
      { nimi: "Hait", kohteet: ["Valkohai", "Vasarahai", "Tiikerihai", "Valashai"] },
      { nimi: "Valaat", kohteet: ["Sinivalas", "Kaskelotti", "Ryhävalas", "Miekkavalas"] },
      { nimi: "Hylkeet", kohteet: ["Harmaahylje", "Kirjohylje", "Grönlanninhylje", "Leopardihylje"] },
    ],
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi) ja Wikipedia: hait (Selachimorpha), valaat (Cetacea), aidot hylkeet (Phocidae)",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: Alvar Aalto suunnitteli myös huonekaluja, Sibelius ei ohjannut, eikä kukaan ohjaajista
  // ole arkkitehti tai säveltäjä. Eliel Saarinen (Helsingin rautatieasema), Viljo Revell (Toronton kaupungintalo),
  // Juha Leiviskä (Myyrmäen kirkko). Pacius sävelsi Maamme-laulun.
  {
    id: "y-036",
    aihe: "Suomalaiset tekijät",
    kysymys: "Kaurismäki, Aalto vai Saariaho? Mikä on kunkin taiteenala?",
    ohje: "Yhdistä neljä suomalaista saman alan tekijää.",
    ryhmat: [
      { nimi: "Elokuvaohjaajat", kohteet: ["Aki Kaurismäki", "Renny Harlin", "Klaus Härö", "Aku Louhimies"] },
      { nimi: "Arkkitehdit", kohteet: ["Alvar Aalto", "Eliel Saarinen", "Juha Leiviskä", "Viljo Revell"] },
      { nimi: "Säveltäjät", kohteet: ["Jean Sibelius", "Kaija Saariaho", "Einojuhani Rautavaara", "Fredrik Pacius"] },
    ],
    kuva: null,
    lahde: "fi.wikipedia: henkilöartikkelit; Kansallisbiografia",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: kevätkääryleitä syödään myös Vietnamissa, mutta Vietnam ei ole ruudukossa. Musakaa
  // tehdään Balkanilla, gyros on kreikkalainen. Tikka masala on brittiläis-intialainen; ruudukossa ei ole Britanniaa.
  {
    id: "y-037",
    aihe: "Ruoat maailmalta 2",
    kysymys: "Naan, wonton vai souvlaki? Mistä keittiöstä ruoka on?",
    ohje: "Yhdistä neljä ruokaa samaan keittiöön.",
    ryhmat: [
      { nimi: "Intialainen keittiö", kohteet: ["Tikka masala", "Naan", "Samosa", "Dal"] },
      { nimi: "Kiinalainen keittiö", kohteet: ["Kevätkääryle", "Pekingin ankka", "Wonton", "Dim sum"] },
      { nimi: "Kreikkalainen keittiö", kohteet: ["Tzatziki", "Musaka", "Souvlaki", "Gyros"] },
    ],
    kuva: null,
    lahde: "Toimituksen yleistieto; Wikipedia: ruokien artikkelit (alkuperämaa)",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: ei rajakaupunkeja. Göteborg, Malmö, Uppsala, Luulaja = Ruotsi; Bergen, Trondheim,
  // Stavanger, Tromssa = Norja; Aarhus, Odense, Aalborg, Esbjerg = Tanska.
  {
    id: "y-038",
    aihe: "Pohjoismaiden kaupungit",
    kysymys: "Luulaja, Tromssa vai Aalborg? Mihin maahan kaupunki kuuluu?",
    ohje: "Etsi neljä saman maan kaupunkia.",
    ryhmat: [
      { nimi: "Ruotsin kaupungit", kohteet: ["Göteborg", "Malmö", "Uppsala", "Luulaja"] },
      { nimi: "Norjan kaupungit", kohteet: ["Bergen", "Trondheim", "Stavanger", "Tromssa"] },
      { nimi: "Tanskan kaupungit", kohteet: ["Aarhus", "Odense", "Aalborg", "Esbjerg"] },
    ],
    kuva: "kaupunki",
    lahde: "Wikipedia: Ruotsin, Norjan ja Tanskan kaupungit",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: "Pata" on myös keittoastia ja "Torni" rakennus, mutta ruudukon muista ryhmistä vain
  // shakki ja kortit tulevat kyseeseen. "Rapu" ja "Oinas" ovat myös eläimiä, mutta eläinryhmää ei ole. Kuningas,
  // kuningatar ja ässä jätetty pois (sopisivat sekä shakkiin että kortteihin).
  {
    id: "y-039",
    aihe: "Pelit ja merkit",
    kysymys: "Torni, risti vai rapu? Löydätkö shakin, korttipakan ja horoskoopit?",
    ohje: "Etsi neljä samaan järjestelmään kuuluvaa nimeä.",
    ryhmat: [
      { nimi: "Shakkinappulat", kohteet: ["Torni", "Lähetti", "Ratsu", "Sotilas"] },
      { nimi: "Korttimaat", kohteet: ["Pata", "Hertta", "Risti", "Ruutu"] },
      { nimi: "Horoskooppimerkit", kohteet: ["Oinas", "Härkä", "Kaksoset", "Rapu"] },
    ],
    kuva: null,
    lahde: "Toimituksen yleistieto: shakin säännöt (FIDE), ranskalainen korttipakka, länsimaiset eläinradan merkit",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: kaikki kappaleet ovat alkuperäisesityksiä ja singlejä. "The Living Daylights" on a-han
  // Bond-tunnari (1987). "Crying in the Rain" jätetty pois (a-han versio on cover).
  {
    id: "y-040",
    aihe: "Pohjoismainen 80-luku",
    kysymys: "Roxette, a-ha vai Europe? Yhdistä pohjoismaiset hitit bändeihin.",
    ohje: "Yhdistä neljä kappaletta samaan yhtyeeseen.",
    ryhmat: [
      { nimi: "Roxette", kohteet: ["The Look", "Joyride", "It Must Have Been Love", "Listen to Your Heart"] },
      { nimi: "a-ha", kohteet: ["Take On Me", "Hunting High and Low", "Stay on These Roads", "The Living Daylights"] },
      { nimi: "Europe", kohteet: ["The Final Countdown", "Carrie", "Rock the Night", "Superstitious"] },
    ],
    kuva: "band",
    lahde: "en.wikipedia: Roxette discography, a-ha discography, Europe discography (singlet)",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: arabialainen on hevosrotu ja persialainen kissarotu (tahallinen pari). Ylämaankarja on
  // skotlantilainen nautarotu, itäsuomenkarja suomalainen alkuperäisrotu.
  {
    id: "y-041",
    aihe: "Kotieläinten rodut",
    kysymys: "Arabialainen vai persialainen? Mikä rotu on hevonen, kissa tai lehmä?",
    ohje: "Etsi saman eläinlajin neljä rotua.",
    ryhmat: [
      { nimi: "Hevosrodut", kohteet: ["Suomenhevonen", "Arabialainen", "Shetlanninponi", "Islanninhevonen"] },
      { nimi: "Kissarodut", kohteet: ["Persialainen", "Siamilainen", "Maine coon", "Ragdoll"] },
      { nimi: "Nautarodut", kohteet: ["Ayrshire", "Holstein", "Itäsuomenkarja", "Ylämaankarja"] },
    ],
    kuva: "animal",
    lahde: "Hippos (hevosrodut), Suomen Kissaliitto (rodut), ProAgria/Luke (nautarodut)",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: Van Gogh työskenteli Ranskassa ja Picasso Ranskassa, mutta Ranskaa ei ole ruudukossa.
  // Kaikki ovat syntyperältään ryhmänsä maasta.
  {
    id: "y-042",
    aihe: "Maalaustaiteen mestarit",
    kysymys: "Vermeer, Goya vai Caravaggio? Mistä maasta taiteilija on?",
    ohje: "Yhdistä neljä saman maan taiteilijaa.",
    ryhmat: [
      { nimi: "Alankomaalaiset", kohteet: ["Rembrandt", "Vermeer", "Van Gogh", "Mondrian"] },
      { nimi: "Espanjalaiset", kohteet: ["Picasso", "Dalí", "Goya", "Velázquez"] },
      { nimi: "Italialaiset", kohteet: ["Leonardo da Vinci", "Michelangelo", "Rafael", "Caravaggio"] },
    ],
    kuva: null,
    lahde: "Wikipedia: taiteilijoiden henkilöartikkelit (syntymämaa)",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: Budapest, Bratislava, Belgrad ja Ulm ovat Tonavan, Basel, Bonn, Düsseldorf ja Strasbourg
  // Reinin, Dresden, Magdeburg, Wittenberg ja Hampuri Elben varrella. Mikään kaupunki ei ole kahden ryhmän joen
  // varrella (Praha jätetty pois: se on Vltavan varrella).
  {
    id: "y-043",
    aihe: "Euroopan joet",
    kysymys: "Ulm, Bonn vai Dresden? Minkä joen varrella kaupunki on?",
    ohje: "Etsi neljä saman joen varrella olevaa kaupunkia.",
    ryhmat: [
      { nimi: "Tonava", kohteet: ["Budapest", "Bratislava", "Belgrad", "Ulm"] },
      { nimi: "Rein", kohteet: ["Basel", "Bonn", "Düsseldorf", "Strasbourg"] },
      { nimi: "Elbe", kohteet: ["Dresden", "Magdeburg", "Wittenberg", "Hampuri"] },
    ],
    kuva: "world",
    lahde: "Wikipedia: Tonava, Rein ja Elbe (kaupungit joen varrella)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: kaikki elokuvat ovat ohjaajan omia ohjauksia. Spielberg tuotti muitakin elokuvia,
  // mutta ei Hitchcockin tai Nolanin listan elokuvia. Vertigo julkaistiin Suomessa nimellä "Vertigo – Punainen kyynel".
  {
    id: "y-044",
    aihe: "Elokuvaohjaajat",
    kysymys: "Tappajahai, Psyko vai Memento? Kuka ohjasi minkäkin?",
    ohje: "Yhdistä neljä elokuvaa samaan ohjaajaan.",
    ryhmat: [
      { nimi: "Steven Spielberg", kohteet: ["Tappajahai", "E.T.", "Jurassic Park", "Schindlerin lista"] },
      { nimi: "Alfred Hitchcock", kohteet: ["Psyko", "Linnut", "Takaikkuna", "Vertigo"] },
      { nimi: "Christopher Nolan", kohteet: ["Inception", "Interstellar", "Oppenheimer", "Memento"] },
    ],
    kuva: null,
    lahde: "fi.wikipedia ja en.wikipedia: ohjaajien filmografiat; suomenkieliset nimet Elonet",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: tuomiokirkot jätetty pois (sekä Helsingissä, Turussa että Tampereella). Ruissalo on
  // Turun saari, Pyynikki Tampereen harju, Linnanmäki Helsingin huvipuisto.
  {
    id: "y-045",
    aihe: "Suomen nähtävyydet",
    kysymys: "Ruissalo, Pyynikki vai Linnanmäki? Missä kaupungissa nähtävyys on?",
    ohje: "Etsi saman kaupungin neljä nähtävyyttä.",
    ryhmat: [
      { nimi: "Helsinki", kohteet: ["Suomenlinna", "Linnanmäki", "Ateneum", "Temppeliaukion kirkko"] },
      { nimi: "Turku", kohteet: ["Turun linna", "Aurajoki", "Forum Marinum", "Ruissalo"] },
      { nimi: "Tampere", kohteet: ["Särkänniemi", "Näsinneula", "Pyynikki", "Tammerkoski"] },
    ],
    kuva: "kaupunki",
    lahde: "MyHelsinki, Visit Turku, Visit Tampere; fi.wikipedia",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: kaikki kappaleet ovat yhtyeen omia alkuperäiskappaleita (ei covereita). "Money" on
  // Pink Floydin (ei Beatlesin "Money (That's What I Want)", joka ei ole ruudukossa).
  {
    id: "y-046",
    aihe: "Rocklegendat",
    kysymys: "Rolling Stones, Led Zeppelin vai Pink Floyd? Kenen klassikko?",
    ohje: "Yhdistä neljä kappaletta samaan yhtyeeseen.",
    ryhmat: [
      { nimi: "The Rolling Stones", kohteet: ["Paint It Black", "Angie", "Start Me Up", "Brown Sugar"] },
      { nimi: "Led Zeppelin", kohteet: ["Stairway to Heaven", "Kashmir", "Whole Lotta Love", "Black Dog"] },
      { nimi: "Pink Floyd", kohteet: ["Money", "Wish You Were Here", "Comfortably Numb", "Echoes"] },
    ],
    kuva: "rock",
    lahde: "en.wikipedia: The Rolling Stones discography, Led Zeppelin discography, Pink Floyd discography",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: kaikki ovat Suomessa pesiviä lajeja. Lehtokurppa ja taivaanvuohi ovat kurppia eli
  // kahlaajia. Telkkä (sorsalintu) ja kuovi (kahlaaja) ovat ruudukossa y-003, eivät tässä.
  {
    id: "y-047",
    aihe: "Suomen linnut 2",
    kysymys: "Taivaanvuohi, tavi vai närhi? Mihin linturyhmään laji kuuluu?",
    ohje: "Etsi neljä saman linturyhmän lajia.",
    ryhmat: [
      { nimi: "Sorsat", kohteet: ["Sinisorsa", "Haapana", "Tavi", "Jouhisorsa"] },
      { nimi: "Kahlaajat", kohteet: ["Taivaanvuohi", "Töyhtöhyyppä", "Lehtokurppa", "Punajalkaviklo"] },
      { nimi: "Varislinnut", kohteet: ["Varis", "Harakka", "Naakka", "Närhi"] },
    ],
    kuva: "animal",
    lahde: "BirdLife Suomi; Suomen lajitietokeskus (laji.fi): sorsat (Anatidae), kahlaajat (Charadriiformes), varikset (Corvidae)",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: kaikki hahmot ovat vain yhden tarinan henkilöitä. Karhukopla on Ankkalinnan rosvojoukko.
  {
    id: "y-048",
    aihe: "Tarinoiden hahmot",
    kysymys: "Haisuli, Karhukopla vai Rokka? Mistä tarinasta hahmo on?",
    ohje: "Yhdistä neljä hahmoa samaan tarinaan.",
    ryhmat: [
      { nimi: "Muumit", kohteet: ["Niiskuneiti", "Pikku Myy", "Nuuskamuikkunen", "Haisuli"] },
      { nimi: "Ankkalinna", kohteet: ["Roope Ankka", "Iines Ankka", "Pelle Peloton", "Karhukopla"] },
      { nimi: "Tuntematon sotilas", kohteet: ["Rokka", "Hietanen", "Koskela", "Lahtinen"] },
    ],
    kuva: "nostalgia",
    lahde: "fi.wikipedia: Muumien hahmot, Ankkalinnan hahmot, Tuntemattoman sotilaan henkilöt",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: Kroatia otti euron käyttöön 2023 (tarkistettu). Tanska ja Tšekki käyttävät kruunua
  // (EU-jäseninä ilman euroa). Islannin ja Uuden-Seelannin kaltaiset kaksoistulkinnat vältetty.
  {
    id: "y-049",
    aihe: "Valuutat",
    kysymys: "Tšekki, Kroatia vai Singapore? Mikä valuutta maassa on?",
    ohje: "Etsi neljä maata, joilla on saman niminen valuutta.",
    ryhmat: [
      { nimi: "Kruunu", kohteet: ["Ruotsi", "Norja", "Tanska", "Tšekki"] },
      { nimi: "Euro", kohteet: ["Viro", "Kroatia", "Irlanti", "Latvia"] },
      { nimi: "Dollari", kohteet: ["Kanada", "Australia", "Singapore", "Uusi-Seelanti"] },
    ],
    kuva: "world",
    lahde: "Euroopan keskuspankki (euroalue 2026), maiden keskuspankit",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: kukaan ei ole tunnettu kahdesta lajista. Ikola ja Suutarinen ampumahiihdon
  // maailmanmestareita 1970-luvulla, Mäkäräinen maailmancupin kokonaisvoittaja, Seppälä MM-mitalisti.
  {
    id: "y-050",
    aihe: "Suomalaiset urheilijat 2",
    kysymys: "Heliövaara, Helenius vai Ikola? Mikä on kunkin laji?",
    ohje: "Yhdistä suomalaiset urheilijat lajin mukaan.",
    ryhmat: [
      { nimi: "Tennis", kohteet: ["Jarkko Nieminen", "Henri Kontinen", "Emil Ruusuvuori", "Harri Heliövaara"] },
      { nimi: "Nyrkkeily", kohteet: ["Robert Helenius", "Eva Wahlström", "Amin Asikainen", "Edis Tatli"] },
      { nimi: "Ampumahiihto", kohteet: ["Kaisa Mäkäräinen", "Heikki Ikola", "Juhani Suutarinen", "Tero Seppälä"] },
    ],
    kuva: "urheilu",
    lahde: "fi.wikipedia: henkilöartikkelit; Suomen Ampumahiihtoliitto, Suomen Nyrkkeilyliitto",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: "One" on myös Metallican kappale, mutta Metallica ei ole ruudukossa; tässä U2:n "Pride"
  // ja muut. "Personal Jesus" on Depeche Moden alkuperäinen (Johnny Cashin versio on cover).
  {
    id: "y-051",
    aihe: "Stadionbändit",
    kysymys: "U2, Coldplay vai Depeche Mode? Kenen hitti tämä on?",
    ohje: "Yhdistä neljä kappaletta samaan yhtyeeseen.",
    ryhmat: [
      { nimi: "U2", kohteet: ["With or Without You", "Beautiful Day", "Sunday Bloody Sunday", "Pride"] },
      { nimi: "Coldplay", kohteet: ["Yellow", "Clocks", "Viva la Vida", "Fix You"] },
      { nimi: "Depeche Mode", kohteet: ["Enjoy the Silence", "Personal Jesus", "Just Can't Get Enough", "Policy of Truth"] },
    ],
    kuva: "stage",
    lahde: "en.wikipedia: U2 discography, Coldplay discography, Depeche Mode discography (singlet)",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: made on turskakala (Lotidae, turskakalojen lahko). Siika ja harjus ovat lohikaloja.
  // Ahven, kuha ja kiiski (ahvenkalat) jätetty pois.
  {
    id: "y-052",
    aihe: "Kalaheimot",
    kysymys: "Siika, säyne vai made? Mihin kalaryhmään laji kuuluu?",
    ohje: "Etsi neljä saman kalaryhmän lajia.",
    ryhmat: [
      { nimi: "Lohikalat", kohteet: ["Lohi", "Taimen", "Siika", "Harjus"] },
      { nimi: "Särkikalat", kohteet: ["Särki", "Säyne", "Sorva", "Salakka"] },
      { nimi: "Turskakalat", kohteet: ["Turska", "Kolja", "Seiti", "Made"] },
    ],
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi): lohikalat (Salmonidae), särkikalat (Cyprinidae/Leuciscidae), turskakalat (Gadiformes)",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: kaikki ovat vain yhden mytologian hahmoja. Joukahainen on Kalevalan henkilö, Freija
  // pohjoismainen jumalatar.
  {
    id: "y-053",
    aihe: "Mytologiat",
    kysymys: "Joukahainen, Apollon vai Loki? Mistä taruista hahmo on?",
    ohje: "Yhdistä neljä hahmoa samaan mytologiaan.",
    ryhmat: [
      { nimi: "Kalevala", kohteet: ["Väinämöinen", "Ilmarinen", "Lemminkäinen", "Joukahainen"] },
      { nimi: "Kreikan jumalat", kohteet: ["Zeus", "Athene", "Poseidon", "Apollon"] },
      { nimi: "Pohjoismaiset jumalat", kohteet: ["Odin", "Thor", "Loki", "Freija"] },
    ],
    kuva: null,
    lahde: "Kalevala (SKS); fi.wikipedia: kreikkalainen mytologia, muinaisskandinaavinen mytologia",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: kunnat kunnat.json-aineistosta. Parikkala ja Ruokolahti ovat Etelä-Karjalaa, Juva
  // Etelä-Savoa, Kaustinen ja Veteli Keski-Pohjanmaata.
  {
    id: "y-054",
    aihe: "Idän ja lännen kunnat",
    kysymys: "Juva, Veteli vai Imatra? Mitkä kunnat ovat samaa maakuntaa?",
    ohje: "Etsi neljä samaan maakuntaan kuuluvaa kuntaa.",
    ryhmat: [
      { nimi: "Etelä-Karjala", kohteet: ["Lappeenranta", "Imatra", "Parikkala", "Ruokolahti"] },
      { nimi: "Etelä-Savo", kohteet: ["Mikkeli", "Savonlinna", "Pieksämäki", "Juva"] },
      { nimi: "Keski-Pohjanmaa", kohteet: ["Kokkola", "Kannus", "Kaustinen", "Veteli"] },
    ],
    kuva: "kaupunki",
    lahde: "Tilastokeskus kunta1000k_2026 (lib/kuntaliitos/kunnat.json)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: Orwell syntyi Intiassa brittiläisenä ja oli englantilainen kirjailija. Zola ja Hugo
  // olivat ranskalaisia, Puškin ja Tšehov venäläisiä.
  {
    id: "y-055",
    aihe: "Maailman kirjailijat",
    kysymys: "Tšehov, Dickens vai Zola? Minkä maan kirjailija?",
    ohje: "Yhdistä neljä saman maan kirjailijaa.",
    ryhmat: [
      { nimi: "Venäläiset kirjailijat", kohteet: ["Tolstoi", "Dostojevski", "Tšehov", "Puškin"] },
      { nimi: "Englantilaiset kirjailijat", kohteet: ["Shakespeare", "Dickens", "Jane Austen", "George Orwell"] },
      { nimi: "Ranskalaiset kirjailijat", kohteet: ["Victor Hugo", "Molière", "Balzac", "Émile Zola"] },
    ],
    kuva: null,
    lahde: "Wikipedia: kirjailijoiden henkilöartikkelit",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: Gruyère on sveitsiläinen (ranskalainen gruyère jätetty huomiotta; Comté on tässä
  // ranskalaisena). Raclette jätetty pois, koska sitä tehdään sekä Sveitsissä että Ranskassa.
  {
    id: "y-056",
    aihe: "Juustot",
    kysymys: "Comté, pecorino vai gruyère? Mistä maasta juusto on?",
    ohje: "Etsi neljä saman maan juustoa.",
    ryhmat: [
      { nimi: "Ranskalaiset juustot", kohteet: ["Brie", "Camembert", "Roquefort", "Comté"] },
      { nimi: "Italialaiset juustot", kohteet: ["Parmesan", "Mozzarella", "Gorgonzola", "Pecorino"] },
      { nimi: "Sveitsiläiset juustot", kohteet: ["Emmental", "Gruyère", "Appenzeller", "Tête de Moine"] },
    ],
    kuva: null,
    lahde: "EU:n suojatut nimitykset (eAmbrosia), Sveitsin AOP-rekisteri",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: kaikki ovat esittäjänsä alkuperäisiä singlejä. "Hello" on myös Lionel Richien, "Perfect"
  // myös Simple Planin kappale, mutta kumpikaan ei ole ruudukossa.
  {
    id: "y-057",
    aihe: "2010-luvun pop",
    kysymys: "Adele, Ed Sheeran vai Taylor Swift? Kenen hitti?",
    ohje: "Yhdistä neljä kappaletta samaan artistiin.",
    ryhmat: [
      { nimi: "Adele", kohteet: ["Hello", "Rolling in the Deep", "Someone Like You", "Set Fire to the Rain"] },
      { nimi: "Ed Sheeran", kohteet: ["Shape of You", "Perfect", "Thinking Out Loud", "Photograph"] },
      { nimi: "Taylor Swift", kohteet: ["Shake It Off", "Blank Space", "Love Story", "Anti-Hero"] },
    ],
    kuva: "cd",
    lahde: "en.wikipedia: Adele discography, Ed Sheeran discography, Taylor Swift singles discography",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: hämähäkkieläimet eivät ole hyönteisiä, siksi aihe on "Ötökät". Lukki ja puutiainen ovat
  // hämähäkkieläimiä, eivät hämähäkkejä; ryhmän nimi kattaa ne. Kultakuoriainen on kovakuoriainen.
  {
    id: "y-058",
    aihe: "Ötökät",
    kysymys: "Amiraali, turilas vai lukki? Mihin ötökkäryhmään laji kuuluu?",
    ohje: "Etsi neljä saman ryhmän ötökkää.",
    ryhmat: [
      { nimi: "Perhoset", kohteet: ["Sitruunaperhonen", "Nokkosperhonen", "Amiraali", "Neitoperhonen"] },
      { nimi: "Kovakuoriaiset", kohteet: ["Turilas", "Sontiainen", "Kirjanpainaja", "Kultakuoriainen"] },
      { nimi: "Hämähäkkieläimet", kohteet: ["Ristihämähäkki", "Puutiainen", "Skorpioni", "Lukki"] },
    ],
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi): perhoset (Lepidoptera), kovakuoriaiset (Coleoptera), hämähäkkieläimet (Arachnida)",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: Vancouver jätetty pois (myös Washingtonin osavaltiossa). Canberra on Australian
  // pääkaupunki, Ottawa Kanadan; Yhdysvaltojen ryhmässä ei ole pääkaupunkia, mutta ryhmä on maa, ei asema.
  {
    id: "y-059",
    aihe: "Kaupungit maailmalla",
    kysymys: "Denver, Calgary vai Hobart? Missä maassa kaupunki on?",
    ohje: "Etsi neljä saman maan kaupunkia.",
    ryhmat: [
      { nimi: "Yhdysvaltain kaupungit", kohteet: ["Chicago", "Boston", "Seattle", "Denver"] },
      { nimi: "Kanadan kaupungit", kohteet: ["Toronto", "Montreal", "Ottawa", "Calgary"] },
      { nimi: "Australian kaupungit", kohteet: ["Adelaide", "Darwin", "Hobart", "Canberra"] },
    ],
    kuva: "world",
    lahde: "Wikipedia: Yhdysvaltain, Kanadan ja Australian kaupungit",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: jaksollisen järjestelmän ryhmät 18 (jalokaasut), 17 (halogeenit) ja 1 (alkalimetallit,
  // ilman vetyä). Mikään alkuaine ei kuulu kahteen ryhmään.
  {
    id: "y-060",
    aihe: "Alkuaineet",
    kysymys: "Neon, jodi vai kalium? Mihin alkuaineryhmään se kuuluu?",
    ohje: "Etsi neljä saman ryhmän alkuainetta.",
    ryhmat: [
      { nimi: "Jalokaasut", kohteet: ["Helium", "Neon", "Argon", "Radon"] },
      { nimi: "Halogeenit", kohteet: ["Fluori", "Kloori", "Bromi", "Jodi"] },
      { nimi: "Alkalimetallit", kohteet: ["Litium", "Natrium", "Kalium", "Cesium"] },
    ],
    kuva: null,
    lahde: "IUPAC: jaksollinen järjestelmä (ryhmät 1, 17 ja 18)",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: Silvia on Ruotsin ja Sonja Norjan kuningatar; Camilla Britannian kuningatar. Ruudukossa
  // ei ole Tanskaa eikä Alankomaita. Nimet suomalaisessa käytössä olevassa muodossa.
  {
    id: "y-061",
    aihe: "Kuninkaalliset",
    kysymys: "Silvia, Camilla vai Sonja? Mihin kuningashuoneeseen hän kuuluu?",
    ohje: "Etsi neljä saman kuningashuoneen jäsentä.",
    ryhmat: [
      { nimi: "Ruotsin kuningashuone", kohteet: ["Kaarle XVI Kustaa", "Silvia", "Victoria", "Carl Philip"] },
      { nimi: "Britannian kuningashuone", kohteet: ["William", "Harry", "Anne", "Camilla"] },
      { nimi: "Norjan kuningashuone", kohteet: ["Harald V", "Sonja", "Haakon", "Mette-Marit"] },
    ],
    kuva: null,
    lahde: "kungahuset.se, royal.uk, kongehuset.no",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: Haag on hallituksen kotipaikka, ei pääkaupunki, mutta ryhmät ovat maita. Glasgow on
  // Skotlannissa eli Isossa-Britanniassa.
  {
    id: "y-062",
    aihe: "Euroopan kaupungit 2",
    kysymys: "Nizza, Leeds vai Utrecht? Mihin maahan kaupunki kuuluu?",
    ohje: "Etsi neljä saman maan kaupunkia.",
    ryhmat: [
      { nimi: "Ranskan kaupungit", kohteet: ["Lyon", "Marseille", "Bordeaux", "Nizza"] },
      { nimi: "Britannian kaupungit", kohteet: ["Manchester", "Liverpool", "Leeds", "Glasgow"] },
      { nimi: "Alankomaiden kaupungit", kohteet: ["Rotterdam", "Utrecht", "Eindhoven", "Haag"] },
    ],
    kuva: "world",
    lahde: "Wikipedia: Ranskan, Ison-Britannian ja Alankomaiden kaupungit",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: suomenkieliset nimet tarkistettu (Kekseliäs kettu = Fantastic Mr Fox, WSOY 1978;
  // Sormuksen ritarit ja Kuninkaan paluu = Taru sormusten herrasta -osat).
  {
    id: "y-063",
    aihe: "Lastenkirjojen klassikot",
    kysymys: "Matilda, Hobitti vai Ronja Ryövärintytär? Kuka kirjoitti?",
    ohje: "Yhdistä neljä kirjaa samaan kirjailijaan.",
    ryhmat: [
      { nimi: "Astrid Lindgren", kohteet: ["Peppi Pitkätossu", "Ronja Ryövärintytär", "Vaahteramäen Eemeli", "Melukylän lapset"] },
      { nimi: "Roald Dahl", kohteet: ["Jali ja suklaatehdas", "Matilda", "Iso kiltti jätti", "Kekseliäs kettu"] },
      { nimi: "J. R. R. Tolkien", kohteet: ["Hobitti", "Silmarillion", "Sormuksen ritarit", "Kuninkaan paluu"] },
    ],
    kuva: null,
    lahde: "fi.wikipedia: Astrid Lindgren, Roald Dahl ja J. R. R. Tolkien (suomennokset)",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: kaikki ovat yhtyeen omia alkuperäisiä singlejä (tarkistettu 18.12.2026). Lordin
  // "Hard Rock Hallelujah" voitti Euroviisut 2006.
  {
    id: "y-064",
    aihe: "Suomirock englanniksi",
    kysymys: "Sunrise Avenue, Poets of the Fall vai Lordi? Kenen kappale?",
    ohje: "Yhdistä neljä kappaletta samaan yhtyeeseen.",
    ryhmat: [
      { nimi: "Sunrise Avenue", kohteet: ["Fairytale Gone Bad", "Hollywood Hills", "Forever Yours", "Choose to Be Me"] },
      { nimi: "Poets of the Fall", kohteet: ["Late Goodbye", "Carnival of Rust", "Lift", "Locking Up the Sun"] },
      { nimi: "Lordi", kohteet: ["Hard Rock Hallelujah", "Devil Is a Loser", "Blood Red Sandman", "Who's Your Daddy?"] },
    ],
    kuva: "rock",
    lahde: "en.wikipedia: Poets of the Fall discography, Sunrise Avenue discography, Lordi discography",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: Io, Europa ja Ganymedes ovat Jupiterin kuita, Titan Saturnuksen. Planeettaryhmässä on
  // Jupiter, mutta kuut eivät ole planeettoja. Joutsen on tähtikuvio (Cygnus).
  {
    id: "y-065",
    aihe: "Avaruus",
    kysymys: "Titan, Venus vai Kassiopeia? Mikä on planeetta, kuu tai tähtikuvio?",
    ohje: "Etsi neljä samanlaista taivaankappaletta.",
    ryhmat: [
      { nimi: "Planeetat", kohteet: ["Merkurius", "Venus", "Mars", "Jupiter"] },
      { nimi: "Kuut", kohteet: ["Titan", "Europa", "Ganymedes", "Io"] },
      { nimi: "Tähtikuviot", kohteet: ["Orion", "Kassiopeia", "Pegasos", "Joutsen"] },
    ],
    kuva: null,
    lahde: "IAU: planeetat ja 88 tähtikuviota; NASA: Jupiterin ja Saturnuksen kuut",
    laji: "luonto",
  },
  // Vaihtoehtoiset tulkinnat: liito-orava on jyrsijä. Kaikki lepakot ovat Suomessa eläviä lajeja. Valkohäntäpeura ja
  // metsäkauris ovat hirvieläimiä, villisika sorkkaeläin; kaikki neljä ovat sorkkaeläimiä.
  {
    id: "y-066",
    aihe: "Suomen nisäkkäät",
    kysymys: "Liito-orava, siippa vai metsäkauris? Mihin ryhmään nisäkäs kuuluu?",
    ohje: "Etsi neljä saman nisäkäsryhmän lajia.",
    ryhmat: [
      { nimi: "Jyrsijät", kohteet: ["Orava", "Majava", "Sopuli", "Liito-orava"] },
      { nimi: "Lepakot", kohteet: ["Pohjanlepakko", "Viiksisiippa", "Korvayökkö", "Vesisiippa"] },
      { nimi: "Sorkkaeläimet", kohteet: ["Poro", "Metsäkauris", "Valkohäntäpeura", "Villisika"] },
    ],
    kuva: "animal",
    lahde: "Suomen lajitietokeskus (laji.fi): jyrsijät (Rodentia), lepakot (Chiroptera), sorkkaeläimet (Artiodactyla)",
    laji: "elaimet",
  },
  // Vaihtoehtoiset tulkinnat: tila 18.12.2026. Pesäpallo ja bandy jätetty pois (näytöslajeja 1952). Salibandy, darts,
  // keilailu ja biljardi eivät ole olympialajeja eivätkä Los Angelesin 2028 ohjelmassa. Taekwondo ja triathlon
  // kesälajeja vuodesta 2000.
  {
    id: "y-067",
    aihe: "Olympialajit",
    kysymys: "Curling, melonta vai salibandy? Kesä-, talvi- vai ei lainkaan olympialaji?",
    ohje: "Etsi neljä lajia, joilla on sama olympia-asema.",
    ryhmat: [
      { nimi: "Talviolympialajit", kohteet: ["Curling", "Skeleton", "Kelkkailu", "Ampumahiihto"] },
      { nimi: "Kesäolympialajit", kohteet: ["Melonta", "Purjehdus", "Taekwondo", "Triathlon"] },
      { nimi: "Ei olympialaji", kohteet: ["Salibandy", "Darts", "Keilailu", "Biljardi"] },
    ],
    kuva: "urheilu",
    lahde: "Kansainvälinen olympiakomitea (olympics.com): kesä- ja talvilajit, LA 2028 -ohjelma",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: maat maat.json-aineistosta (Eurooppa, Pohjois-Amerikka). Tyynenmeren saarivaltiot eivät
  // ole aineistossa; tarkistettu käsin. Ei mannerrajan maita (ei Turkkia, Venäjää, Panamaa).
  {
    id: "y-068",
    aihe: "Maailma 2",
    kysymys: "Moldova, Belize vai Tonga? Missä päin maailmaa maa on?",
    ohje: "Etsi neljä samalla alueella sijaitsevaa maata.",
    ryhmat: [
      { nimi: "Eurooppa", kohteet: ["Albania", "Moldova", "Slovakia", "Andorra"] },
      { nimi: "Pohjois-Amerikka", kohteet: ["Honduras", "Belize", "Nicaragua", "Guatemala"] },
      { nimi: "Tyynenmeren saarivaltiot", kohteet: ["Fidži", "Samoa", "Tonga", "Vanuatu"] },
    ],
    kuva: "world",
    lahde: "Natural Earth (lib/rajanaapurit/maat.json); YK:n jäsenvaltiot (Oseania)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: Ian McKellen ei näytellyt Potter-elokuvissa eikä Kate Winslet Taru sormusten herrasta
  // -elokuvissa. Kathy Bates ja Billy Zane näyttelivät Titanicissa (1997).
  {
    id: "y-069",
    aihe: "Elokuvien näyttelijät",
    kysymys: "Sean Astin, Rupert Grint vai Billy Zane? Missä elokuvassa hän näytteli?",
    ohje: "Yhdistä neljä näyttelijää samaan elokuvaan tai sarjaan.",
    ryhmat: [
      { nimi: "Taru sormusten herrasta", kohteet: ["Elijah Wood", "Viggo Mortensen", "Ian McKellen", "Sean Astin"] },
      { nimi: "Potter-elokuvat", kohteet: ["Daniel Radcliffe", "Emma Watson", "Rupert Grint", "Alan Rickman"] },
      { nimi: "Titanic", kohteet: ["Leonardo DiCaprio", "Kate Winslet", "Billy Zane", "Kathy Bates"] },
    ],
    kuva: null,
    lahde: "IMDb ja en.wikipedia: elokuvien näyttelijäluettelot",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: Tintti, Lucky Luke ja Smurffit ovat belgialaisia, Asterix ranskalainen; kaikki
  // alkuperäiseltä kieleltään ranskankielisiä. Karvinen (Garfield) ja Tenavat (Peanuts) ovat amerikkalaisia.
  {
    id: "y-070",
    aihe: "Sarjakuvat",
    kysymys: "Mämmilä, Karvinen vai Lucky Luke? Mistä sarjakuva on kotoisin?",
    ohje: "Etsi neljä samalta kielialueelta tulevaa sarjakuvaa.",
    ryhmat: [
      { nimi: "Suomalaiset sarjakuvat", kohteet: ["Fingerpori", "Viivi ja Wagner", "Kamala luonto", "Mämmilä"] },
      { nimi: "Amerikkalaiset sarjakuvat", kohteet: ["Lassi ja Leevi", "Tenavat", "Karvinen", "Dilbert"] },
      { nimi: "Ranskankieliset sarjakuvat", kohteet: ["Tintti", "Asterix", "Lucky Luke", "Smurffit"] },
    ],
    kuva: "nostalgia",
    lahde: "fi.wikipedia: sarjakuvien artikkelit (alkuperämaa ja -kieli)",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: kappaleet tarkistettu verkosta 18.12.2026 alkuperäisesityksiksi. "Kaasua, komisario
  // Peppone" (Popeda) ja "Musiikkiluokka" (Leevin albumi) jätetty pois. Syksyn sävel on Juicen oma single 1975.
  {
    id: "y-071",
    aihe: "Suomirockin klassikot",
    kysymys: "Leevi and the Leavings, Juice vai Hassisen Kone? Kenen kappale?",
    ohje: "Yhdistä neljä kappaletta samaan esittäjään.",
    ryhmat: [
      { nimi: "Leevi and the Leavings", kohteet: ["Pohjois-Karjala", "Teuvo, maanteiden kuningas", "Rin Tin Tin", "Mitä kuuluu, Marja-Leena?"] },
      { nimi: "Juice Leskinen", kohteet: ["Viidestoista yö", "Syksyn sävel", "Marilyn", "Norjalainen villapaita"] },
      { nimi: "Hassisen Kone", kohteet: ["Rappiolla", "Levottomat jalat", "Pelkurit", "Rajat"] },
    ],
    kuva: "rock",
    lahde: "fi.wikipedia: Leevi and the Leavings, Juice Leskinen (Syksyn sävel, Taivaan kappaleita), Hassisen Kone (Rumat sävelet, Harsoinen teräs) – diskografiat",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: Parthenon on Akropoliksella, molemmat Ateenassa. Camp Nou on FC Barcelonan stadion.
  // Ei samannimisiä kohteita muissa kaupungeissa.
  {
    id: "y-072",
    aihe: "Euroopan nähtävyydet",
    kysymys: "Park Güell, Plaka vai Reichstag? Missä kaupungissa nähtävyys on?",
    ohje: "Etsi saman kaupungin neljä nähtävyyttä.",
    ryhmat: [
      { nimi: "Barcelona", kohteet: ["Sagrada Família", "Park Güell", "La Rambla", "Camp Nou"] },
      { nimi: "Ateena", kohteet: ["Akropolis", "Parthenon", "Plaka", "Syntagma"] },
      { nimi: "Berliini", kohteet: ["Brandenburgin portti", "Reichstag", "Checkpoint Charlie", "Alexanderplatz"] },
    ],
    kuva: "world",
    lahde: "Wikipedia: Barcelonan, Ateenan ja Berliinin nähtävyydet",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: alttoviulu on jousisoitin, patarumpu lyömäsoitin. Puhaltimissa on sekä puu- että
  // vaskipuhaltimia; ryhmä on "puhallinsoittimet". Kantele ja piano jätetty pois (kielisoittimia, mutta eivät jousia).
  {
    id: "y-073",
    aihe: "Soittimet",
    kysymys: "Sello, tuuba vai triangeli? Mihin soitinryhmään se kuuluu?",
    ohje: "Etsi neljä saman soitinryhmän soitinta.",
    ryhmat: [
      { nimi: "Jousisoittimet", kohteet: ["Viulu", "Alttoviulu", "Sello", "Kontrabasso"] },
      { nimi: "Puhallinsoittimet", kohteet: ["Huilu", "Klarinetti", "Trumpetti", "Tuuba"] },
      { nimi: "Lyömäsoittimet", kohteet: ["Patarumpu", "Ksylofoni", "Kastanjetit", "Triangeli"] },
    ],
    kuva: "stage",
    lahde: "Toimituksen yleistieto: sinfoniaorkesterin soitinryhmät",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: Beethoven (syntyi Bonnissa, eli Wienissä) ja Mahler jätetty pois, koska ne sopisivat
  // kahteen maahan. Johann Strauss (itävaltalainen) erotettu Richard Straussista (saksalainen) etunimellä.
  {
    id: "y-074",
    aihe: "Säveltäjät",
    kysymys: "Brahms, Haydn vai Musorgski? Minkä maan säveltäjä?",
    ohje: "Yhdistä neljä saman maan säveltäjää.",
    ryhmat: [
      { nimi: "Saksalaiset säveltäjät", kohteet: ["Bach", "Brahms", "Wagner", "Schumann"] },
      { nimi: "Itävaltalaiset säveltäjät", kohteet: ["Mozart", "Schubert", "Haydn", "Johann Strauss"] },
      { nimi: "Venäläiset säveltäjät", kohteet: ["Tšaikovski", "Rahmaninov", "Musorgski", "Stravinski"] },
    ],
    kuva: null,
    lahde: "Wikipedia: säveltäjien henkilöartikkelit (syntymämaa)",
    laji: "ihmiset",
  },
  // Vaihtoehtoiset tulkinnat: kaikki ovat suomalaisen puutarhan tavallisia kasveja. Punajuuri ja palsternakka ovat
  // juureksia, karviainen marjapensas. Luumupuu on hedelmäpuu.
  {
    id: "y-075",
    aihe: "Puutarhan kasvit",
    kysymys: "Palsternakka, karviainen vai luumupuu? Mikä on juures, pensas tai puu?",
    ohje: "Etsi neljä samanlaista puutarhakasvia.",
    ryhmat: [
      { nimi: "Juurekset", kohteet: ["Porkkana", "Lanttu", "Punajuuri", "Palsternakka"] },
      { nimi: "Marjapensaat", kohteet: ["Mustaherukka", "Karviainen", "Vadelma", "Punaherukka"] },
      { nimi: "Hedelmäpuut", kohteet: ["Omenapuu", "Kirsikkapuu", "Päärynäpuu", "Luumupuu"] },
    ],
    kuva: null,
    lahde: "Puutarhaliitto; Luonnonvarakeskus (Luke): puutarhakasvit",
    laji: "luonto",
  },
  // Vaihtoehtoiset tulkinnat: covereita vältetty: Elviksen "Hound Dog", "Blue Suede Shoes" ja "Suspicious Minds" ovat
  // alun perin muiden, joten niitä ei ole. Kaikki muut ovat alkuperäisesityksiä.
  {
    id: "y-076",
    aihe: "Pop-klassikot",
    kysymys: "Elvis, Bee Gees vai Elton John? Kenen ikivihreä?",
    ohje: "Yhdistä neljä kappaletta samaan artistiin.",
    ryhmat: [
      { nimi: "Elvis Presley", kohteet: ["Jailhouse Rock", "Love Me Tender", "Heartbreak Hotel", "Return to Sender"] },
      { nimi: "Bee Gees", kohteet: ["Stayin' Alive", "How Deep Is Your Love", "Night Fever", "Tragedy"] },
      { nimi: "Elton John", kohteet: ["Rocket Man", "Your Song", "Tiny Dancer", "Candle in the Wind"] },
    ],
    kuva: "cd",
    lahde: "en.wikipedia: Elvis Presley singles discography, Bee Gees discography, Elton John singles discography",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: Elbrus jätetty pois (Kaukasus, mannerraja kiistanalainen). Etna on Sisiliassa
  // (Eurooppa). Denali on Alaskassa, Aconcagua Argentiinassa, Chimborazo Ecuadorissa, Popocatépetl Meksikossa.
  {
    id: "y-077",
    aihe: "Vuoret",
    kysymys: "Fuji, Etna vai Denali? Missä maanosassa vuori on?",
    ohje: "Etsi neljä saman alueen vuorta.",
    ryhmat: [
      { nimi: "Aasian vuoret", kohteet: ["Mount Everest", "K2", "Fuji", "Kangchenjunga"] },
      { nimi: "Euroopan vuoret", kohteet: ["Mont Blanc", "Matterhorn", "Etna", "Olympos"] },
      { nimi: "Amerikan vuoret", kohteet: ["Aconcagua", "Denali", "Chimborazo", "Popocatépetl"] },
    ],
    kuva: "peaks",
    lahde: "Wikipedia: vuorten artikkelit (sijaintimaa)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: liikkuvat juhlat jätetty pois (laskiainen, pääsiäinen, helatorstai voivat osua kahteen
  // kuukauteen). Kynttilänpäivä on aina helmikuun alussa, äitienpäivä ja kaatuneitten muistopäivä toukokuun sunnuntaina.
  {
    id: "y-078",
    aihe: "Merkkipäivät",
    kysymys: "Kynttilänpäivä, Snellmanin päivä vai Lucian päivä? Missä kuussa juhlitaan?",
    ohje: "Etsi neljä saman kuukauden merkkipäivää.",
    ryhmat: [
      { nimi: "Helmikuu", kohteet: ["Runebergin päivä", "Kalevalan päivä", "Ystävänpäivä", "Kynttilänpäivä"] },
      { nimi: "Toukokuu", kohteet: ["Vappu", "Äitienpäivä", "Snellmanin päivä", "Kaatuneitten muistopäivä"] },
      { nimi: "Joulukuu", kohteet: ["Itsenäisyyspäivä", "Lucian päivä", "Tapaninpäivä", "Jouluaatto"] },
    ],
    kuva: "nostalgia",
    lahde: "Almanakkatoimisto (Helsingin yliopisto): liputus- ja merkkipäivät",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: ohjaajat tarkistettu 18.12.2026 (fi.wikipedia). Tuntematon sotilas (2017) jätetty pois,
  // koska samannimisiä elokuvia on kolme eri ohjaajalta.
  {
    id: "y-079",
    aihe: "Kotimaiset elokuvat",
    kysymys: "Le Havre, Käsky vai Leijonasydän? Kuka ohjasi?",
    ohje: "Yhdistä neljä elokuvaa samaan ohjaajaan.",
    ryhmat: [
      { nimi: "Aki Kaurismäki", kohteet: ["Kuolleet lehdet", "Mies vailla menneisyyttä", "Le Havre", "Tulitikkutehtaan tyttö"] },
      { nimi: "Aku Louhimies", kohteet: ["Paha maa", "Levottomat", "Vuosaari", "Käsky"] },
      { nimi: "Dome Karukoski", kohteet: ["Leijonasydän", "Kielletty hedelmä", "Tom of Finland", "Mielensäpahoittaja"] },
    ],
    kuva: null,
    lahde: "fi.wikipedia: Aki Kaurismäki, Aku Louhimies ja Dome Karukoski (filmografiat); Elonet",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: Kypros on Välimeressä, Gotlanti ja Bornholm Itämeressä. Kuuba ja Jamaika ovat
  // Karibianmeren saaria. Ahvenanmaa sijaitsee Itämeren ja Pohjanlahden rajalla, mutta ei Välimeressä eikä Karibialla.
  {
    id: "y-080",
    aihe: "Saaret",
    kysymys: "Korsika, Aruba vai Bornholm? Missä meressä saari on?",
    ohje: "Etsi neljä saman meren saarta.",
    ryhmat: [
      { nimi: "Välimeren saaret", kohteet: ["Malta", "Korsika", "Kypros", "Lesbos"] },
      { nimi: "Karibian saaret", kohteet: ["Jamaika", "Barbados", "Aruba", "Kuuba"] },
      { nimi: "Itämeren saaret", kohteet: ["Gotlanti", "Ahvenanmaa", "Saarenmaa", "Bornholm"] },
    ],
    kuva: "isles",
    lahde: "Wikipedia: saarten artikkelit (sijainti)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: etunimet ovat sarjojen päähenkilöitä. Eric (Forrester) on Kauniissa ja rohkeissa; Frendien
  // tai Simpsonien hahmoissa ei ole samoja etunimiä.
  {
    id: "y-081",
    aihe: "Tv-sarjojen perheet",
    kysymys: "Chandler, Bart vai Ridge? Mistä sarjasta hahmo on?",
    ohje: "Yhdistä neljä hahmoa samaan tv-sarjaan.",
    ryhmat: [
      { nimi: "Frendit", kohteet: ["Rachel", "Ross", "Monica", "Chandler"] },
      { nimi: "Simpsonit", kohteet: ["Homer", "Marge", "Bart", "Lisa"] },
      { nimi: "Kauniit ja rohkeat", kohteet: ["Ridge", "Brooke", "Eric", "Stephanie"] },
    ],
    kuva: "nostalgia",
    lahde: "en.wikipedia: Friends, The Simpsons ja The Bold and the Beautiful (henkilöt)",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: kappaleet tarkistettu verkosta 18.12.2026. Ei suomennoksia: "Vasten auringon siltaa"
  // ja "Tango merellä" jätetty pois (alkuperäinen toisen esittäjän). Joulumaa on Katri Helenan oma sävellys (1978).
  {
    id: "y-082",
    aihe: "Iskelmätähdet",
    kysymys: "Kaija Koo, Jari Sillanpää vai Katri Helena? Kenen hitti?",
    ohje: "Yhdistä neljä kappaletta samaan laulajaan.",
    ryhmat: [
      { nimi: "Kaija Koo", kohteet: ["Tinakenkätyttö", "Kuka keksi rakkauden", "Vapaa", "Siniset tikkaat"] },
      { nimi: "Jari Sillanpää", kohteet: ["Satulinna", "Oot täydellinen", "Pariisi-Helsinki", "Kaduilla tuulee"] },
      { nimi: "Katri Helena", kohteet: ["Anna mulle tähtitaivas", "Katson sineen taivaan", "Tule luo", "Joulumaa"] },
    ],
    kuva: "stage",
    lahde: "fi.wikipedia: Kaija Koo (Irti, Sinun naisesi), Jari Sillanpää (albumi 1995), Katri Helena; en.wikipedia: Katson sineen taivaan, Tule luo",
    laji: "musiikki",
  },
  // Vaihtoehtoiset tulkinnat: Belgia ja Luxemburg ovat monikielisiä, mutta niiden kielissä ei ole espanjaa eikä
  // portugalia. Haitin virallisia kieliä ovat ranska ja haitinkreoli. Ei maita, joissa sekä espanja että portugali.
  {
    id: "y-083",
    aihe: "Maailman kielet",
    kysymys: "Venezuela, Kap Verde vai Haiti? Mikä on maan virallinen kieli?",
    ohje: "Etsi neljä maata, joilla on sama virallinen kieli.",
    ryhmat: [
      { nimi: "Espanjankieliset maat", kohteet: ["Meksiko", "Kolumbia", "Argentiina", "Venezuela"] },
      { nimi: "Portugalinkieliset maat", kohteet: ["Brasilia", "Guinea-Bissau", "Mosambik", "Kap Verde"] },
      { nimi: "Ranskankieliset maat", kohteet: ["Monaco", "Haiti", "Belgia", "Luxemburg"] },
    ],
    kuva: "world",
    lahde: "CIA World Factbook: viralliset kielet",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: Nato-aakkosissa "Alfa" ja "Delta", siksi kreikan ryhmässä ei ole niitä. Suomalaiset
  // puhelinaakkoset (Viestintävirasto/Traficom): Aarne, Bertta, Celsius … Faarao.
  {
    id: "y-084",
    aihe: "Aakkoset",
    kysymys: "Sigma, Bertta vai Foxtrot? Mistä aakkostosta sana on?",
    ohje: "Etsi neljä saman aakkoston kirjainta tai tunnussanaa.",
    ryhmat: [
      { nimi: "Kreikan aakkoset", kohteet: ["Beeta", "Gamma", "Sigma", "Omega"] },
      { nimi: "Suomen puhelinaakkoset", kohteet: ["Aarne", "Bertta", "Celsius", "Faarao"] },
      { nimi: "Nato-aakkoset", kohteet: ["Bravo", "Charlie", "Tango", "Foxtrot"] },
    ],
    kuva: null,
    lahde: "Kotus/Traficom: suomalaiset puhelinaakkoset; ICAO: radiopuhelinaakkoset",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: Gateway of India on Mumbaissa, Kultainen temppeli Amritsarissa. Nazcan linjat ja Colcan
  // kanjoni ovat Perussa (Titicaca jätetty pois: Perun ja Bolivian rajalla).
  {
    id: "y-085",
    aihe: "Maailman nähtävyydet 2",
    kysymys: "Abu Simbel, Taj Mahal vai Machu Picchu? Missä maassa nähtävyys on?",
    ohje: "Etsi saman maan neljä nähtävyyttä.",
    ryhmat: [
      { nimi: "Egypti", kohteet: ["Sfinksi", "Abu Simbel", "Kuninkaiden laakso", "Karnak"] },
      { nimi: "Intia", kohteet: ["Taj Mahal", "Punainen linnoitus", "Gateway of India", "Kultainen temppeli"] },
      { nimi: "Peru", kohteet: ["Machu Picchu", "Nazcan linjat", "Cusco", "Colcan kanjoni"] },
    ],
    kuva: "world",
    lahde: "Unesco World Heritage List; Wikipedia: kohteiden artikkelit",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: Pixar on Disneyn omistama, siksi ryhmissä ei ole Disneyn omia animaatioita. Suomenkieliset
  // nimet: Nemoa etsimässä, Autot, Ihmeperhe, Henkien kätkemä, Liikkuva linna (tarkistettu).
  {
    id: "y-086",
    aihe: "Animaatiostudiot",
    kysymys: "Autot, Shrek vai Naapurini Totoro? Mikä studio teki elokuvan?",
    ohje: "Yhdistä neljä animaatioelokuvaa samaan studioon.",
    ryhmat: [
      { nimi: "Pixar", kohteet: ["Toy Story", "Nemoa etsimässä", "Autot", "Ihmeperhe"] },
      { nimi: "DreamWorks", kohteet: ["Shrek", "Madagascar", "Kung Fu Panda", "Megamind"] },
      { nimi: "Studio Ghibli", kohteet: ["Henkien kätkemä", "Naapurini Totoro", "Prinsessa Mononoke", "Liikkuva linna"] },
    ],
    kuva: null,
    lahde: "en.wikipedia: Pixar, DreamWorks Animation ja Studio Ghibli (filmografiat); suomenkieliset nimet Elonet",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: sekä olympia- että euroviisukaupungit jätetty pois (Ateena, Torino, Moskova, Tukholma,
  // Lontoo, Oslo, Sarajevo, Helsinki; Tallinna isännöi 1980 olympiapurjehdukset). Kööpenhamina, Birmingham, Riika ja
  // Baku eivät ole isännöineet olympialaisia; kesäkaupungit eivät talvikisoja eivätkä Euroviisuja (Los Angeles 1932, 1984).
  {
    id: "y-087",
    aihe: "Isäntäkaupungit",
    kysymys: "Atlanta, Nagano vai Riika? Minkä suurtapahtuman isäntä kaupunki oli?",
    ohje: "Etsi neljä saman tapahtuman isäntäkaupunkia.",
    ryhmat: [
      { nimi: "Kesäolympialaiset", kohteet: ["Sydney", "Atlanta", "Barcelona", "Los Angeles"] },
      { nimi: "Talviolympialaiset", kohteet: ["Lillehammer", "Nagano", "Sotši", "Albertville"] },
      { nimi: "Euroviisut", kohteet: ["Kööpenhamina", "Birmingham", "Riika", "Baku"] },
    ],
    kuva: "euro",
    lahde: "olympics.com (isäntäkaupungit), eurovision.tv (isäntäkaupungit 1956–2026)",
    laji: "paikat",
  },
  // Vaihtoehtoiset tulkinnat: paitsio jätetty pois (sekä jääkiekossa että jalkapallossa). Vapaapotku ja rajaheitto
  // ovat jalkapallon, jäähy ja aloitusympyrä jääkiekon termejä. Tii on golfin lyöntialusta.
  {
    id: "y-088",
    aihe: "Urheilutermit",
    kysymys: "Jäähy, rajaheitto vai birdie? Mihin lajiin termi kuuluu?",
    ohje: "Yhdistä neljä termiä samaan lajiin.",
    ryhmat: [
      { nimi: "Jääkiekkotermit", kohteet: ["Jäähy", "Kiekko", "Pitkä kiekko", "Aloitusympyrä"] },
      { nimi: "Jalkapallotermit", kohteet: ["Kulmapotku", "Rajaheitto", "Rangaistuspotku", "Vapaapotku"] },
      { nimi: "Golftermit", kohteet: ["Birdie", "Bogey", "Greeni", "Tii"] },
    ],
    kuva: "urheilu",
    lahde: "Lajiliittojen säännöt (Leijonat/IIHF, Palloliitto/IFAB, Golfliitto/R&A)",
    laji: "muu",
  },
  // Vaihtoehtoiset tulkinnat: Kullervo on myös Kalevalan henkilö, mutta tässä Kiven näytelmä. Päämäärä (1947) ja
  // Musta rakkaus (1948) ovat Linnan esikoisteoksia. Paasilinnan teokset tarkistettu (fi.wikipedia).
  {
    id: "y-089",
    aihe: "Kotimaiset klassikot",
    kysymys: "Lea, Päämäärä vai Ulvova mylläri? Kuka kirjoitti?",
    ohje: "Yhdistä neljä teosta samaan kirjailijaan.",
    ryhmat: [
      { nimi: "Väinö Linna", kohteet: ["Päämäärä", "Musta rakkaus", "Tuntematon sotilas", "Täällä Pohjantähden alla"] },
      { nimi: "Aleksis Kivi", kohteet: ["Seitsemän veljestä", "Nummisuutarit", "Kullervo", "Lea"] },
      { nimi: "Arto Paasilinna", kohteet: ["Jäniksen vuosi", "Maailman paras kylä", "Ulvova mylläri", "Suloinen myrkynkeittäjä"] },
    ],
    kuva: null,
    lahde: "fi.wikipedia: Väinö Linna, Aleksis Kivi ja Arto Paasilinna (teokset)",
    laji: "muu",
  },
];
