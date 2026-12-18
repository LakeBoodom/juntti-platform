// ÄLYPELIT 1.0 — Kuka kuuluu joukkoon? -aineiston tarkistin (18.12.2026).
// Ajo: node scripts/run-ts.cjs scripts/alypelit-joukko.ts
// Kaatuu (exit 1), jos rakenne rikkoutuu. Lisäksi koneellinen ehtotarkistus niille tehtäville, joille alla on
// viitejoukko (VIITE): lähtö + oikeat ∈ joukko ja harhauttimet ∉ joukko. Maanosat luetaan lib/rajanaapurit/maat.json:sta, maakunnat lib/kuntaliitos/kunnat.json:sta.
// Viitejoukot ovat täydellisiä listoja (tila 18.12.2026); EU/Nato samat kuin fact_attributes eu_join_year / nato_join_year.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JOUKKOSARJAT } from "@/lib/alypelit/sisalto/joukko";

const MAX_NIMI = 22;
const MIN_SARJAT = 30;
const virheet: string[] = [];
const varoitukset: string[] = [];

/* ───────── Viitejoukot (täydelliset listat) ───────── */
const EU = ["Alankomaat", "Belgia", "Bulgaria", "Espanja", "Irlanti", "Italia", "Itävalta", "Kreikka", "Kroatia", "Kypros", "Latvia",
  "Liettua", "Luxemburg", "Malta", "Portugali", "Puola", "Ranska", "Romania", "Ruotsi", "Saksa", "Slovakia", "Slovenia", "Suomi", "Tanska",
  "Tšekki", "Unkari", "Viro"];
const NATO = ["Alankomaat", "Albania", "Belgia", "Bulgaria", "Espanja", "Islanti", "Iso-Britannia", "Italia", "Kanada", "Kreikka", "Kroatia",
  "Latvia", "Liettua", "Luxemburg", "Montenegro", "Norja", "Pohjois-Makedonia", "Portugali", "Puola", "Ranska", "Romania", "Ruotsi", "Saksa",
  "Slovakia", "Slovenia", "Suomi", "Tanska", "Tšekki", "Turkki", "Unkari", "Viro", "Yhdysvallat"];
const EURO = ["Alankomaat", "Belgia", "Bulgaria", "Espanja", "Irlanti", "Italia", "Itävalta", "Kreikka", "Kroatia", "Kypros", "Latvia",
  "Liettua", "Luxemburg", "Malta", "Portugali", "Ranska", "Saksa", "Slovakia", "Slovenia", "Suomi", "Viro"];
const G7 = ["Yhdysvallat", "Kanada", "Iso-Britannia", "Ranska", "Saksa", "Italia", "Japani"];
const PRESIDENTIT = ["K. J. Ståhlberg", "Lauri Kristian Relander", "P. E. Svinhufvud", "Kyösti Kallio", "Risto Ryti", "C. G. E. Mannerheim",
  "J. K. Paasikivi", "Urho Kekkonen", "Mauno Koivisto", "Martti Ahtisaari", "Tarja Halonen", "Sauli Niinistö", "Alexander Stubb"];
// Pääministerit 1987–: riittää harhauttimien tarkistukseen (kaikki harhauttimet aikuisia poliitikkoja tältä ajalta).
const PAAMINISTERIT = ["Harri Holkeri", "Esko Aho", "Paavo Lipponen", "Anneli Jäätteenmäki", "Matti Vanhanen", "Mari Kiviniemi",
  "Jyrki Katainen", "Alexander Stubb", "Juha Sipilä", "Antti Rinne", "Sanna Marin", "Petteri Orpo", "Kalevi Sorsa", "Mauno Koivisto",
  "Urho Kekkonen"];
const PUHEMIEHET_1987 = ["Erkki Pystynen", "Kalevi Sorsa", "Ilkka Suominen", "Riitta Uosukainen", "Paavo Lipponen", "Sauli Niinistö",
  "Eero Heinäluoma", "Maria Lohela", "Paula Risikko", "Antti Rinne", "Matti Vanhanen", "Anu Vehviläinen", "Jussi Halla-aho"];
