// Päivän tiedon ennakkohaku (Heikki 27.12.2026): sivun oma pieni skripti pyytää /api/visasivu/paiva-vastauksen heti ensimmäisen
// piirron jälkeen, kun kysymys on jo näkyvissä. Hitaalla yhteydellä tieto on silloin valmiina, kun React herää, eikä haku ala
// vasta siitä. JaettuLohko lukee lupauksen; jos sitä ei ole (siirtymä sivulta toiselle) tai päivä on vaihtunut, se hakee itse.
import type { Paiva3 } from "./tyypit";

export type Ennakkohaku = { iso: string; lupaus: Promise<Paiva3 | null> };
declare global { interface Window { __v3paiva?: Ennakkohaku } }

export const PAIVA_OSOITE = "/api/visasivu/paiva?pv=";

export const ENNAKKOHAKU = `requestAnimationFrame(function(){setTimeout(function(){try{var i=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Helsinki",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());window.__v3paiva={iso:i,lupaus:fetch("${PAIVA_OSOITE}"+i,{priority:"low"}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}}catch(e){}},0)})`;
