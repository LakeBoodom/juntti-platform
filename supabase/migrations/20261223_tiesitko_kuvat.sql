-- Etusivun Tiesitkö?: Temppeliaukion kuva paljasti vastauksen ja viirupöllökysymyksessä oli lapinpöllö (Heikki 23.12.2026).
-- Ajetaan vasta, kun kuvat ovat tuotannossa.
update public.etusivu_koukut set kuva = '/20/koukut/temppeliaukio.webp', kuva_pos = null where question_id = '054ef477-018f-4d70-b5cb-55c417898c96';
update public.etusivu_koukut set kuva = '/20/koukut/viirupollo.webp', kuva_pos = null where question_id = 'af8c58c3-0714-426e-a395-d069630c6a98';