const NOBEL_SUOMI = ["F. E. Sillanpää", "A. I. Virtanen", "Ragnar Granit", "Martti Ahtisaari", "Bengt Holmström"];
const KOMISSAARIT = ["Erkki Liikanen", "Olli Rehn", "Jyrki Katainen", "Jutta Urpilainen", "Henna Virkkunen"];
const PUOLISOT_1956 = ["Sylvi Kekkonen", "Tellervo Koivisto", "Eeva Ahtisaari", "Pentti Arajärvi", "Jenni Haukio", "Suzanne Innes-Stubb"];
const ULKOMINISTERIT_1991 = ["Paavo Väyrynen", "Heikki Haavisto", "Tarja Halonen", "Erkki Tuomioja", "Ilkka Kanerva", "Alexander Stubb",
  "Timo Soini", "Pekka Haavisto", "Elina Valtonen"];
const KOKOOMUS_PJ = ["Juha Rihtniemi", "Harri Holkeri", "Ilkka Suominen", "Pertti Salolainen", "Sauli Niinistö", "Ville Itälä",
  "Jyrki Katainen", "Alexander Stubb", "Petteri Orpo"];
const PRES_2KIERROS = ["Martti Ahtisaari", "Elisabeth Rehn", "Tarja Halonen", "Esko Aho", "Sauli Niinistö", "Pekka Haavisto", "Alexander Stubb"];
const FINLANDIA_1984 = ["Erno Paasilinna", "Antti Tuuri", "Annika Idström", "Olli Jalonen", "Bo Carpelan", "Paavo Haavikko",
  "Joni Skiftesvik", "Jörn Donner", "Kari Hotakainen", "Pirkko Saisio", "Kjell Westö", "Sofi Oksanen", "Rosa Liksom", "Ulla-Lena Lundberg",
  "Juha Itkonen", "Jussi Valtonen", "Laura Lindstedt", "Juha Hurme", "Olli Jalonen", "Pajtim Statovci", "Anna-Leena Härkönen"]; // ote; harhauttimet eivät ole voittaneet
const MARKAN_SETELIT_1986 = ["Paavo Nurmi", "Väinö Linna", "Alvar Aalto", "Jean Sibelius", "Elias Lönnrot", "Anders Chydenius",
  "J. K. Paasikivi", "Juho Kusti Paasikivi"];
const RALLI_MM = ["Ari Vatanen", "Hannu Mikkola", "Timo Salonen", "Juha Kankkunen", "Tommi Mäkinen", "Marcus Grönholm", "Kalle Rovanperä"];
const F1_VOITTAJAT = ["Keke Rosberg", "Mika Häkkinen", "Kimi Räikkönen", "Heikki Kovalainen", "Valtteri Bottas"];
const KEIHAS_MM = ["Tiina Lillak", "Seppo Räty", "Kimmo Kinnunen", "Aki Parviainen", "Tero Pitkämäki"];
const EV_VOITTAJAMAAT = ["Sveitsi", "Alankomaat", "Ranska", "Luxemburg", "Iso-Britannia", "Italia", "Espanja", "Itävalta", "Monaco",
  "Irlanti", "Israel", "Norja", "Saksa", "Belgia", "Ruotsi", "Jugoslavia", "Tanska", "Viro", "Latvia", "Turkki", "Kreikka", "Suomi",
  "Venäjä", "Serbia", "Ukraina", "Azerbaidžan", "Portugali", "Bulgaria"]; // 1956–2026 (2026 Bulgaria, Wien; tarkistettu 18.12.2026)
const EV_ISANNAT = ["Lugano", "Frankfurt", "Hilversum", "Cannes", "Lontoo", "Napoli", "Kööpenhamina", "Luxemburg", "Wien", "Madrid",
  "Amsterdam", "Dublin", "Edinburgh", "Brighton", "Tukholma", "Haag", "Pariisi", "Jerusalem", "Harrogate", "München", "Göteborg", "Bergen",
  "Bryssel", "Lausanne", "Zagreb", "Rooma", "Malmö", "Millstreet", "Oslo", "Birmingham", "Riika", "Tallinna", "Istanbul", "Kiova",
  "Ateena", "Helsinki", "Belgrad", "Moskova", "Düsseldorf", "Baku", "Rotterdam", "Torino", "Liverpool", "Basel", "Lissabon", "Tel Aviv"];
