// NAAPURIPULMAN MOOTTORI (Kerrostalokyttääjä, Heikki 22.12.2026; prototyypin "Mökkirauha-moottori" sellaisenaan).
// Samasta tasosta ja siemenestä syntyy aina sama tehtävä, selaimessa ja palvelimella. Puhdas moduuli: ei piirtoa, ei
// tekstejä, ei kantaa, joten kesän Mökkirauha käyttää samaa moottoria omalla piirrollaan.
// Sanasto: lake = alue, jonka viereen rakennetaan (kaupungissa piha, mökillä järvi), tree = näkymän katkaiseva puu,
// rock = tukittu ruutu, joka ei katkaise näkymää (auto, kivikko), cand[l] = alueen l vapaat paikat, see[i] = ruudusta i
// näkyvät ruudut, sol[l] = ainoa ratkaisu.
// ÄLÄ MUUTA asetuksia, arvontaa tai laskujärjestystä ilman uutta versionumeroa: päivän tehtävä ja jaetut linkit syntyvät
// siemenestä, ja pienikin muutos vaihtaisi ne toisiksi. Tarkistus: node scripts/run-ts.cjs scripts/kerrostalo-moottori.ts
/* eslint-disable */
// @ts-nocheck — alkuperäinen koodi tarkoituksella muuttumattomana; julkinen rajapinta on tyypitetty tiedostossa peli.ts.

export const MOOTTORIN_VERSIO = 1;

export const LEVELS={
 helppo:{n:5,lakes:[3,4],trees:[4,6],rocks:4,min:0,max:2},
 keski:{n:6,lakes:[5,5],trees:[5,8],rocks:5,min:2,max:6},
 vaikea:{n:7,lakes:[6,7],trees:[6,10],rocks:7,min:7,max:14}};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const D=[[-1,0],[0,1],[1,0],[0,-1]];
export const nb=(n,i)=>D.map(([a,b])=>[(i/n|0)+a,i%n+b]).filter(([r,c])=>r>=0&&c>=0&&r<n&&c<n).map(([r,c])=>r*n+c);
// Solut, jotka näkyvät paikasta i: puu katkaisee näkymän, vesi ja kivikko eivät.
export function rays(n,tree,i){return D.map(([a,b])=>{const o=[];let r=(i/n|0)+a,c=i%n+b;while(r>=0&&c>=0&&r<n&&c<n&&!tree[r*n+c]){o.push(r*n+c);r+=a;c+=b}return o})}
export function solutions(cand,see,limit){const out=[];(function go(left,chosen){
  if(out.length>=limit)return;if(!left.length){out.push(chosen);return}
  let b=0;left.forEach((l,k)=>{if(l.c.length<left[b].c.length)b=k});
  const L=left[b],rest=left.filter((_,k)=>k!==b);
  for(const x of L.c){const nx=rest.map(l=>({id:l.id,c:l.c.filter(y=>!see[x].has(y))}));if(nx.every(l=>l.c.length))go(nx,[...chosen,[L.id,x]])}
 })(cand.map((c,id)=>({id,c})),[]);return out}
// Yksi ihmisen päättelyaskel. cand = järvien vapaat paikat, placed = jo rakennetut.
export function step(cand,see,placed){
  for(let l=0;l<cand.length;l++)if(placed[l]==null&&cand[l].length===1)return{t:'place',lake:l,cell:cand[l][0]};
  for(let l=0;l<cand.length;l++)if(placed[l]==null)for(const x of cand[l])for(let m=0;m<cand.length;m++)
    if(m!==l&&placed[m]==null&&cand[m].every(y=>see[x].has(y)))return{t:'block',lake:l,cell:x,other:m};
  for(let l=0;l<cand.length;l++)if(placed[l]==null)for(const x of cand[l]){
    let c=cand.map((q,m)=>m===l?[x]:q.filter(y=>!see[x].has(y))),done=new Set([l]),bad=false,go=true;
    while(go&&!bad){go=false;for(let m=0;m<c.length;m++){if(placed[m]!=null)continue;if(!c[m].length){bad=true;break}
      if(c[m].length===1&&!done.has(m)){done.add(m);go=true;const y=c[m][0];c=c.map((q,k)=>k===m?q:q.filter(z=>!see[y].has(z)))}}}
    if(bad)return{t:'chain',lake:l,cell:x}}
  return null}
