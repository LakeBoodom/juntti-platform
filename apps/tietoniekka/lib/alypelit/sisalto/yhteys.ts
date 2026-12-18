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
];