const EV_VOITTOKAPPALEET = ["Waterloo", "Hard Rock Hallelujah", "Euphoria", "Arcade", "Toy", "Tattoo", "Fairytale", "Heroes", "Zitti e buoni",
  "Amar pelos dois", "Rise Like a Phoenix", "1944", "Wasted Love", "The Code", "Stefania", "Only Teardrops", "Ne partez pas sans moi"];
const KESAOLYMPIA = ["Ateena", "Pariisi", "St. Louis", "Lontoo", "Tukholma", "Antwerpen", "Amsterdam", "Los Angeles", "Berliini", "Helsinki",
  "Melbourne", "Rooma", "Tokio", "Mexico City", "München", "Montreal", "Moskova", "Soul", "Barcelona", "Atlanta", "Sydney", "Peking", "Rio de Janeiro"];
const TALVIOLYMPIA = ["Chamonix", "St. Moritz", "Lake Placid", "Garmisch-Partenkirchen", "Oslo", "Cortina d'Ampezzo", "Squaw Valley",
  "Innsbruck", "Grenoble", "Sapporo", "Sarajevo", "Calgary", "Albertville", "Lillehammer", "Nagano", "Salt Lake City", "Torino",
  "Vancouver", "Sotši", "Pyeongchang", "Peking", "Milano", "Cortina"];
const MM_ISANNAT = ["Uruguay", "Italia", "Ranska", "Brasilia", "Sveitsi", "Ruotsi", "Chile", "Iso-Britannia", "Meksiko", "Saksa",
  "Argentiina", "Espanja", "Yhdysvallat", "Etelä-Korea", "Japani", "Etelä-Afrikka", "Venäjä", "Qatar", "Kanada"];
const UNESCO_SUOMI = ["Suomenlinna", "Vanha Rauma", "Petäjäveden kirkko", "Verla", "Sammallahdenmäki", "Struven ketju", "Merenkurkku"];
const SUOMEN_5_JARVEA = ["Saimaa", "Päijänne", "Inarijärvi", "Pielinen", "Oulujärvi"];
const KAKSIKIELISET_KAUPUNGIT = ["Helsinki", "Espoo", "Vantaa", "Kauniainen", "Turku", "Vaasa", "Porvoo", "Kokkola", "Loviisa", "Hanko",
  "Raasepori", "Pietarsaari", "Parainen", "Kristiinankaupunki", "Uusikaarlepyy", "Närpiö", "Kaskinen", "Mustasaari", "Kemiönsaari",
  "Kirkkonummi", "Sipoo", "Inkoo", "Siuntio", "Pedersöre", "Maalahti", "Luoto"];
const VENAJAN_RAJAKUNNAT = ["Virolahti", "Miehikkälä", "Hamina", "Lappeenranta", "Imatra", "Rautjärvi", "Parikkala", "Kitee", "Tohmajärvi",
  "Joensuu", "Ilomantsi", "Lieksa", "Kuhmo", "Suomussalmi", "Kuusamo", "Salla", "Savukoski", "Inari"];
const RUOTSIN_RAJAKUNNAT = ["Tornio", "Ylitornio", "Pello", "Kolari", "Muonio", "Enontekiö"];
const AHVENANMAAN_KUNNAT = ["Maarianhamina", "Brändö", "Eckerö", "Finström", "Föglö", "Geta", "Hammarland", "Jomala", "Kumlinge", "Kökar",
  "Lemland", "Lumparland", "Saltvik", "Sottunga", "Sund", "Vårdö"];
const SAKSAN_NAAPURIT = ["Tanska", "Puola", "Tšekki", "Itävalta", "Sveitsi", "Ranska", "Luxemburg", "Belgia", "Alankomaat"];
const VENAJAN_NAAPURIT = ["Norja", "Suomi", "Viro", "Latvia", "Liettua", "Puola", "Valko-Venäjä", "Ukraina", "Georgia", "Azerbaidžan",
  "Kazakstan", "Kiina", "Mongolia", "Pohjois-Korea"];
const NL_TASAVALLAT = ["Venäjä", "Ukraina", "Valko-Venäjä", "Viro", "Latvia", "Liettua", "Moldova", "Georgia", "Armenia", "Azerbaidžan",
  "Kazakstan", "Uzbekistan", "Turkmenistan", "Kirgisia", "Tadžikistan"];
