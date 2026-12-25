// KUMPI?-NOSTON TUNNETUT NIMET (Heikki 25.12.2026): kokoelmasivun ja muiden nostojen parissa molemmat nimet ovat laajasti
// tunnettuja. Itse pelissä on edelleen koko pooli. Kohde, jolla on kannassa tunnettuus, kelpaa arvolla 1. Henkilöillä,
// pelaajilla, seuroilla ja luontokohteilla sitä ei ole, joten niiden tunnetut on lueteltu tässä. Uusi nimi lisätään listaan
// käsin; listalta puuttuva ei tule nostoon.
import type { KEnt } from "./tyypit";

const rivit = (s: string) => s.split(/[;\n]/).map((x) => x.trim()).filter(Boolean);

const NIMET = new Set(rivit(`
  Aleksander Barkov; Anton Lundell; Artturi Lehkonen; Esa Peltonen; Esa Tikkanen; Janne Ojanen; Jari Kurri; Jere Lehtinen
  Jorma Valtonen; Juhani Tamminen; Kari Jalonen; Kimmo Timonen; Lasse Oksanen; Mikko Koivu; Mikko Rantanen; Olli Jokinen
  Olli Määttä; Pekka Marjamäki; Raimo Helminen; Raimo Summanen; Reijo Ruotsalainen; Saku Koivu; Sami Kapanen; Teemu Selänne
  Teuvo Teräväinen; Timo Jutila; Tuukka Rask; Valtteri Filppula; Veli-Pekka Ketola; Ville Peltonen; Antti Raanta
  Esa Lindell; Hannu Toivonen; Jarkko Immonen; Jesperi Kotkaniemi; Joel Armia; Juhamatti Aaltonen; Jukka Tammi
  Jussi Jokinen; Kai Nurminen; Kasperi Kapanen; Kevin Lankinen; Lennart Petrell; Marko Anttila; Markus Ketterer
  Miikka Kiprusoff; Mikael Granlund; Miro Heiskanen; Niklas Bäckström; Petri Kontiola; Petri Vehanen; Roope Hintz
  Sakari Manninen; Timo Nummelin; Vesa Toskala; Ville Husso; Pekka Rinne; Patrik Laine; Sebastian Aho; Rasmus Ristolainen
  Janne Niinimaa; Jyrki Lumme; Teppo Numminen; Kari Lehtonen; Leo Komarov; Antti Niemi; Pasi Nurminen; Jukka Jalonen
  Ahti Karjalainen; Aki Kaurismäki; Aku Hirviniemi; Alexander Stubb; Anna Hanski; Anneli Jäätteenmäki; Anssi Kela
  Antti Häkkänen; Antti Kaikkonen; Antti Lindtman; Antti Reini; Antti Rinne; Antti Tuisku; Ari Koivunen; Arja Koriseva
  Armi Kuusela; Arttu Wiskari; Ben Zyskowicz; C. G. E. Mannerheim; Cheek; Eino Grön; Elina Knihtilä; Elisabeth Rehn
  Esa Saarinen; Esko Aho; Eva Wahlström; Hans Välimäki; Harri Holkeri; Harri Kirvesniemi; Harry Harkimo; Heikki Kinnunen
  Heikki Kovalainen; Iina Kuustonen; Isac Elliot; Ismo Alanko; J. K. Paasikivi; Jaakko Saariluoma; Jari Litmanen
  Jari Sillanpää; Jari-Matti Latvala; Jarkko Nieminen; Jasper Pääkkönen; Jenni Pääskysaari; Jenni Vartiainen; Jippu
  Jonne Aaron; Jorma Ollila; Jorma Uotinen; Juha Kankkunen; Juha Sipilä; Jukka Hildén; Jussi Halla-aho; Jutta Urpilainen
  Jyrki Katainen; K. J. Ståhlberg; Kaisa Mäkäräinen; Kalervo Kummola; Kalle Palander; Kalle Rovanperä; Kari Hotakainen
  Karita Mattila; Kiira Korpi; Kimi Räikkönen; Krista Kiuru; Krista Kosonen; Krista Siegfrids; Kyösti Kallio; Käärijä
  Laura Huhtasaari; Laura Malmivaara; Laura Voutilainen; Lauri Kristian Relander; Li Andersson; Manuela Bosco
  Mari Kiviniemi; Martti Ahtisaari; Martti Suosalo; Matti Vanhanen; Mauno Koivisto; Meiju Suvas; Mika Häkkinen
  Mika Kaurismäki; Mika Lintilä; Mika Salo; Mikko Leppilampi; Minna Canth; Minna Kauppi; Musta Barbaari; Neil Hardwick
  P. E. Svinhufvud; Paavo Lipponen; Pamela Tola; Paula Risikko; Paula Vesala; Pekka Haavisto; Peter Franzén; Peter Nyman
  Petteri Orpo; Pirkko Mannola; Reijo Taipale; Renny Harlin; Riikka Purra; Riku Nieminen; Riku Rantala; Risto Ryti
  Robin Packalen; Sami Hedberg; Sami Hyypiä; Samuli Edelmann; Samuli Putro; Sanna Marin; Sanni (laulaja); Sara Chafak
  Sauli Niinistö; Spede Pasanen; Suvi-Anne Siimes; Tarja Halonen; Tarja Turunen; Teemu Pukki; Tellervo Koivisto
  Tero Pitkämäki; Tiina Lymi; Timo Koivusalo; Timo Soini; Tommi Korpela; Tommi Mäkinen; Tuomas Holopainen; Urho Kekkonen
  Valtteri Bottas; Veltto Virtanen; Vesa-Matti Loiri; Vicky Rosti; Ville Niinistö; Virpi Sarasvuo; Elina Valtonen
  Erkki Tuomioja; Hanna Sarkkinen; Katri Kulmuni; Päivi Räsänen; Sanni Grahn-Laasonen; Sari Essayah; Teemu Keskisarja
  Ville Skinnari; Ville Tavio; Kalevi Sorsa; Johannes Virolainen; Iiro Viinanen; Eero Heinäluoma
  Aino-Kaisa Saarinen; Aki Parviainen; Alain Prost; Alberto Tomba; Arto Bryggare; Ayrton Senna; Bjørn Dæhlie
  Eero Mäntyranta; Eliud Kipchoge; Gunde Svan; Hannes Kolehmainen; Hannu Manninen; Jackie Stewart; Jani Sievinen
  Jani Soininen; Janne Ahonen; Janne Lahtela; Jari Isometsä; Juan Manuel Fangio; Juha Mieto; Keke Rosberg; Lasse Virén
  Lindsey Vonn; Marit Bjørgen; Marja-Liisa Kirvesniemi; Marjo Matikainen-Kallström; Matti Nykänen; Michael Johnson
  Michael Phelps; Michael Schumacher; Mika Myllylä; Mira Potkonen; Mo Farah; Nadia Comăneci; Nico Rosberg; Niki Lauda
  Ole Einar Bjørndalen; Paavo Nurmi; Pertti Karppinen; Petter Northug; Rubens Barrichello; Sami Jauhojärvi
  Sebastian Vettel; Seppo Räty; Shelly-Ann Fraser-Pryce; Simon Ammann; Sonja Henie; Susanna Pöykiö; Toni Nieminen
  Iivo Niskanen; Krista Pärmäkoski; Kerttu Niskanen; Samppa Lajunen; Lewis Hamilton; Fernando Alonso; Max Verstappen
  Usain Bolt; Carl Lewis; Ville Ritola; Heli Rantanen; Tiina Lillak; Pekka Koskela; Tanja Poutiainen; Mikaela Shiffrin
  Aki Riihilahti; Alan Shearer; Diego Maradona; Michael Owen; Neymar; Pelé; Petri Pasanen; Robin van Persie
  Thierry Henry; Zlatan Ibrahimović; Lionel Messi; Cristiano Ronaldo; David Beckham; Wayne Rooney; Zinédine Zidane
  Alan Rickman; Daniel Radcliffe; Emma Thompson; Emma Watson; Gary Oldman; Helena Bonham Carter; Kenneth Branagh
  Maggie Smith; Ralph Fiennes; Robbie Coltrane; Rupert Grint; Tom Felton
`));

