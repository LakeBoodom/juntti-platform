-- KAHVITAUKO-TESTIYMPÄRISTÖ: lataa tuotannosta luetut luonnokset (tuotannon_luonnokset_3pv.json) testikantaan.
-- Ajo: psql ... -v data="$(cat tuotannon_luonnokset_3pv.json)" -f 03_lataa_luonnokset.sql
begin;
insert into public.quizzes (id, title, slug, custom_slug, platform, category, difficulty, status, site_id, hero_image, image_url, collection)
  select id, title, slug, custom_slug, platform, category, difficulty, status, site_id, hero_image, image_url, collection
  from jsonb_populate_recordset(null::public.quizzes, (:'data')::jsonb->'q') on conflict (id) do nothing;
insert into public.questions (id, quiz_id, sort_order, question_text, answers, explanation)
  select id, quiz_id, sort_order, question_text, answers, explanation
  from jsonb_populate_recordset(null::public.questions, (:'data')::jsonb->'kys') on conflict (id) do nothing;
delete from public.paivan_visa_paivat where pvm in (select (x->>'pvm')::date from jsonb_array_elements((:'data')::jsonb->'p') x);
insert into public.paivan_visa_paivat (pvm, tila, juhla, kansi, loppi, hyvaksyja)
  select pvm, tila, juhla, kansi, loppi, hyvaksyja from jsonb_populate_recordset(null::public.paivan_visa_paivat, (:'data')::jsonb->'p');
insert into public.paivan_visa_kysymykset (pvm, nro, juonto, teksti, kuva, kuva_alt, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi, jatko, tekija, paikka, lahde_tyyppi, lahde_url, aihe, kuva_oikeus, peli, tila, quiz_id, question_id)
  select pvm, nro, juonto, teksti, kuva, kuva_alt, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi, jatko, tekija, paikka, lahde_tyyppi, lahde_url, aihe, kuva_oikeus, peli, tila, quiz_id, question_id
  from jsonb_populate_recordset(null::public.paivan_visa_kysymykset, (:'data')::jsonb->'k');
commit;