const PORTUGALI_KIELI = ["Portugali", "Brasilia", "Angola", "Mosambik", "Kap Verde", "Guinea-Bissau", "São Tomé ja Príncipe", "Itä-Timor",
  "Päiväntasaajan Guinea"];
const PAIVANTASAAJA = ["Ecuador", "Kolumbia", "Brasilia", "Sao Tome ja Principe", "Gabon", "Kongon tasavalta", "Kongon demokraattinen tasavalta",
  "Uganda", "Kenia", "Somalia", "Malediivit", "Indonesia", "Kiribati"];
const ALPPIMAAT = ["Ranska", "Italia", "Sveitsi", "Itävalta", "Saksa", "Slovenia", "Liechtenstein", "Monaco"];
const SUURET_JARVET = ["Superiorjärvi", "Michiganjärvi", "Huronjärvi", "Eriejärvi", "Ontariojärvi"];
const YLI_8000 = ["Mount Everest", "K2", "Kangchenjunga", "Lhotse", "Makalu", "Cho Oyu", "Dhaulagiri", "Manaslu", "Nanga Parbat",
  "Annapurna", "Gasherbrum I", "Broad Peak", "Gasherbrum II", "Shishapangma"];
const MONARKIAT = ["Norja", "Ruotsi", "Tanska", "Iso-Britannia", "Alankomaat", "Belgia", "Luxemburg", "Espanja", "Monaco", "Liechtenstein",
  "Andorra", "Japani", "Thaimaa", "Kambodža", "Malesia", "Brunei", "Bhutan", "Saudi-Arabia", "Jordania", "Marokko", "Kanada", "Australia"];
const SAARIVALTIOT_ILMAN_MAARAJAA = ["Japani", "Islanti", "Uusi-Seelanti", "Madagaskar", "Sri Lanka", "Kuuba", "Filippiinit", "Malta",
  "Kypros", "Singapore", "Jamaika", "Bahrain"];
const VASEN_LIIKENNE = ["Iso-Britannia", "Irlanti", "Malta", "Kypros", "Japani", "Australia", "Uusi-Seelanti", "Intia", "Thaimaa",
  "Indonesia", "Malesia", "Singapore", "Etelä-Afrikka", "Kenia", "Pakistan", "Bangladesh", "Sri Lanka"];
const POHJOISMAINEN_RISTI = ["Suomi", "Ruotsi", "Norja", "Tanska", "Islanti"];
const NIMI_KUIN_PAAKAUPUNKI = ["Luxemburg", "Singapore", "Monaco", "San Marino", "Kuwait", "Djibouti", "Vatikaani", "Guatemala", "Panama"];
const YLI_100_MILJ = ["Intia", "Kiina", "Yhdysvallat", "Indonesia", "Pakistan", "Nigeria", "Brasilia", "Bangladesh", "Venäjä", "Etiopia",
  "Meksiko", "Japani", "Egypti", "Filippiinit", "Kongon demokraattinen tasavalta", "Vietnam"];
const NAPAPIIRI = ["Norja", "Ruotsi", "Suomi", "Venäjä", "Yhdysvallat", "Kanada", "Tanska", "Islanti"]; // Tanska = Grönlanti, Islanti = Grímsey
const TAHTI_LIPUSSA = ["Kiina", "Vietnam", "Turkki", "Chile", "Kuuba", "Yhdysvallat", "Brasilia", "Australia", "Uusi-Seelanti", "Israel",
  "Marokko", "Ghana", "Pohjois-Korea", "Pakistan", "Syyria"];