export function grade(cand,see){let c=cand.map(x=>[...x]),p=cand.map(()=>null),s=0,chain=0;
  while(p.some(x=>x==null)){const h=step(c,see,p);if(!h)return null;
    if(h.t==='place'){p[h.lake]=h.cell;c=c.map((q,m)=>m===h.lake?[h.cell]:q.filter(y=>!see[h.cell].has(y)))}
    else{c[h.lake]=c[h.lake].filter(y=>y!==h.cell);s+=h.t==='chain'?3:1;chain+=h.t==='chain'}}
  return{score:s,chain}}
export function make(level,seed){const L=LEVELS[level],n=L.n,N=n*n,R=rng(seed),int=([a,b])=>a+Math.floor(R()*(b-a+1));
 for(let tries=1;tries<20000;tries++){
  const lake=Array(N).fill(-1),want=int(L.lakes);let id=0;
  for(let a=0;a<60&&id<want;a++){const free=i=>lake[i]<0&&nb(n,i).every(j=>lake[j]<0||lake[j]===id);
    let i=Math.floor(R()*N);if(!free(i))continue;const cells=[i];lake[i]=id;const size=1+Math.floor(R()*3.4);
    while(cells.length<size){const o=cells.flatMap(x=>nb(n,x)).filter(free);if(!o.length)break;const j=o[Math.floor(R()*o.length)];lake[j]=id;cells.push(j)}id++}
  if(id<want)continue;
  const touch=i=>[...new Set(nb(n,i).map(j=>lake[j]).filter(x=>x>=0))];
  const tree=lake.map((l,i)=>l<0&&touch(i).length>1);
  let t=tree.filter(Boolean).length;const goal=int(L.trees);if(t>goal+2)continue;
  for(let a=0;a<80&&t<goal;a++){const i=Math.floor(R()*N);if(lake[i]<0&&!tree[i]){tree[i]=true;t++}}
  const rock=Array(N).fill(false);let cand=Array.from({length:id},()=>[]);
  for(let i=0;i<N;i++)if(lake[i]<0&&!tree[i]){const q=touch(i);if(q.length)cand[q[0]].push(i)}
  if(cand.some(c=>c.length<2))continue;
  const see=Array.from({length:N},(_,i)=>new Set(rays(n,tree,i).flat()));
  let sol=solutions(cand,see,60);if(!sol.length)continue;
  const keep=new Set(sol[Math.floor(R()*sol.length)].map(x=>x[1]));let rocks=0;
  while(sol.length>1&&rocks<L.rocks){const f={};sol.forEach(s=>s.forEach(([,x])=>{if(!keep.has(x))f[x]=(f[x]||0)+1}));
    const x=+Object.keys(f).sort((a,b)=>f[b]-f[a])[0];rock[x]=true;rocks++;cand=cand.map(c=>c.filter(y=>y!==x));sol=solutions(cand,see,60)}
  if(sol.length!==1)continue;
  const ones=cand.filter(c=>c.length===1).length;if(ones>(level==='helppo'?1:0))continue;
  const g=grade(cand,see);if(!g||g.score<L.min||g.score>L.max||(level!=='vaikea'&&g.chain))continue;
  const s=Array(id);sol[0].forEach(([l,x])=>s[l]=x);
  return{n,lake,tree,rock,cand,see,sol:s,score:g.score,chain:g.chain,rocks,tries}}
 return null}
