-- Visasivu 2.0: 1. kysymys kertoo visan pääkuvan aiheesta (Heikki 22.12.2026).
-- Korvatut kysymykset (ei viittauksia megavisoihin, paketteihin, Kumpi?-peleihin eikä vastauksiin):
--  Helsinki 9d780560: Millä nimellä Helsingin Mannerheimintien eteläpää tunnettiin ennen nykyistä nimeään?
--    Heikinkatu* | Kuninkaankatu | Bulevardi | Aleksanterinkatu (taso 3). Selitys: Mannerheimintien eteläpää oli aiemmin Heikinkatu (Henriksgatan),
--    ja pohjoisempi osuus tunnettiin Turuntienä. Osuudet yhdistettiin Mannerheimintieksi kesäkuussa 1942 ylipäällikön merkkipäivän kunniaksi.
--  Espoo 62aae1c6: Kenen luvalla Espoon Otaniemessä saa käyttää teekkarilakkia talvikaudella?
--    Teekkarineuvosto | Aalto-yliopiston rehtoraatti | Polyteknikkojen Raittiusseura | Teekkarijaosto* (taso 5). Selitys: Teekkarilakkia saa käyttää
--    vapaasti toukokuun alusta syyskuun loppuun. Talvikauden luvat myöntää ylioppilaskunta AYY:n Teekkarijaosto esimerkiksi edustustilaisuuksiin tai häihin.
begin;
update public.questions set sort_order = sort_order + 1 where quiz_id = '6319aafc-52ac-4927-8649-08c9686fc547' and sort_order < 8;
update public.questions set sort_order = 0, taso = 1,
  question_text = 'Mitä Helsingin Uspenskin katedraalin 13 kupolia symboloivat?',
  answers = '[{"text":"Suomen hiippakuntia","is_correct":false},{"text":"Kristusta ja apostoleja","is_correct":true},{"text":"Venäjän keisareita","is_correct":false},{"text":"Vuoden juhlapyhiä","is_correct":false}]',
  explanation = 'Suuri keskuskupoli kuvaa Kristusta ja kaksitoista pienempää apostoleja. Vuonna 1868 valmistuneeseen katedraaliin käytettiin tiiliä Ahvenanmaan tuhoutuneesta Bomarsundin linnoituksesta.'
where id = '9d780560-5cb2-431b-9031-1e07d54c50f6';
update public.questions set sort_order = sort_order + 1 where quiz_id = '01be3477-a2f1-4acd-bce4-7d6205b0e5a0' and sort_order < 9;
update public.questions set sort_order = 0, taso = 1,
  question_text = 'Keiden omaksi taloksi Espoon Otaniemen Dipoli rakennettiin 1960-luvulla?',
  answers = '[{"text":"Taiteilijoiden","is_correct":false},{"text":"Merenkulkijoiden","is_correct":false},{"text":"Teekkarien","is_correct":true},{"text":"Elokuvantekijöiden","is_correct":false}]',
  explanation = 'Reima Pietilän ja Raili Paatelaisen suunnittelema Dipoli valmistui vuonna 1966 Teknillisen korkeakoulun ylioppilaskunnan taloksi. Nykyään se on Aalto-yliopiston käytössä.'
where id = '62aae1c6-9759-4f56-a9c1-3b8f55669a4e';
-- Vain järjestys vaihtuu: Kouvola (veturi → Savon rata), suurpedot (ilves), kirjallisuus (Waltari → Sinuhe).
update public.questions set sort_order = 2 where id = '03be6683-7051-4f8d-a0d5-e787f69fbe84';
update public.questions set sort_order = 0 where id = 'cff946f5-a0b6-4d41-b067-87f7aafb6ad5';
update public.questions set sort_order = 1 where id = '9cbc6616-06ce-47b0-9c9d-f08f30ce0fff';
update public.questions set sort_order = 0 where id = '246c7e14-b6d7-424b-8a71-33cd55e99f18';
update public.questions set sort_order = 3 where id = 'e645338d-9151-4fee-9632-94e06fbef0fe';
update public.questions set sort_order = 0 where id = 'f412ae04-40f2-4583-ae08-3b241ba29d13';
commit;
