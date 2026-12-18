// SANASOKKELO — yhdyssanasto (Älypelit 1.0, proto 1.4, Heikki 18.12.2026).
// Pari [alkuosa, loppuosa] kelpaa, kun alkuosa + loppuosa kirjoitettuna yhteen on vakiintunut, yleiskielinen
// suomen yhdyssana (Kielitoimiston sanakirjan tasoa): lumi + ukko = lumiukko. Vain perusmuoto + perusmuoto
// (ei genetiivialkuisia kuten "maantie", ei yhdysmuotoja kuten "syys-"), ei yhdysmerkillisiä (kirja-arvostelu),
// ei loukkaavia, väkivaltaisia, alkoholi- tai brändisanoja. Sana enintään 9 kirjainta (4 saraketta 320 px:llä).
// Sanasto määrää kelpoisuuden: pelaajan reitti hyväksytään, jos jokainen peräkkäinen pari löytyy täältä.
// Muutoksen jälkeen aja: node scripts/run-ts.cjs scripts/alypelit-sokkelot.ts --tarkista
// Muoto: "alkuosa: loppuosa loppuosa …" (yksi alkuosa riviä kohden).

const RAAKA = `
aamu: päivä yö kahvi lehti pala takki juna lenkki aurinko
aika: taulu raja lisä kausi kone vyöhyke
aine: kirjoitus
ajo: kortti neuvo reitti valo aika
alku: kesä talvi kevät pala ruoka vuosi
apu: väline opettaja
asema: kaava
astia: kaappi pyyhe
asunto: auto laina kauppa alue näyttö
aurinko: voide kello paneeli tuoli energia sähkö
auto: koulu kauppa talli pesu paikka radio lautta huolto matka matto
avain: nippu reikä kaappi sana kortti henkilö
bussi: pysäkki lippu matka kaista asema yhteys kortti reitti
elokuva: teatteri ilta lippu tähti musiikki ohjaaja
eläin: lääkäri tarha kauppa kunta suojelu puisto laji satu
energia: juoma
golf: kenttä maila pallo
grilli: makkara kausi ruoka kioski
halla: yö
hammas: harja lääkäri tahna lanka pyörä hoito kivi särky keiju
harja: katto
hattu: hylly
hiekka: laatikko ranta kakku tie kuoppa paperi
hiihto: latu lenkki loma keskus kausi
hillo: munkki purkki
hinta: lappu taso luokka lista
hirvi: kärpänen kanta aita
hius: harja lakka väri
hoito: paikka työ
huolto: asema mies kirja auto
huone: kalu kasvi
hymy: kuoppa
hyppy: naru mäki
ikkuna: lauta lasi paikka verho
ilma: laiva pallo kuva tila kehä patja
ilta: päivä lehti ruoka satu kävely pala juna rusko tähti puuro
jalka: pallo käytävä hoito jarru kylpy
jarru: valo pala
jauhe: liha
johto: tähti ryhmä asema
joki: laakso varsi suisto laiva ranta uoma
joukkue: peli laji kuva
joulu: kuusi lahja kortti pukki kinkku ruoka juhla laulu loma aatto kalenteri tähti valo puuro tori kukka kirkko rauha siivous pöytä sauna tonttu paketti
juhla: puku päivä sali pöytä mekko ruoka kausi tila puhe vuosi
jumppa: sali pallo kassi tunti matto
juna: rata lippu matka vaunu yhteys liikenne
juoksu: kenkä rata lenkki matto tossu polku
juoma: vesi pullo lasi raha pilli
juusto: kakku höylä leipä raaste sämpylä
järvi: maisema vesi lohi kala alue
jäte: astia vesi paperi pussi huolto maksu
jää: kiekko karhu kaappi tee halli puikko pala meri vuori tie kenttä pallo kausi
jäätelö: tötterö kioski pallo puikko annos auto tuutti
kaali: kääryle laatikko keitto
kaappi: kello pakastin
kahvi: kuppi tauko pöytä kone paketti maito pannu leipä mylly papu kerma suodatin jauhe
kaivo: vesi
kakku: lapio vuoka pala
kala: keitto vene puikko kukko verkko mies ruoka parvi kauppa
kallio: maalaus
kana: keitto salaatti kastike filee tarha
kangas: kassi kauppa
karkki: pussi päivä kauppa hylly paperi
kartta: kirja
kasvi: maa öljy ruoka huone
katto: lamppu ikkuna tiili terassi kruunu
katu: valo kivi lamppu soittaja kahvila ruoka taide kyltti osoite pöly
kauppa: kassi keskus hinta halli tori laiva reissu lista
kaupunki: loma pyörä auto kuva kierros
kaura: puuro keksi hiutale pelto maito leipä
kausi: kortti lippu
keinu: tuoli
keittiö: pöytä kaappi tuoli veitsi ikkuna remontti puutarha
keitto: kirja levy lusikka
kelkka: mäki reitti ura
kellari: kerros
kello: taulu seppä radio torni peli kaappi
kenkä: lusikka kauppa koko teline
kenttä: työ keittiö
kerho: talo huone ilta
kerma: kakku kastike vaahto juusto jäätelö
kerros: talo sänky asunto
keskus: pankki
kesä: loma mökki päivä yö kausi työ teatteri sade kuu ilta leiri rengas kurpitsa keittiö
kevät: talvi aurinko siivous päivä juhla kausi
kieli: kylpy kurssi taito oppi virhe raja
kiipeily: seinä teline halli
kinkku: kiusaus
kipu: lääke kynnys
kirja: kauppa hylly kerho pino sarja kieli merkki paino
kirjasto: kortti auto
kirje: kuori kyyhky ystävä paperi
kirkko: kello vene maa kuoro herra
kirsikka: puu tomaatti
kitara: kieli
kiuas: kivi
kivi: talo aita seinä kausi jalka muuri kirkko silta lattia
koira: puisto koulu tarha
kokous: huone tila
kone: huone
konsertti: sali lippu kiertue
kori: pallo tuoli
kortti: peli pakka maksu talo
koru: rasia
korva: lappu puusti koru
koti: maa kaupunki ruoka joukkue tehtävä apu työ kenttä peli sivu seutu talous matka pesä
koulu: kirja laukku päivä ruoka matka tie kuva luokka bussi loma todistus kaveri piha reppu vuosi kirjasto
kukka: kauppa ruukku kimppu penkki maljakko kaali
kulma: talo kivi sohva
kumi: saapas pallo rengas vene nauha ankka lenkki
kunta: liitos
kunto: sali pyörä testi piiri urheilu
kuoro: laulu
kuppi: kakku
kurkku: salaatti kipu
kurssi: kirja kaveri
kuu: kausi
kuusi: metsä aita
kuva: kirja kulma ruutu taide teksti kaappaus lehti sarja
kylpy: huone amme takki pyyhe vaahto suola
kylä: kauppa koulu tie juhla raitti talo
kynä: kotelo ystävä
käsi: laukku työ pallo jarru pyyhe varsi kirja voide
kävely: katu tie retki lenkki
käynti: kortti
lahja: kortti paperi paketti kassi pussi toive
laina: korko
laiva: matka yhteys reitti lippu
laki: kirja muutos mies pykälä
lanka: kerä puhelin
lapsi: lisä perhe
lasi: kuisti pullo purkki ovi kuitu katto pöytä maalaus
lasku: kone tehtävä varjo mäki oppi
lastu: levy
lattia: lämmitys lamppu kaivo matto lista pinta lauta
latu: verkko
lauantai: aamu sauna päivä
laulu: kirja lintu ilta kilpailu tunti ääni
lauta: peli lattia
lautta: matka yhteys
lava: tanssi
lehti: kioski puu kuva mies juttu kuvaaja
leikki: kalu puisto kenttä mökki kaveri auto raha koulu
leipä: kone veitsi jono työ juusto
lelu: kauppa auto
lenkki: polku kenkä kaveri makkara
lento: kone kenttä lippu matka yhtiö emäntä asema posti pallo reitti
lepo: päivä
levy: soitin kauppa hylly
liha: pulla keitto kastike piirakka mureke tiski pata liemi
liikenne: valo merkki ympyrä
liitu: taulu
lintu: lauta torni kirja
lippu: luukku tanko laiva
lista: hinta
lohi: keitto kiusaus piirakka filee
loma: matka kausi päivä kohde mökki raha viikko kylä
loppu: kesä vuosi tulos kilpailu
lounas: tauko lista seteli ravintola aika
luistelu: rata
lumi: ukko pallo myrsky kola lapio hiutale kenkä kinos lyhty linna aura raja
luokka: retki kuva kaveri huone toveri
luonto: polku retki kuva elokuva
lääke: kaappi tehdas
lääkäri: asema käynti aika
maa: pallo talo tila kunta pähkinä joukkue perä
mainos: katko tauko
maisema: kuva tie
maito: tölkki lasi parta tila suklaa kahvi hammas pullo laituri
makkara: kastike lenkki
maksu: kortti aika tapa
mansikka: kakku maa hillo kiisseli pelto jäätelö
marja: puuro piirakka mehu metsä pensas kiisseli retki sato ämpäri
matka: laukku lippu kortti toimisto opas puhelin seura kohde muisto
matto: laituri
mehu: lasi keitto tiiviste pullo
meri: tuuli vesi kortti mies rosvo hätä lintu maisema pelastus
merkki: päivä kieli valo ääni
metsä: polku retki kone palo tie maa eläin lampi marja kauris työ mansikka
mies: kuoro
moottori: tie pyörä vene kelkka saha öljy urheilu
muisti: kirja tikku lista peli
muisto: merkki kirjoitus
muna: kokkeli kello voi kenno
museo: juna laiva
musiikki: tunti
mustikka: piirakka keitto
myrsky: tuuli varoitus lyhty
mäki: hyppy auto
mökki: tie reissu sauna naapuri
naapuri: maa kunta talo
nenä: liina
nimi: kirjoitus päivä kyltti lappu
noja: tuoli
numero: sarja
nurmi: kenttä
ohje: kirja
oikeus: talo juttu apu sali
olki: hattu
omena: puu piirakka mehu tarha hillo sose
ongelma: jäte
opas: kirja koira kyltti
oppi: kirja tunti aine sopimus
osoite: lappu
ovi: kello matto aukko puhelin
paikka: kunta
paketti: auto matka
pala: peli
palkinto: raha
palkka: päivä kuitti
pallo: peli kenttä meri poika halli
palo: auto asema mies hälytin kunta letku
pankki: kortti tili holvi
pannu: kakku
paperi: kassi pussi arkki kone lennokki tehdas raha kori
papu: keitto
pari: suhde tanssi luistelu sänky
parta: kone veitsi
parveke: lasi ovi
pata: ruoka lappu
peili: kuva pöytä kaappi
pelastus: liivi vene laitos
peli: kenttä kortti kone lauta aika kaveri tapa
pelto: tie
penkki: urheilu rivi
perhe: kuva juhla auto lippu ystävä tuttu
peruna: salaatti lastu muusi maa sose pelto jauho
pesu: kone aine sieni huone jauhe lappu
pesä: pallo
piano: tunti konsertti
piha: tie keinu kivi puu grilli juhla sauna
piirakka: vuoka
pilvi: linna peite
polku: pyörä juoksu
posti: kortti laatikko merkki numero luukku auto paketti toimisto
puhe: aika tapa vuoro ääni kieli
puhelin: luettelo numero koppi
puisto: penkki käytävä
pulla: pitko taikina
pullo: posti
pussi: lakana
putki: mies remontti
puu: talo tarha lusikka vene raja laji hiili kenkä pino liiteri seppä lattia työ
puuro: lautanen kattila
puutarha: tuoli letku juhla
pyyhe: teline
pyörä: tie matka retki lenkki teline tuoli kypärä kellari huolto
pähkinä: puu suklaa voi
päivä: kirja koti lehti uni kahvi peite työ retki vuoro hoito
pää: kaupunki ovi rooli ruoka katu voitto asema sääntö tie juhla lava avain
pöytä: tennis liina lamppu kalenteri seurue varaus
radio: asema mainos kanava juontaja
raha: pussi lahja laitos palkinto lipas
raja: vartija viiva joki
ranta: kallio sauna tie viiva tontti hiekka
rata: piha
ravintola: laiva päivä sali vaunu
reikä: leipä
reitti: opas valinta lento bussi
rengas: paine
resepti: kirja
retki: luistelu eväs kohde
riisi: puuro pelto
rivi: talo väli
rooli: peli hahmo
roska: pussi posti ruoka kori
rumpu: kapula setti
ruoka: lista kauppa pöytä ohje tunti sali öljy lusikka halu tauko
ruutu: paperi
ryhmä: kuva työ matka
sade: takki pilvi kuuro vesi päivä metsä sää viitta kausi mittari
saha: jauho
salaatti: kastike kulho pöytä
sali: bandy
sana: kirja ristikko leikki peli luokka valinta lista selitys
sarja: kuva
satama: kaupunki
sato: kausi
satu: kirja linna hahmo maa
sauna: ilta vuoro kiuas vihta mökki tonttu kamari tupa seura
seinä: kello kalenteri lamppu hylly paperi kiipeily
selkä: reppu kipu uinti ranka noja
seura: peli matka koira kunta talo
sieni: retki keitto piirakka kori metsä
siivous: päivä
silmä: lääkäri meikki kulma luomi pussi tippa lappu
sivu: tuote katu pöytä rooli tie ovi peili lause työ tasku
sohva: tyyny pöytä peruna
sukka: puikko
suklaa: kakku levy pala rasia maito patukka kastike muna konvehti jäätelö
suksi: voide
suku: nimi juhla kokous puu seura
sulka: pallo
sumu: valo verho
sunnuntai: aamu päivä kävely
suodatin: kahvi
suola: kurkku vesi pähkinä järvi
suu: vesi
sydän: talvi yö kesä ääni
sähkö: auto posti lasku katko kitara pyörä johto liesi kiuas vika verkko lukko
sää: tiedote kartta ennuste asema ilmiö
sääntö: kirja
taide: museo näyttely koulu
taito: luistelu lento
talo: yhtiö
talous: paperi lehti jäte
talvi: loma päivä takki kausi uinti rengas turkki urheilu puutarha kenkä uni pakkanen
tanssi: lattia lava kenkä kurssi koulu pari musiikki
tasku: lamppu kello raha kirja
tauko: jumppa huone
teatteri: lippu esitys lava kerho seurue matka
tee: kuppi pussi pannu lusikka kannu hetki sihti
tehdas: alue halli myymälä piippu työ
tehtävä: kirja lista
televisio: sarja mainos
teltta: retki
tennis: kenttä maila pallo kyynärpää
testi: tulos
tie: liikenne työ kartta sulku maksu
tieto: kone visa kilpailu
tietokone: peli
tiili: talo seinä
tili: ote
toimisto: tuoli työ tila
toive: lista uni
tomaatti: keitto kastike salaatti mehu
tonttu: lakki
tori: kahvi kauppa myyjä kahvila
torni: kello talo
tuli: tikku kärpänen vuori palo sija rokko
tulos: taulu lista
tunti: palkka viisari
tuoli: jumppa
tuote: merkki perhe
tuuli: lasi voima mylly takki viiri hattu
tyyny: liina
työ: paikka päivä kaveri matka maa kalu aika viikko pöytä huone vuoro lounas
tähti: taivas sumu merkki
uni: lelu lääke
urheilu: kenttä seura halli kassi auto lehti kenkä laji kello
uuni: peruna vuoka lohi makkara luukku pelti
vaate: kaappi kauppa koko
vaha: kangas liitu kynttilä
valo: kuva pylväs merkki vuosi kuvaaja taulu
varjo: teatteri kuva
vene: retki laituri satama vaja matka kerho moottori paikka
verkko: kauppa sivu kalvo lehti kurssi pankki
vesi: putki pullo lasi sade väri pisara mittari kasvi puisto keitin lintu torni pallo ämpäri hiihto
viikko: raha lehti
viiva: koodi
villa: sukka paita lanka huopa myssy lapanen pipo
viulu: konsertti tunti kotelo
voi: leipä paperi
voima: laji
vuori: kiipeily maisema
vuoro: kausi työ
vuosi: päivä juhla
väli: aika tunti päivä pala matka seinä ovi lasku vaihe
väri: kynä liitu sävy
yhtiö: kokous
ystävä: piiri kirja pari
yö: juna kerho vuoro lamppu paita pakkanen uni perhonen elämä bussi lento
ääni: kirja levy raita merkki oikeus
öljy: väri lamppu
`;

/** Kaikki hyväksytyt parit [alkuosa, loppuosa]. */
export const YHDYSSANAT: ReadonlyArray<readonly [string, string]> = RAAKA.trim()
  .split("\n")
  .flatMap((rivi) => {
    const [alku, loput] = rivi.split(":");
    return loput
      .trim()
      .split(/\s+/)
      .map((loppu) => [alku.trim(), loppu] as const);
  });

const PARIT: ReadonlySet<string> = new Set(YHDYSSANAT.map(([a, b]) => `${a}|${b}`));

/** Muodostavatko a ja b tässä järjestyksessä sanaston yhdyssanan (a + b)? */
export const yhdyssana = (a: string, b: string): boolean => PARIT.has(`${a}|${b}`);

/** Kaikki sanaston sanat (alku- ja loppuosat). Ruudukon jokaisen ruudun on oltava tässä joukossa. */
export const SANAT: ReadonlySet<string> = new Set(YHDYSSANAT.flatMap(([a, b]) => [a, b]));
