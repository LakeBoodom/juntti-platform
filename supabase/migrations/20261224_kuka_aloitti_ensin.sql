-- Heikin palaute Vaalit-kokoelmasta 24.12.2026. Ajettu tuotantokantaan samana päivänä.
-- 1) Kumpi?: aikamuoto oli väärä entisistä kansanedustajista ("on ollut kansanedustajana pidempään").
-- 2) Järjestä: otsikko kertoo, mitä aikaa järjestys koskee.
update public.fact_attribute_defs
set kumpi_kysymys = 'Kummalla on enemmän vuosia [kansanedustajana]?',
    kumpi_kysymys_kaanteinen = 'Kummalla on vähemmän vuosia [kansanedustajana]?'
where attr_key = 'mp_years';

update public.fact_attribute_defs set jarjesta_title = 'Pääministerit: kuka aloitti ensin?' where attr_key = 'pm_start';
update public.fact_attribute_defs set jarjesta_title = 'Presidentit: kuka aloitti ensin?'  where attr_key = 'pres_start';
