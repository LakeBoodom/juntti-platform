-- KAHVITAUKO 1.1 — pilotin tietomallin palautus (kumoaa 20261219_kahvitauko_pilotti.sql:n).
-- Päivän visa 2.0:n taulut, rivit, funktiot ja triggerit jäävät ennalleen. Poistuu vain pilotin oma lisäys.
-- HUOM: poistaa painostunnisteet, lukitukset, korvausten estot, kytkimet, ajolokin, ehdotukset ja tapahtumalokin.
-- Ota ennen ajoa varmuuskopio: select * from kahvitauko_ajot / kahvitauko_ehdotukset / kahvitauko_tapahtumat.

begin;
drop function if exists public.kt_vie_ehdotus(uuid, text);
drop function if exists public.kahvitauko_kirjaa_varapainos(date, date);
drop function if exists public.kahvitauko_julkinen_kytkin(text);
drop table if exists public.kahvitauko_tapahtumat;
drop table if exists public.kahvitauko_ehdotukset;
drop table if exists public.kahvitauko_ajot;
drop table if exists public.kahvitauko_kytkimet;

drop trigger if exists kt_kysymykset_lukitus on public.paivan_visa_kysymykset;
drop function if exists public.kt_kysymykset_lukitus();
alter table public.paivan_visa_kysymykset drop column if exists lukittu;

drop trigger if exists kt_paivat_kohdistus on public.paivan_visa_paivat;
drop function if exists public.kt_paivat_kohdistus();
drop function if exists public.kt_kohdistuksen_virheet(jsonb);
-- kansi.kohdistus-avain jää kansi-jsonbiin vaarattomana (2.0:n validaattori ja sivu ohittavat sen).

drop trigger if exists kt_paivat_painos on public.paivan_visa_paivat;
drop function if exists public.kt_paivat_painos();
drop index if exists public.paivan_visa_paivat_painos_uniq;
alter table public.paivan_visa_paivat drop column if exists painos, drop column if exists korvaukset_estetty;
commit;