type Viite = { joukko: string[]; nimi: string };
/** Tehtävä "j-xxx/n" (n = 1–3) → viitejoukko. Muut tehtävät tarkistettu käsin (lähde sarjan lahde-kentässä ja kommentissa). */
const VIITE: Record<string, Viite> = {
  "j-001/2": { joukko: PRESIDENTIT, nimi: "presidentit" },
  "j-001/3": { joukko: F1_VOITTAJAT, nimi: "suomalaiset F1-voittajat" },
  "j-002/2": { joukko: NAPAPIIRI, nimi: "napapiirin valtiot" },
  "j-002/3": { joukko: SAARIVALTIOT_ILMAN_MAARAJAA, nimi: "saarivaltiot (ote)" },
  "j-003/1": { joukko: RALLI_MM, nimi: "suomalaiset ralli-MM" },
  "j-004/3": { joukko: KAKSIKIELISET_KAUPUNGIT, nimi: "kaksikieliset kunnat 2023–27" },
  "j-005/1": { joukko: PAAMINISTERIT, nimi: "pääministerit" },
  "j-005/2": { joukko: NOBEL_SUOMI, nimi: "suomalaiset Nobel-palkitut" },
  "j-005/3": { joukko: PUHEMIEHET_1987, nimi: "puhemiehet 1987–" },
  "j-006/1": { joukko: EU, nimi: "EU (fact_attributes)" },
  "j-009/1": { joukko: KOMISSAARIT, nimi: "suomalaiset komissaarit" },
  "j-009/2": { joukko: PUOLISOT_1956, nimi: "presidenttien puolisot 1956–" },
  "j-010/1": { joukko: MONARKIAT, nimi: "monarkiat (ote)" },
  "j-010/3": { joukko: TALVIOLYMPIA, nimi: "talviolympiakaupungit" },
  "j-011/3": { joukko: KEIHAS_MM, nimi: "suomalaiset keihäs-MM" },
  "j-012/2": { joukko: SUOMEN_5_JARVEA, nimi: "Suomen 5 suurinta järveä" },
  "j-012/3": { joukko: UNESCO_SUOMI, nimi: "Suomen maailmanperintö" },
  "j-014/1": { joukko: EV_ISANNAT, nimi: "Euroviisujen isäntäkaupungit 1956–2026" },
  "j-014/2": { joukko: EV_VOITTAJAMAAT, nimi: "Euroviisujen voittajamaat 1956–2026" },
  "j-014/3": { joukko: EV_VOITTOKAPPALEET, nimi: "voittokappaleet (ote)" },
  "j-015/1": { joukko: ULKOMINISTERIT_1991, nimi: "ulkoministerit 1991–" },
  "j-015/2": { joukko: KOKOOMUS_PJ, nimi: "Kokoomuksen puheenjohtajat" },
  "j-015/3": { joukko: MARKAN_SETELIT_1986, nimi: "markan setelit 1980–1993" },
  "j-016/1": { joukko: NATO, nimi: "Nato (fact_attributes)" },
  "j-016/2": { joukko: YLI_8000, nimi: "yli 8000 m vuoret" },
  "j-019/1": { joukko: PRES_2KIERROS, nimi: "presidentinvaalien 2. kierros 1994–2024" },
  "j-019/2": { joukko: FINLANDIA_1984, nimi: "Finlandia-voittajat (ote)" },
  "j-020/1": { joukko: EURO, nimi: "euroalue 2026" },
  "j-022/1": { joukko: VENAJAN_RAJAKUNNAT, nimi: "Venäjään rajautuvat kunnat" },
  "j-022/2": { joukko: AHVENANMAAN_KUNNAT, nimi: "Ahvenanmaan kunnat" },
  "j-023/1": { joukko: VASEN_LIIKENNE, nimi: "vasemmanpuoleinen liikenne (ote)" },
  "j-024/2": { joukko: POHJOISMAINEN_RISTI, nimi: "pohjoismainen risti" },
  "j-026/1": { joukko: G7, nimi: "G7" },
  "j-028/1": { joukko: PAIVANTASAAJA, nimi: "päiväntasaajan maat" },
  "j-028/2": { joukko: NL_TASAVALLAT, nimi: "Neuvostoliiton tasavallat" },
  "j-029/2": { joukko: RUOTSIN_RAJAKUNNAT, nimi: "Ruotsiin rajautuvat kunnat" },
  "j-030/1": { joukko: TAHTI_LIPUSSA, nimi: "tähti lipussa (ote)" },
  "j-030/2": { joukko: ALPPIMAAT, nimi: "Alppimaat" },
  "j-031/1": { joukko: SAKSAN_NAAPURIT, nimi: "Saksan naapurit" },
  "j-031/2": { joukko: KESAOLYMPIA, nimi: "kesäolympiakaupungit" },
  "j-031/3": { joukko: SUURET_JARVET, nimi: "Suuret järvet" },
  "j-032/1": { joukko: VENAJAN_NAAPURIT, nimi: "Venäjän naapurit" },
  "j-032/2": { joukko: PORTUGALI_KIELI, nimi: "portugalinkieliset maat" },
  "j-033/1": { joukko: YLI_100_MILJ, nimi: "yli 100 milj. asukasta" },
  "j-033/2": { joukko: NIMI_KUIN_PAAKAUPUNKI, nimi: "maa = pääkaupunki" },
  "j-033/3": { joukko: MM_ISANNAT, nimi: "MM-kisojen isäntämaat" },
};