/** Seurat, joiden nimen tuntee myös muu kuin lajin seuraaja, sekä kaikki Liigan seurat (kohteen ryhmä). */
const SEURAT = new Set(rivit(`
  HJK; FC Haka; FC Lahti; FC Inter; KuPS; SJK; VPS; Tampere United; MyPa; AC Oulu; Reipas Lahti; FC Jazz; FF Jaro
  Sotkamon Jymy; Hyvinkään Tahko; Oulun Lippo; Jyväskylän Kiri; Vimpelin Veto; Seinäjoen Maila-Jussit; Manse PP
  Kouvot; Kataja; Salon Vilpas; Tampereen Pyrintö; Torpan Pojat; Helsinki Seagulls; Kokkolan Tiikerit; Raision Loimu; VaLePa
`));

const LUONTOKOHTEET = new Set(rivit(`
  Bengtskär; Helsingin majakka; Porkkala; Utö; Söderskär; Märket; Harmaja; Isokari; Russarö; Hossa; Koli; Nuuksio; Oulanka
  Lemmenjoki; Pallas-Yllästunturi; Päijänne; Repovesi; Saaristomeri; Pyhä-Luosto; Linnansaari; Urho Kekkosen kansallispuisto
  Helvetinjärvi; Syöte; Salla; Iijoki; Kemijoki; Kokemäenjoki; Kymijoki; Oulujoki; Ounasjoki; Tenojoki; Tornionjoki
  Vantaanjoki; Vuoksi; Ivalojoki
`));

/** Lajit, joissa harvinaisin nimi ei ole yleistietoa. Muut lajit (kaupungit, elokuvat, laulut …) on valittu kantaan tunnettuina. */
const LISTASTA: Record<string, (e: KEnt) => boolean> = {
  person: (e) => NIMET.has(e.nimi),
  player: (e) => NIMET.has(e.nimi),
  team: (e) => e.ryhma === "liiga" || SEURAT.has(e.nimi),
  lighthouse: (e) => LUONTOKOHTEET.has(e.nimi),
  park: (e) => LUONTOKOHTEET.has(e.nimi),
  river: (e) => LUONTOKOHTEET.has(e.nimi),
};

export const laajastiTunnettu = (e: KEnt) => (e.v.tunnettuus !== undefined ? e.v.tunnettuus === 1 : LISTASTA[e.kind]?.(e) ?? true);
/** Visakysymyksen vaihtoehdolla on vain nimi. */
export const tunnettuNimi = (nimi: string) => NIMET.has(nimi);
