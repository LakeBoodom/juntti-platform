// KARTANLUKIJAN PAIKAT (vaihe 5, 31.12.2026): 54 paikkaa kolmella tasolla. Vain palvelimelle: selaimeen menee päivän kolme paikkaa.
// PÄIVÄN VALINTA: tasot kiertävät omassa tahdissaan. Koot 17, 18 ja 19 ovat keskenään jaottomat, joten sama kolmikko palaa vasta
//   5 814 päivän päästä ja yksittäinen paikka aikaisintaan 17 päivän päästä. Uusi paikka: lisää tason LOPPUUN ja pidä koot keskenään
//   jaottomina (esim. 19, 20, 21). Lisäys siirtää kiertoa, joten jo jaetut vanhat kierrokset muuttuvat.
// AJOMATKAT: nopein autoreitti keskustojen välillä pyöristettynä. Prototyypin kymmenen paikkaa OSRM:stä, muut laskettu samasta
//   OpenStreetMap-tieverkosta (Overture Maps 2026-12-16). Laskenta tarkistettu prototyypin 30 matkaan: ero keskimäärin 0,8 km, enintään 3,5 km.
// ILMANSUUNTA lasketaan koordinaateista ensimmäisen viitan kaupungista (tarkistus: scripts/kartanlukija-tarkistus.ts).
import type { KartanPaikka } from "./kartanlukija";

