// "KAKSI TOTTA, YKSI TARUA": KAKSI LISÄKYSYMYSTÄ PER HENKILÖ (Cowork 12.12.2026, lähteet dokumentissa
// HENKILOHAASTE_KAKSI_TOTTA_LISAKYSYMYKSET_2026_12_12.md). Kysymys 1 on pilotin oma (vaitteet.ts).
// Samat kolme ehtoa kuin pilotissa, ja lisäksi saman henkilön kysymykset eivät saa paljastaa toisiaan.
// Kun väite tai oikaisu kertoo tilaston arvon, mittari on lueteltu poisMittareissa (ei Järjestään eikä Kumpi?-pareihin).
// Coworkin teksteistä poikkeavat rivit on merkitty (CC 13.12.2026). Heikki hyväksyi väitteet 13.12.2026. Vain palvelimella.
import type { KaksiVaite } from "./tyypit";

export const LISAT: Record<string, { kysymykset: [KaksiVaite, KaksiVaite]; poisMittarit?: string[] }> = {
  "teemu-selanne": {
    kysymykset: [
      { taru: { teksti: "Selänne teki NHL-urallaan yli 900 maalia.", oikaisu: "Selänne teki NHL:ssä 684 maalia." },
        todet: ["Selänteen pelinumero 8 oli ensimmäinen, jonka Anaheim Ducks jäädytti.", "Selänne pelasi NHL:ssä 1 451 runkosarjaottelua."] },
      { taru: { teksti: "Selänne pelasi NHL:ssä 25 kautta.", oikaisu: "Selänne pelasi NHL:ssä 21 kautta." },
        todet: ["Selänteen lempinimi Pohjois-Amerikassa oli Finnish Flash.", "Selänne pelasi NHL:ssä myös San Jose Sharksissa ja Colorado Avalanchessa."] },
    ],
    poisMittarit: ["nhl_goals", "nhl_games"],
  },
  /* 2. kysymys: 1. totta lyhennetty, oikaisun kieli korjattu. */
  "saku-koivu": {
    kysymykset: [
      { taru: { teksti: "Koivu varattiin NHL:ään toisella kierroksella vuonna 1993.", oikaisu: "Koivu varattiin ensimmäisellä kierroksella." },
        todet: ["Koivu sai NHL:n King Clancy -palkinnon vuonna 2007.", "Koivun säätiö keräsi rahaa Montrealin ensimmäiseen PET/CT-kuvantamislaitteeseen."] },
      { taru: { teksti: "Montreal Canadiens on jäädyttänyt Koivun pelinumeron 11.", oikaisu: "Numeroa ei ole jäädytetty. Koivun jälkeen sillä on pelannut muun muassa Brendan Gallagher." },
        todet: ["Montrealin yleisö osoitti Koivulle seisten suosiota kahdeksan minuuttia huhtikuussa 2002.", "Koivu pelasi NHL-työsulun aikana kaudella 2004–05 TPS:ssä."] },
    ],
  },
  /* 2. kysymys: "seurahistorian paras" pois, koska seurassa on yhä pelaavia puolustajia, jotka voivat ohittaa luvun. */
  "jere-lehtinen": {
    kysymykset: [
      { taru: { teksti: "Lehtinen pelasi NHL:ssä yli 1 200 runkosarjaottelua.", oikaisu: "Lehtinen pelasi NHL:ssä 875 runkosarjaottelua." },
        todet: ["Dallas Stars jäädytti Lehtisen pelinumeron 26 vuonna 2017.", "Lehtinen aloitti pääsarjauransa kotikaupunkinsa Kiekko-Espoossa."] },
      { taru: { teksti: "Lehtinen palasi NHL-uransa jälkeen pelaamaan vielä SM-liigaa.", oikaisu: "Lehtinen lopetti peliuransa Dallasissa kauden 2009–10 jälkeen." },
        todet: ["Lehtinen valittiin kahdesti NHL:n All Star -otteluun.", "Lehtisen plus-miinus-saldo NHL-uralla oli +176."] },
    ],
    poisMittarit: ["nhl_games"],
  },
  "ville-peltonen": {
    kysymykset: [
      { taru: { teksti: "Peltonen pelasi Ruotsissa Djurgårdenissa.", oikaisu: "Peltosen ruotsalaisseura oli Frölunda." },
        todet: ["Peltonen pelasi KHL:ssä Dinamo Minskin kapteenina.", "Peltosen isä Esa Peltonen on valittu IIHF:n Hall of Fameen."] },
      { taru: { teksti: "Peltonen pelasi NHL:ssä yli 600 runkosarjaottelua.", oikaisu: "Peltonen pelasi NHL:ssä 382 runkosarjaottelua." },
        todet: ["Peltonen valittiin IIHF:n Hall of Fameen vuonna 2016.", "Peltonen pelasi NHL:ssä myös Florida Panthersissa."] },
    ],
    poisMittarit: ["nhl_games"],
  },
  "timo-jutila": {
    kysymykset: [
      { taru: { teksti: "Jutilan maajoukkuepaita nostettiin Helsingin jäähallin kattoon.", oikaisu: "Paita nostettiin Tampereen Hakametsän jäähallin kattoon." },
        todet: ["Tappara on jäädyttänyt Jutilan pelinumeron 7.", "Jutilan veli Markku Jutila on myös entinen jääkiekkoilija."] },
      { taru: { teksti: "Jutila varattiin NHL:ään ensimmäisellä kierroksella.", oikaisu: "Jutila varattiin neljännellä kierroksella, sijalla 68." },
        todet: ["Jutila tunnetaan MTV:n Hockey Night -ohjelmasta Mika Saukkosen parina.", "Jutila päätti peliuransa Tapparassa vuonna 1999."] },
    ],
  },
  /* 1. kysymys: vuodet 2003–2020 pois, koska Wikipedia kertoo omistuksen jatkuneen. */
  "sami-kapanen": {
    kysymykset: [
      { taru: { teksti: "Kapanen varattiin NHL:ään toisella kierroksella.", oikaisu: "Kapanen varattiin neljännellä kierroksella, sijalla 87." },
        todet: ["Kapanen voitti MM-kultaa vuonna 1995.", "Kapanen on ollut myös KalPan omistaja."] },
      { taru: { teksti: "Kapanen keräsi NHL:ssä yli 700 pistettä.", oikaisu: "Kapanen keräsi NHL:ssä 458 pistettä." },
        todet: ["Kapanen pelasi tammikuussa 2013 samassa SM-liigaottelussa poikansa Kasperin kanssa.", "Kapanen pelasi NHL:ssä myös Philadelphia Flyersissa."] },
    ],
    poisMittarit: ["nhl_points"],
  },
  "mikko-koivu": {
    kysymykset: [
      { taru: { teksti: "Koivu pelasi NHL:ssä yli 1 300 runkosarjaottelua.", oikaisu: "Koivu pelasi NHL:ssä 1 035 runkosarjaottelua." },
        todet: ["Koivu oli Leijonien kapteeni, kun Suomi voitti MM-kultaa 2011.", "Koivu voitti olympiapronssia Vancouverissa 2010."] },
      { taru: { teksti: "Koivu teki NHL:ssä yli 400 maalia.", oikaisu: "Koivu teki NHL:ssä 206 maalia." },
        todet: ["Koivu valittiin NHL:n All Star -otteluun 2012, mutta loukkaantuminen esti pelaamisen.", "Koivu oli Suomen kapteeni World Cupissa 2016."] },
    ],
    poisMittarit: ["nhl_games", "nhl_goals"],
  },
  "aleksander-barkov": {
    kysymykset: [
      { taru: { teksti: "Barkov voitti Hart-palkinnon NHL:n arvokkaimpana pelaajana vuonna 2024.", oikaisu: "Barkov ei ole voittanut Hart-palkintoa." },
        todet: ["Barkov voitti Lady Byng -palkinnon herrasmiesmäisimpänä pelaajana vuonna 2019.", "Barkov sai King Clancy -palkinnon vuonna 2025."] },
      { taru: { teksti: "Barkov pelasi kaudella 2025–26 jokaisessa Floridan ottelussa.", oikaisu: "Barkov jätti koko kauden 2025–26 väliin polvivamman vuoksi." },
        todet: ["Barkov on pelannut NHL-uransa pelinumerolla 16.", "Barkovin olympiaturnaus Sotšissa 2014 päättyi loukkaantumiseen."] },
    ],
  },
  "mikko-rantanen": {
    kysymykset: [
      { taru: { teksti: "Rantasen NHL-kauden piste-ennätys on 130 pistettä.", oikaisu: "Rantasen ennätys on 105 pistettä." },
        todet: ["Rantanen varattiin NHL:ään kymmenentenä vuonna 2015.", "Rantasen pituus on 193 senttimetriä."] },
      { taru: { teksti: "Rantanen teki ensimmäisen NHL-maalinsa debyyttiottelussaan.", oikaisu: "Ensimmäinen maali syntyi vasta marraskuussa 2016." },
        todet: ["Rantanen oli Leijonien varakapteeni Milanon olympialaisissa 2026.", "Rantanen debytoi NHL:ssä 18-vuotiaana lokakuussa 2015."] },
    ],
  },
  /* 2. kysymys: tarussa "toisella kaudellaan" (oli neljännellä). 1. kysymyksen viiden maalin ottelu marraskuussa 2018
     on kolmannelta kaudelta, joten se olisi paljastanut tarun. */
  "patrik-laine": {
    kysymykset: [
      { taru: { teksti: "Laine voitti Calder-palkinnon vuoden tulokkaana 2017.", oikaisu: "Laine oli äänestyksessä toinen. Palkinnon voitti Auston Matthews." },
        todet: ["Laine voitti Tapparan kanssa Suomen mestaruuden 2016.", "Laine teki viisi maalia yhdessä NHL-ottelussa marraskuussa 2018."] },
      { taru: { teksti: "Laine teki ensimmäisen NHL-hattutemppunsa vasta toisella kaudellaan.", oikaisu: "Ensimmäinen hattutemppu syntyi jo hänen neljännessä NHL-ottelussaan." },
        todet: ["Laine siirtyi kaupassa Montreal Canadiensiin elokuussa 2024.", "Laine pelasi NHL:n All Star -ottelussa 2017."] },
    ],
  },
  /* Kieli: tulokaskausi ilman vierekkäisiä lukuja, vajaalla → alivoimamaaleja. */
  "sebastian-aho": {
    kysymykset: [
      { taru: { teksti: "Aho varattiin NHL:ään samana vuonna kuin Patrik Laine.", oikaisu: "Aho varattiin 2015 ja Laine vuotta myöhemmin." },
        todet: ["Aho teki NHL-tulokaskaudellaan 24 maalia.", "Aho teki kaudella 2018–19 pisteen 12 ensimmäisessä ottelussa, mikä oli seuraennätys."] },
      { taru: { teksti: "Aho on tehnyt yhdellä NHL-kaudella yli 100 pistettä.", oikaisu: "Ahon ennätys on 89 pistettä kaudelta 2023–24." },
        todet: ["Aho on tehnyt eniten alivoimamaaleja Carolinan seurahistoriassa.", "Aho voitti olympiapronssia Milanossa 2026."] },
    ],
  },
  "miro-heiskanen": {
    kysymykset: [
      { taru: { teksti: "Heiskanen solmi Dallasin kanssa 12-vuotisen jatkosopimuksen vuonna 2021.", oikaisu: "Sopimus oli kahdeksanvuotinen." },
        todet: ["Heiskanen pelasi olympialaisissa jo 18-vuotiaana Pyeongchangissa 2018.", "Heiskanen valittiin NHL:n All Star -otteluun jo tulokaskaudellaan."] },
      { taru: { teksti: "Heiskanen debytoi NHL:ssä 17-vuotiaana.", oikaisu: "Heiskanen debytoi lokakuussa 2018, 19-vuotiaana." },
        todet: ["Heiskanen on pelannut Dallasissa pelinumerolla 4.", "Heiskanen voitti olympiapronssia Milanossa 2026."] },
    ],
  },
  "mikael-granlund": {
    kysymykset: [
      { taru: { teksti: "Granlund debytoi SM-liigassa Ilveksessä.", oikaisu: "Granlund debytoi Kärpissä 17-vuotissyntymäpäivänään." },
        todet: ["Granlund oli Suomen kapteeni Milanon olympialaisissa 2026.", "Granlund syötti Sakari Manniselle Suomen MM-kultamaalin jatkoajalla 2022."] },
      { taru: { teksti: "Granlund voitti Sotšissa olympiahopeaa.", oikaisu: "Suomi voitti Sotšissa pronssia." },
        todet: ["Granlund valittiin Sotšin 2014 olympiaturnauksen All Star -joukkueeseen.", "Granlund on pelannut NHL:ssä myös Nashvillessä ja San Josessa."] },
    ],
  },
  "teuvo-teravainen": {
    kysymykset: [
      { taru: { teksti: "Teräväinen voitti olympiapronssia Sotšissa 2014.", oikaisu: "Teräväisen olympiapronssi tuli Milanossa 2026." },
        todet: ["Teräväisen lempinimi on Turbo.", "Teräväinen on pelannut NHL:ssä pelinumerolla 86."] },
      { taru: { teksti: "Teräväisen isä on entinen NHL-pelaaja.", oikaisu: "Teräväisen isä on hammaslääkäri." },
        todet: ["Teräväinen keräsi vuoden 2018 MM-kisoissa 14 pistettä kahdeksassa ottelussa.", "Teräväisen sisko Satu on pelannut Suomen alle 18-vuotiaiden naisten maajoukkueessa."] },
    ],
  },
  "marko-anttila": {
    kysymykset: [
      { taru: { teksti: "Anttila pelasi NHL:ssä yhden kauden.", oikaisu: "Anttila ei pelannut NHL:ssä, koska sieltä ei tullut sopimustarjousta." },
        todet: ["Anttila oli Leijonien kapteeni MM-kisoissa 2019.", "Anttila teki MM-välierän 2019 ainoan maalin."] },
      { taru: { teksti: "Anttila pelasi Ruotsissa Färjestadissa.", oikaisu: "Anttilan ruotsalaisseura oli Örebro HK." },
        todet: ["Anttila pelasi KHL:ssä Jokereissa kuusi kautta.", "Anttila voitti Ilveksen A-junioreissa Suomen mestaruuden 2005."] },
    ],
  },
  "jesse-puljujarvi": {
    kysymykset: [
      { taru: { teksti: "Puljujärvi oli Suomen kapteeni nuorten MM-kisoissa 2016.", oikaisu: "Kapteeni oli Mikko Rantanen." },
        todet: ["Puljujärvi valittiin nuorten MM-kisojen 2016 arvokkaimmaksi pelaajaksi.", "Puljujärvi pelasi NHL:ssä myös Carolina Hurricanesissa."] },
      { taru: { teksti: "Puljujärvi pelasi nuorten MM-kisoissa vain kerran.", oikaisu: "Puljujärvi pelasi nuorten MM-kisoissa jo 16-vuotiaana vuonna 2015." },
        todet: ["Puljujärvi pelasi lainalla Mestiksessä Kajaanin Hokissa ja voitti pronssia.", "Puljujärven pituus on 193 senttimetriä."] },
    ],
  },
  /* 2. kysymys: Mestarien liiga → jääkiekon Mestarien liiga (muuten luetaan jalkapalloksi). */
  "sami-vatanen": {
    kysymykset: [
      { taru: { teksti: "Vatanen pelasi ensimmäiset aikuisten MM-kisansa vasta 2022.", oikaisu: "Vatanen pelasi MM-kisoissa jo 2010, 18-vuotiaana." },
        todet: ["Vatanen pelasi NHL:ssä myös Carolina Hurricanesissa ja Dallas Starsissa.", "Vatanen oli vuoden 2010 KHL-varaustilaisuudessa korkeimmalle varattu suomalainen."] },
      { taru: { teksti: "Vatanen oli Leijonien kapteeni Pekingin olympiakultajoukkueessa.", oikaisu: "Kapteeni oli Valtteri Filppula." },
        todet: ["Vatanen on 178 senttimetriä pitkä.", "Vatanen voitti jääkiekon Mestarien liigan kaudella 2023–24."] },
    ],
  },
};
