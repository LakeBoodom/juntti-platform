// KAHVISUDOKUN MOOTTORI (Heikki 31.12.2026; paketin moottori.js sellaisenaan). Samasta koosta, tasosta ja siemenestä syntyy
// aina sama tehtävä, selaimessa ja palvelimella. Jokainen tehtävä ratkeaa päättelemällä ja sillä on yksi ratkaisu.
// ÄLÄ MUUTA asetuksia, arvontaa tai laskujärjestystä ilman uutta versionumeroa: päivän tehtävä ja jaetut linkit syntyvät
// siemenestä, ja pienikin muutos vaihtaisi ne toisiksi. Tarkistus: node scripts/run-ts.cjs scripts/kahvisudoku-moottori.ts
/* eslint-disable */
// @ts-nocheck — alkuperäinen koodi tarkoituksella muuttumattomana; julkinen rajapinta on tyypitetty tiedostossa peli.ts.

export const MOOTTORIN_VERSIO = 1;

const SUD={6:{helppo:18,keski:14,vaikea:10},9:{helppo:38,keski:30,vaikea:24}};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const sh=(a,R)=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const geoC={};
function geo(N){if(geoC[N])return geoC[N];const br=N===9?3:2,bc=3,per=N/bc,box=i=>((i/N|0)/br|0)*per+((i%N)/bc|0),units=[];
  for(let k=0;k<N;k++){units.push({k:'r',i:k,cells:[...Array(N)].map((_,c)=>k*N+c)});units.push({k:'c',i:k,cells:[...Array(N)].map((_,r)=>r*N+k)});units.push({k:'b',i:k,cells:[...Array(N*N).keys()].filter(i=>box(i)===k)})}
  const peers=[...Array(N*N)].map((_,i)=>[...new Set(units.filter(u=>u.cells.includes(i)).flatMap(u=>u.cells))].filter(j=>j!==i));
  return geoC[N]={N,br,bc,box,units,peers,full:(1<<N)-1}}
const bits=m=>{let c=0;for(;m;m&=m-1)c++;return c},low=m=>32-Math.clz32(m&-m);
function cands(G,g,el){return g.map((v,i)=>{if(v)return 0;let m=G.full;for(const p of G.peers[i])if(g[p])m&=~(1<<g[p]-1);return el?m&~el[i]:m})}
function fill(G,R){const g=Array(G.N*G.N).fill(0);(function go(){const c=cands(G,g);let b=-1,bn=99;for(let i=0;i<g.length;i++)if(!g[i]){const n=bits(c[i]);if(n<bn){bn=n;b=i}}
  if(b<0)return true;if(!bn)return false;for(const d of sh([...Array(G.N)].map((_,k)=>k+1).filter(d=>c[b]>>d-1&1),R)){g[b]=d;if(go())return true}g[b]=0;return false})();return g}
// Ihmisen päättely: ainoa ehdokas, ainoa paikka, ja vaikealla tasolla lukitut ehdokkaat ja parit.
// one=true palauttaa vain seuraavan askeleen (vihje).
function logic(G,g0,adv,one){const g=g0.slice(),n=g.length,el=Array(n).fill(0),why=Array(n).fill(null);let used=0;
  for(;;){const c=cands(G,g,el);let f=null;
    for(let i=0;i<n&&!f;i++)if(!g[i]){if(!c[i])return{bad:true};if(!(c[i]&c[i]-1))f={t:'naked',cell:i,d:low(c[i]),why:why[i]}}
    if(!f)outer:for(const u of G.units)for(let d=1;d<=G.N;d++){if(u.cells.some(i=>g[i]===d))continue;const w=u.cells.filter(i=>c[i]>>d-1&1);if(!w.length)return{bad:true};
      if(w.length===1){f={t:'hidden',cell:w[0],d,u,why:u.cells.map(i=>why[i]).find(x=>x&&(x.ds>>d-1&1))||null};break outer}}
    if(f){if(one)return f;g[f.cell]=f.d;continue}
    if(g.every(Boolean))return{solved:true,used,g};
    if(!adv)return{solved:false,used};
    let ch=false;const kill=(i,m,r)=>{if(c[i]&m){el[i]|=m;why[i]={...(why[i]||r),ds:(why[i]?why[i].ds:0)|c[i]&m};c[i]&=~m;ch=true}};
    for(const u of G.units)for(let d=1;d<=G.N;d++){const m=1<<d-1,w=u.cells.filter(i=>c[i]&m);if(w.length<2)continue;
      for(const v of G.units){if((u.k==='b')===(v.k==='b'))continue;if(w.every(i=>v.cells.includes(i)))for(const i of v.cells)if(!u.cells.includes(i))kill(i,m,{t:'lock',d})}}
    if(!ch)for(const u of G.units){const w=u.cells.filter(i=>bits(c[i])===2);for(let a=0;a<w.length;a++)for(let b=a+1;b<w.length;b++)if(c[w[a]]===c[w[b]]){const m=c[w[a]];for(const i of u.cells)if(i!==w[a]&&i!==w[b])kill(i,m,{t:'pair',m})}}
    if(!ch)return{solved:false,used};used++}}
function make(N,level,seed){const G=geo(N),adv=level==='vaikea',target=SUD[N][level];let best=null;
  for(let k=0;k<(adv&&N===9?10:1);k++){const R=rng(seed+k*7919),sol=fill(G,R),g=sol.slice();let left=g.length;
    for(const i of sh([...g.keys()],R)){if(left<=target)break;const v=g[i];g[i]=0;if(logic(G,g,adv).solved)left--;else g[i]=v}
    const r=logic(G,g,adv);best={N,G,sol,given:g,used:r.used,left};if(!adv||N!==9||r.used)break}
  return best}
export { geo, bits, logic, make };