export const TASOT: KartanPaikka[][] = [
  /* Helpot: suuret ja tutut kaupungit. */
  [
    { nimi: "Jyväskylä", inessiivi: "Jyväskylässä", maakunta: "Keski-Suomi", tuntomerkki: "Alvar Aalto avasi täällä ensimmäisen oman toimistonsa.", viitat: [["Tampere", 149], ["Kuopio", 147], ["Lahti", 169]] },
    { nimi: "Kotka", inessiivi: "Kotkassa", maakunta: "Kymenlaakso", tuntomerkki: "Täällä vietetään Meripäiviä, ja satamassa on merikeskus Vellamo.", viitat: [["Helsinki", 134], ["Kouvola", 56], ["Lappeenranta", 110]] },
    { nimi: "Rauma", inessiivi: "Raumalla", maakunta: "Satakunta", tuntomerkki: "Täällä vietetään pitsiviikkoa ja puhutaan omaa giältä.", viitat: [["Turku", 91], ["Pori", 51], ["Tampere", 142]] },
    { nimi: "Lahti", inessiivi: "Lahdessa", maakunta: "Päijät-Häme", tuntomerkki: "Kaupungin tunnetuin maisema on kolme hyppyrimäkeä.", viitat: [["Helsinki", 104], ["Tampere", 132], ["Kouvola", 62]] },
    { nimi: "Pori", inessiivi: "Porissa", maakunta: "Satakunta", tuntomerkki: "Kaupungin jazzfestivaali järjestettiin ensimmäisen kerran vuonna 1966.", viitat: [["Tampere", 111], ["Vaasa", 192], ["Rauma", 51]] },
    { nimi: "Kuopio", inessiivi: "Kuopiossa", maakunta: "Pohjois-Savo", tuntomerkki: "Kaupungin tunnetuin näköalapaikka on Puijon torni.", viitat: [["Jyväskylä", 147], ["Joensuu", 140], ["Iisalmi", 86]] },
    { nimi: "Turku", inessiivi: "Turussa", maakunta: "Varsinais-Suomi", tuntomerkki: "Keskiaikainen linna seisoo Aurajoen suulla.", viitat: [["Helsinki", 167], ["Tampere", 163], ["Rauma", 92]] },
    { nimi: "Hämeenlinna", inessiivi: "Hämeenlinnassa", maakunta: "Kanta-Häme", tuntomerkki: "Jean Sibelius syntyi tässä kaupungissa.", viitat: [["Helsinki", 102], ["Tampere", 78], ["Lahti", 77]] },
    { nimi: "Tampere", inessiivi: "Tampereella", maakunta: "Pirkanmaa", tuntomerkki: "Kaupungin keskustan halki virtaa Tammerkoski.", viitat: [["Helsinki", 180], ["Jyväskylä", 148], ["Pori", 112]] },
    { nimi: "Joensuu", inessiivi: "Joensuussa", maakunta: "Pohjois-Karjala", tuntomerkki: "Ilosaarirockia on järjestetty täällä vuodesta 1971.", viitat: [["Kuopio", 139], ["Lappeenranta", 235], ["Kajaani", 232]] },
    { nimi: "Rovaniemi", inessiivi: "Rovaniemellä", maakunta: "Lappi", tuntomerkki: "Täällä voit ylittää napapiirin Joulupukin Pajakylässä.", viitat: [["Oulu", 222], ["Kemi", 118], ["Sodankylä", 129]] },
    { nimi: "Vaasa", inessiivi: "Vaasassa", maakunta: "Pohjanmaa", tuntomerkki: "Täältä lähtee autolautta Merenkurkun yli Uumajaan.", viitat: [["Tampere", 241], ["Pori", 191], ["Kokkola", 121]] },
    { nimi: "Seinäjoki", inessiivi: "Seinäjoella", maakunta: "Etelä-Pohjanmaa", tuntomerkki: "Tangomarkkinat ja Alvar Aallon suunnittelema keskus ovat täällä.", viitat: [["Tampere", 178], ["Vaasa", 81], ["Kokkola", 142]] },
    { nimi: "Lappeenranta", inessiivi: "Lappeenrannassa", maakunta: "Etelä-Karjala", tuntomerkki: "Täältä alkaa Saimaan kanava kohti Viipurinlahtea.", viitat: [["Helsinki", 225], ["Joensuu", 235], ["Kouvola", 88]] },
    { nimi: "Savonlinna", inessiivi: "Savonlinnassa", maakunta: "Etelä-Savo", tuntomerkki: "Kaupungin tunnetuin linna on Olavinlinna.", viitat: [["Kuopio", 160], ["Joensuu", 142], ["Mikkeli", 104]] },
    { nimi: "Oulu", inessiivi: "Oulussa", maakunta: "Pohjois-Pohjanmaa", tuntomerkki: "Täällä kilpaillaan ilmakitaransoiton maailmanmestaruudesta.", viitat: [["Rovaniemi", 222], ["Kokkola", 199], ["Kajaani", 200]] },
    { nimi: "Porvoo", inessiivi: "Porvoossa", maakunta: "Uusimaa", tuntomerkki: "Punaiset ranta-aitat ja Runebergin koti kuuluvat kaupungin nähtävyyksiin.", viitat: [["Lahti", 83], ["Helsinki", 52], ["Kouvola", 87]] },
  ],
  /* Keskivaikeat. */
  [
    { nimi: "Imatra", inessiivi: "Imatralla", maakunta: "Etelä-Karjala", tuntomerkki: "Kaupungin kuuluisa koski kuohuu näytöksissä Vuoksen vanhassa uomassa.", viitat: [["Helsinki", 257], ["Joensuu", 202], ["Kouvola", 120]] },
    { nimi: "Kuusamo", inessiivi: "Kuusamossa", maakunta: "Pohjois-Pohjanmaa", tuntomerkki: "Rukan hiihtokeskus on tässä kaupungissa.", viitat: [["Oulu", 218], ["Rovaniemi", 192], ["Kajaani", 247]] },
    { nimi: "Kajaani", inessiivi: "Kajaanissa", maakunta: "Kainuu", tuntomerkki: "Kaupungin keskustassa on linnanraunioita joen saaressa.", viitat: [["Oulu", 201], ["Kuopio", 171], ["Kuusamo", 247]] },
    { nimi: "Tornio", inessiivi: "Torniossa", maakunta: "Lappi", tuntomerkki: "Joen toisella puolella on Ruotsin Haaparanta.", viitat: [["Oulu", 132], ["Rovaniemi", 123], ["Kittilä", 256]] },
    { nimi: "Kokkola", inessiivi: "Kokkolassa", maakunta: "Keski-Pohjanmaa", tuntomerkki: "Kaupungin vanha puutaloalue on nimeltään Neristan.", viitat: [["Oulu", 201], ["Vaasa", 121], ["Seinäjoki", 142]] },
    { nimi: "Mikkeli", inessiivi: "Mikkelissä", maakunta: "Etelä-Savo", tuntomerkki: "Mannerheimin päämaja oli täällä talvi- ja jatkosodassa.", viitat: [["Helsinki", 230], ["Jyväskylä", 115], ["Savonlinna", 104]] },
    { nimi: "Kouvola", inessiivi: "Kouvolassa", maakunta: "Kymenlaakso", tuntomerkki: "Verlan tehdasmuseo on tässä kaupungissa.", viitat: [["Helsinki", 138], ["Lahti", 61], ["Lappeenranta", 87]] },
    { nimi: "Raahe", inessiivi: "Raahessa", maakunta: "Pohjois-Pohjanmaa", tuntomerkki: "Kaupunki tunnetaan terästehtaasta ja vanhasta puukaupungista.", viitat: [["Oulu", 76], ["Kokkola", 126], ["Kemi", 180]] },
    { nimi: "Iisalmi", inessiivi: "Iisalmessa", maakunta: "Pohjois-Savo", tuntomerkki: "Olvin panimo perustettiin tänne vuonna 1878.", viitat: [["Oulu", 203], ["Kuopio", 88], ["Kajaani", 88]] },
    { nimi: "Hanko", inessiivi: "Hangossa", maakunta: "Uusimaa", tuntomerkki: "Tämä on Suomen eteläisin kaupunki.", viitat: [["Helsinki", 128], ["Turku", 146], ["Lahti", 214]] },
    { nimi: "Naantali", inessiivi: "Naantalissa", maakunta: "Varsinais-Suomi", tuntomerkki: "Muumimaailma on tässä kaupungissa.", viitat: [["Helsinki", 180], ["Tampere", 173], ["Rauma", 89]] },
    { nimi: "Jämsä", inessiivi: "Jämsässä", maakunta: "Keski-Suomi", tuntomerkki: "Himoksen laskettelukeskus on tässä kaupungissa.", viitat: [["Tampere", 94], ["Jyväskylä", 57], ["Lahti", 118]] },
    { nimi: "Kemijärvi", inessiivi: "Kemijärvellä", maakunta: "Lappi", tuntomerkki: "Tämä on Suomen pohjoisin kaupunki.", viitat: [["Rovaniemi", 87], ["Kuusamo", 142], ["Sodankylä", 100]] },
    { nimi: "Uusikaupunki", inessiivi: "Uudessakaupungissa", maakunta: "Varsinais-Suomi", tuntomerkki: "Kaupungin autotehtaalla on koottu Saabeja ja Mercedes-Benzejä.", viitat: [["Helsinki", 233], ["Turku", 71], ["Pori", 100]] },
    { nimi: "Kuhmo", inessiivi: "Kuhmossa", maakunta: "Kainuu", tuntomerkki: "Täällä järjestetään kesäisin kamarimusiikkifestivaali.", viitat: [["Oulu", 259], ["Kuopio", 206], ["Joensuu", 208]] },
    { nimi: "Varkaus", inessiivi: "Varkaudessa", maakunta: "Pohjois-Savo", tuntomerkki: "Kaupunki kasvoi A. Ahlströmin tehtaiden ympärille.", viitat: [["Jyväskylä", 127], ["Kuopio", 76], ["Savonlinna", 86]] },
    { nimi: "Salo", inessiivi: "Salossa", maakunta: "Varsinais-Suomi", tuntomerkki: "Täällä valmistettiin Nokian matkapuhelimia.", viitat: [["Helsinki", 115], ["Tampere", 164], ["Turku", 59]] },
    { nimi: "Kemi", inessiivi: "Kemissä", maakunta: "Lappi", tuntomerkki: "Täällä on rakennettu lumilinnoja vuodesta 1996.", viitat: [["Oulu", 107], ["Rovaniemi", 117], ["Sodankylä", 246]] },
  ],
  /* Vaikeat: pienemmät kunnat ja kaupungit. */
  [
    { nimi: "Utsjoki", inessiivi: "Utsjoella", maakunta: "Lappi", tuntomerkki: "Tämä on Suomen pohjoisin kunta.", viitat: [["Sodankylä", 324], ["Inari", 125], ["Kittilä", 315]] },
    { nimi: "Kauhajoki", inessiivi: "Kauhajoella", maakunta: "Etelä-Pohjanmaa", tuntomerkki: "Eduskunta siirtyi tänne talvisodan ajaksi.", viitat: [["Tampere", 176], ["Pori", 127], ["Vaasa", 92]] },
    { nimi: "Hamina", inessiivi: "Haminassa", maakunta: "Kymenlaakso", tuntomerkki: "Keskustan kadut lähtevät säteittäin raatihuoneen ympäriltä.", viitat: [["Helsinki", 147], ["Kouvola", 53], ["Lappeenranta", 98]] },
    { nimi: "Suomussalmi", inessiivi: "Suomussalmella", maakunta: "Kainuu", tuntomerkki: "Raatteen tien taistelu käytiin täällä talvisodassa.", viitat: [["Oulu", 216], ["Kajaani", 107], ["Kuusamo", 141]] },
    { nimi: "Nurmes", inessiivi: "Nurmeksessa", maakunta: "Pohjois-Karjala", tuntomerkki: "Karjalaistyylinen Bomban talo on tässä kaupungissa.", viitat: [["Kuopio", 129], ["Joensuu", 131], ["Kajaani", 113]] },
    { nimi: "Sodankylä", inessiivi: "Sodankylässä", maakunta: "Lappi", tuntomerkki: "Keskiyön auringon elokuvajuhlat järjestetään täällä.", viitat: [["Rovaniemi", 129], ["Kuusamo", 242], ["Inari", 199]] },
    { nimi: "Lieksa", inessiivi: "Lieksassa", maakunta: "Pohjois-Karjala", tuntomerkki: "Kolin kansallismaisema on tässä kaupungissa.", viitat: [["Kuopio", 185], ["Joensuu", 99], ["Kajaani", 169]] },
    { nimi: "Inari", inessiivi: "Inarissa", maakunta: "Lappi", tuntomerkki: "Saamelaismuseo Siida on tässä kunnassa.", viitat: [["Rovaniemi", 328], ["Sodankylä", 199], ["Kittilä", 190]] },
    { nimi: "Kalajoki", inessiivi: "Kalajoella", maakunta: "Pohjois-Pohjanmaa", tuntomerkki: "Hiekkasärkät on tämän kaupungin tunnetuin ranta.", viitat: [["Oulu", 134], ["Vaasa", 188], ["Kokkola", 67]] },
    { nimi: "Heinola", inessiivi: "Heinolassa", maakunta: "Päijät-Häme", tuntomerkki: "Täällä kilpailtiin saunomisen maailmanmestaruudesta.", viitat: [["Helsinki", 137], ["Jyväskylä", 134], ["Kouvola", 73]] },
    { nimi: "Sotkamo", inessiivi: "Sotkamossa", maakunta: "Kainuu", tuntomerkki: "Vuokatin hiihtokeskus on tässä kunnassa.", viitat: [["Oulu", 198], ["Kuopio", 207], ["Joensuu", 209]] },
    { nimi: "Forssa", inessiivi: "Forssassa", maakunta: "Kanta-Häme", tuntomerkki: "Työväenpuolue hyväksyi täällä tunnetun ohjelmansa vuonna 1903.", viitat: [["Helsinki", 117], ["Tampere", 101], ["Turku", 88]] },
    { nimi: "Valkeakoski", inessiivi: "Valkeakoskella", maakunta: "Pirkanmaa", tuntomerkki: "Jalkapalloseura Haka on tästä kaupungista.", viitat: [["Helsinki", 146], ["Jyväskylä", 182], ["Pori", 145]] },
    { nimi: "Kolari", inessiivi: "Kolarissa", maakunta: "Lappi", tuntomerkki: "Matkustajajunat kulkevat pohjoisessa tänne asti.", viitat: [["Rovaniemi", 164], ["Kemi", 214], ["Kittilä", 71]] },
    { nimi: "Ähtäri", inessiivi: "Ähtärissä", maakunta: "Etelä-Pohjanmaa", tuntomerkki: "Kaupungin eläinpuistossa asui kaksi jättiläispandaa.", viitat: [["Tampere", 144], ["Jyväskylä", 114], ["Seinäjoki", 80]] },
    { nimi: "Kittilä", inessiivi: "Kittilässä", maakunta: "Lappi", tuntomerkki: "Levin hiihtokeskus on tässä kunnassa.", viitat: [["Rovaniemi", 152], ["Sodankylä", 88], ["Inari", 190]] },
    { nimi: "Kankaanpää", inessiivi: "Kankaanpäässä", maakunta: "Satakunta", tuntomerkki: "Niinisalon varuskunta on tässä kaupungissa.", viitat: [["Tampere", 95], ["Pori", 55], ["Vaasa", 173]] },
    { nimi: "Ilomantsi", inessiivi: "Ilomantsissa", maakunta: "Pohjois-Karjala", tuntomerkki: "Tämä on Suomen itäisin kunta.", viitat: [["Kuopio", 209], ["Joensuu", 72], ["Savonlinna", 173]] },
    { nimi: "Kaustinen", inessiivi: "Kaustisella", maakunta: "Keski-Pohjanmaa", tuntomerkki: "Tänne kokoonnutaan kesäisin kansanmusiikkijuhlille.", viitat: [["Oulu", 215], ["Jyväskylä", 198], ["Vaasa", 140]] },
  ],
];

/** Elatiivit ilmansuuntavihjeeseen (ensimmäisen viitan kaupungit). */
export const MISTA: Record<string, string> = {"Helsinki": "Helsingistä", "Tampere": "Tampereelta", "Turku": "Turusta", "Oulu": "Oulusta", "Kuopio": "Kuopiosta", "Jyväskylä": "Jyväskylästä", "Lahti": "Lahdesta", "Rovaniemi": "Rovaniemeltä", "Sodankylä": "Sodankylästä"};