/** Maanosaehdot luetaan maat.json:sta ("m"-kenttä). */
const MAANOSA: Record<string, string> = { "j-006/2": "Afrikka", "j-020/2": "Etelä-Amerikka" };
const maat = JSON.parse(readFileSync(join(__dirname, "..", "lib", "rajanaapurit", "maat.json"), "utf8")) as {
  alueet: { n: string; m: string }[];
};
const maanosaOf = new Map(maat.alueet.map((a) => [a.n, a.m]));

/** Maakuntaehdot luetaan lib/kuntaliitos/kunnat.json:sta (Tilastokeskus 2026, "m"-kenttä). */
const MAAKUNTA: Record<string, string> = {
  "j-035/1": "Pirkanmaa", "j-042/1": "Varsinais-Suomi", "j-050/1": "Keski-Suomi", "j-059/1": "Satakunta",
  "j-066/1": "Kainuu", "j-066/3": "Etelä-Pohjanmaa", "j-073/1": "Pohjois-Pohjanmaa", "j-073/2": "Etelä-Savo",
  "j-073/3": "Kymenlaakso", "j-079/1": "Päijät-Häme", "j-079/2": "Kanta-Häme", "j-079/3": "Etelä-Karjala",
  "j-089/1": "Pohjanmaa", "j-089/2": "Keski-Pohjanmaa",
};
const kunnat = JSON.parse(readFileSync(join(__dirname, "..", "lib", "kuntaliitos", "kunnat.json"), "utf8")) as {
  kunnat: { n: string; m: string }[];
};
const maakuntaOf = new Map(kunnat.kunnat.map((k) => [k.n, k.m]));

/* ───────── Rakennetarkistus ───────── */
const ids = new Set<string>();
const perustelut = new Map<string, string>();
const kolmikot = new Map<string, string>();
const aiheet = new Map<string, number>();
let koneelliset = 0;
let tehtavia = 0;
const norm = (s: string) => s.trim().toLocaleLowerCase("fi");

JOUKKOSARJAT.forEach((s, i) => {
  const odotettu = `j-${String(i + 1).padStart(3, "0")}`;
  if (s.id !== odotettu) virheet.push(`${s.id}: id ei ole järjestyksessä (odotettu ${odotettu})`);
  if (ids.has(s.id)) virheet.push(`${s.id}: id toistuu`);
  ids.add(s.id);
  aiheet.set(s.aihe, (aiheet.get(s.aihe) ?? 0) + 1);
  if (!s.lahde.trim()) virheet.push(`${s.id}: lahde puuttuu`);
  if (s.tehtavat.length !== 3) virheet.push(`${s.id}: tehtäviä ${s.tehtavat.length}, pitää olla 3`);

  const sarjanNimet = new Map<string, number>();
  s.tehtavat.forEach((t, ti) => {
    tehtavia++;
    const avain = `${s.id}/${ti + 1}`;
    const kaikki = [...t.lahto, ...t.oikeat, ...t.vaarat];
    if (t.lahto.length !== 3 || t.oikeat.length !== 2 || t.vaarat.length !== 4) virheet.push(`${avain}: väärä määrä nimiä (3+2+4)`);
    if (new Set(kaikki.map(norm)).size !== 9) virheet.push(`${avain}: tehtävässä on päällekkäisiä nimiä`);
    for (const n of kaikki) {
      if (!n.trim()) virheet.push(`${avain}: tyhjä nimi`);
      if (n.length > MAX_NIMI) virheet.push(`${avain}: "${n}" on ${n.length} merkkiä (max ${MAX_NIMI})`);
      sarjanNimet.set(norm(n), (sarjanNimet.get(norm(n)) ?? 0) + 1);
    }
    if (!t.perustelu.startsWith("Kaikk") && !t.perustelu.startsWith("Pohjoinen") && !t.perustelu.startsWith("Päiväntasaaja")
      && !t.perustelu.startsWith("Alpit")) varoitukset.push(`${avain}: perustelu ei ala "Kaikki viisi …"`);
    if (!/viisi|viiden|viidellä|viidessä/.test(t.perustelu)) varoitukset.push(`${avain}: perustelusta puuttuu "viisi"`);
    if (t.vihje.length > 70) varoitukset.push(`${avain}: vihje on pitkä (${t.vihje.length})`);
    for (const n of [...t.oikeat]) if (t.vihje.includes(n)) virheet.push(`${avain}: vihje paljastaa oikean nimen ${n}`);

    const p = norm(t.perustelu);
    if (perustelut.has(p)) virheet.push(`${avain}: sama perustelu kuin ${perustelut.get(p)}`);
    perustelut.set(p, avain);
    const k = [...t.lahto].map(norm).sort().join("|");
    if (kolmikot.has(k)) virheet.push(`${avain}: sama lähtökolmikko kuin ${kolmikot.get(k)}`);
    kolmikot.set(k, avain);

    const v = VIITE[avain];
    if (v) {
      koneelliset++;
      const jas = new Set(v.joukko.map(norm));
      for (const n of [...t.lahto, ...t.oikeat]) if (!jas.has(norm(n))) virheet.push(`${avain}: "${n}" ei ole viitejoukossa (${v.nimi})`);
      for (const n of t.vaarat) if (jas.has(norm(n))) virheet.push(`${avain}: harhautin "${n}" täyttää ehdon (${v.nimi})`);
    }
    const mo = MAANOSA[avain];
    if (mo) {
      koneelliset++;
      for (const n of [...t.lahto, ...t.oikeat]) {
        const m = maanosaOf.get(n);
        if (m !== mo) virheet.push(`${avain}: "${n}" maanosa maat.json:ssa ${m ?? "puuttuu"}, odotettu ${mo}`);
      }
      for (const n of t.vaarat) if (maanosaOf.get(n) === mo) virheet.push(`${avain}: harhautin "${n}" on maanosassa ${mo}`);
    }
    const mk = MAAKUNTA[avain];
    if (mk) {
      koneelliset++;
      for (const n of [...t.lahto, ...t.oikeat]) {
        const m = maakuntaOf.get(n);
        if (m !== mk) virheet.push(`${avain}: "${n}" maakunta kunnat.json:ssa ${m ?? "puuttuu"}, odotettu ${mk}`);
      }
      for (const n of t.vaarat) {
        if (!maakuntaOf.has(n)) virheet.push(`${avain}: harhautin "${n}" puuttuu kunnat.json:sta`);
        else if (maakuntaOf.get(n) === mk) virheet.push(`${avain}: harhautin "${n}" kuuluu maakuntaan ${mk}`);
      }
    }
  });
  for (const [n, c] of sarjanNimet) if (c > 1) virheet.push(`${s.id}: nimi "${n}" toistuu sarjan sisällä`);
});

for (const k of Object.keys({ ...VIITE, ...MAANOSA, ...MAAKUNTA })) {
  const [id, n] = k.split("/");
  if (!JOUKKOSARJAT.find((s) => s.id === id)?.tehtavat[Number(n) - 1]) virheet.push(`viite ${k}: tehtävää ei ole`);
}
if (JOUKKOSARJAT.length < MIN_SARJAT) virheet.push(`sarjoja ${JOUKKOSARJAT.length}, tarvitaan vähintään ${MIN_SARJAT}`);

/* ───────── Raportti ───────── */
console.log(`Kuka kuuluu joukkoon? — ${JOUKKOSARJAT.length} sarjaa, ${tehtavia} tehtävää (${JOUKKOSARJAT.length} päivää).`);
for (const [a, c] of [...aiheet].sort((x, y) => y[1] - x[1])) console.log(`  ${a}: ${c}`);
console.log(`Uniikit perustelut ${perustelut.size}/${tehtavia}, uniikit lähtökolmikot ${kolmikot.size}/${tehtavia}.`);
console.log(`Koneellisesti tarkistettu ehto: ${koneelliset}/${tehtavia} tehtävää (loput käsin, ks. kommentit joukko.ts:ssä).`);
for (const v of varoitukset) console.log(`VAROITUS ${v}`);
if (virheet.length) {
  for (const v of virheet) console.error(`VIRHE ${v}`);
  console.error(`${virheet.length} virhettä.`);
  process.exit(1);
}
console.log("OK");
