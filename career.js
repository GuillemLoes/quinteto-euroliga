/* ===== Modo carrera =====
   Usa data.json (plantillas reales por temporada). Guarda la carrera en localStorage ('qhe-career').
   Ajustes principales: */
{
const K=6, KO=8, PO_WINS=18, GAMES=32, START_POINTS=70, BASE_ATTR=30, MAX_START=65;
const ATTRS=[['tir','Tiro'],['pas','Pase'],['reb','Rebote'],['def','Defensa'],['fis','Físico']];
const POS={B:'Base',E:'Escolta',A:'Alero',AP:'Ala-pívot',P:'Pívot'};
const W={B:{tir:.3,pas:.35,reb:.05,def:.15,fis:.15},E:{tir:.4,pas:.15,reb:.1,def:.2,fis:.15},A:{tir:.3,pas:.15,reb:.15,def:.2,fis:.2},AP:{tir:.2,pas:.1,reb:.3,def:.2,fis:.2},P:{tir:.1,pas:.05,reb:.35,def:.25,fis:.25}};
const HEIGHT={B:[178,196,188],E:[186,202,195],A:[193,207,200],AP:[198,212,206],P:[204,224,212]};
const ASTF={B:1.3,E:1,A:.8,AP:.6,P:.5};
const GROWTH={18:40,19:36,20:32,21:27,22:22,23:18,24:14,25:11,26:7,27:5,28:3,29:1,30:-2,31:-6,32:-10,33:-14,34:-18};
const COUNTRIES=['España','Argentina','Brasil','Chile','Colombia','Croacia','Eslovenia','Estados Unidos','Francia','Grecia','Israel','Italia','Lituania','México','Montenegro','Serbia','Turquía','Uruguay','Venezuela','Otro'];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const f1=x=>(Math.round(x*10)/10).toFixed(1);

let DATA=null, YEARS=[], C=null, draft=null, queue=[];
const ART=window.QHE_ART;
const crestOf=(s,t,n=26)=>ART?ART.crest(s,t,n):'';
const surname=n=>{const w=String(n).trim().split(/\s+/);return w[w.length-1]||n};
const money=x=>x>=1e6?(Math.round(x/1e5)/10).toLocaleString('es-ES')+' M€':Math.round(x/1000).toLocaleString('es-ES')+' mil €';
function salaryFor(myV,rk,n){const f=rk<=n*.25?1.35:rk<=n*.5?1.1:.85;return Math.max(15000,Math.round(25000*Math.exp(Math.max(0,myV)*.23)*f*rnd(.85,1.15)/5000)*5000)}
const yearsFor=age=>age<23?pick([2,3,4]):age<30?pick([1,2,3]):pick([1,2]);

/* ---------- NBA (simulada, equipos con escudo ficticio) ---------- */
// [slug, color 1, color 2, nombre según el año de inicio de temporada]
const NBA=[['nba-atl','#e03a3e','#ffffff','Atlanta Hawks'],['nba-bos','#007a33','#ffffff','Boston Celtics'],['nba-bkn','#151515','#ffffff',y=>y<2012?'New Jersey Nets':'Brooklyn Nets'],
['nba-cha','#1d1160','#00788c',y=>y<2004?null:y<2014?'Charlotte Bobcats':'Charlotte Hornets'],['nba-chi','#ce1141','#151515','Chicago Bulls'],['nba-cle','#860038','#fdbb30','Cleveland Cavaliers'],
['nba-dal','#00538c','#ffffff','Dallas Mavericks'],['nba-den','#0e2240','#fec524','Denver Nuggets'],['nba-det','#c8102e','#1d42ba','Detroit Pistons'],['nba-gsw','#1d428a','#ffc72c','Golden State Warriors'],
['nba-hou','#ce1141','#ffffff','Houston Rockets'],['nba-ind','#002d62','#fdbb30','Indiana Pacers'],['nba-lac','#c8102e','#1d428a','Los Angeles Clippers'],['nba-lal','#552583','#fdb927','Los Angeles Lakers'],
['nba-mem','#5d76a9','#12173f',y=>y<2001?'Vancouver Grizzlies':'Memphis Grizzlies'],['nba-mia','#98002e','#151515','Miami Heat'],['nba-mil','#00471b','#eee1c6','Milwaukee Bucks'],
['nba-min','#0c2340','#78be20','Minnesota Timberwolves'],['nba-nop','#0c2340','#c8102e',y=>y<2002?'Charlotte Hornets':y<2013?'New Orleans Hornets':'New Orleans Pelicans'],['nba-nyk','#006bb6','#f58426','New York Knicks'],
['nba-okc','#007ac1','#ef3b24',y=>y<2008?'Seattle SuperSonics':'Oklahoma City Thunder'],['nba-orl','#0077c0','#c4ced4','Orlando Magic'],['nba-phi','#006bb6','#ed174c','Philadelphia 76ers'],
['nba-phx','#1d1160','#e56020','Phoenix Suns'],['nba-por','#e03a3e','#151515','Portland Trail Blazers'],['nba-sac','#5a2d81','#ffffff','Sacramento Kings'],['nba-sas','#151515','#c4ced4','San Antonio Spurs'],
['nba-tor','#ce1141','#151515','Toronto Raptors'],['nba-uta','#002b5c','#f9a01b','Utah Jazz'],['nba-was','#002b5c','#e31837',y=>y<2001?'Washington Wizards':'Washington Wizards']];
const NBA_AB={'nba-bkn':n=>n.startsWith('New Jersey')?'NJN':'BKN','nba-cha':n=>n.includes('Bobcats')?'CHA':'CHA','nba-mem':n=>n.startsWith('Vancouver')?'VAN':'MEM','nba-nop':n=>n.startsWith('Charlotte')?'CHH':n.includes('Pelicans')?'NOP':'NOH','nba-okc':n=>n.startsWith('Seattle')?'SEA':'OKC'};
if(ART)ART.addTeams([['qhe-draft','#ff6a00','#151515']]);
if(ART)ART.addTeams(NBA.map(([sl,a,b])=>[sl,a,b,NBA_AB[sl]||sl.slice(4).toUpperCase()]));
const isNBA=s=>String(s).startsWith('nba-');
const y0=y=>+String(y).slice(0,4);
const nbaName=(sl,y)=>{const e=NBA.find(x=>x[0]===sl);if(!e)return sl;return typeof e[3]==='function'?e[3](y0(y)):e[3]};
const nbaTeams=y=>NBA.map(e=>({s:e[0],t:nbaName(e[0],y)})).filter(x=>x.t);
const NBA_ROUND=['Sin playoffs','Primera ronda','Semifinales de conferencia','Final de conferencia','Pierde las Finales','Campeón de la NBA'];
const nbaSalary=o=>Math.min(45e6,Math.round(1.1e6*Math.exp(Math.max(0,o-78)*.19)*rnd(.85,1.15)/1e5)*1e5);
const nbaChance=(o,age,pot)=>age>31?0:Math.max(clamp((o-77)/12,0,.85),age<=22&&pot>=88&&o>=68?.3:0);
function nbaOffers(){
  const o=ovr(C.attr,C.pos), p=nbaChance(o,C.age,C.pot);
  if(Math.random()>=p)return [];
  const ts=nbaTeams(YEARS[C.yi]).sort(()=>Math.random()-.5).slice(0,o>=90&&Math.random()<.5?2:1);
  return ts.map((t,i)=>({id:'n'+i,kind:'nba',s:t.s,t:t.t,d:nbaRoleRank(o),rk:0,n:0,sal:nbaSalary(o),yrs:C.age>=29?pick([1,2]):pick([2,3,4])}));
}
const nbaRoleRank=o=>o>=91?1:o>=86?2:o>=81?3:4;
const NBA_ROLE=['Estrella','Titular','Rotación','Fondo de banquillo'];

/* ---------- Datos ---------- */
const teamsOf=y=>DATA.filter(d=>d.y===y);
const teamAt=(y,s)=>DATA.find(d=>d.y===y&&d.s===s);
const players=t=>t.p.map(([n,pos,g,min,pts,reb,ast,val])=>({n,pos:pos.split(' '),g,min,pts,reb,ast,val}));
const adj=p=>p.val*Math.min(1,p.g/10);
function teamStrength(t,extra,drop){
  const v=players(t).filter(p=>p.n!==drop).map(adj);if(extra!=null)v.push(extra);
  return v.sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b,0);
}

/* ---------- Jugador ---------- */
function ovr(a,pos){const w=W[pos];return ATTRS.reduce((s,[k])=>s+a[k]*w[k],0)}
function prod(a,pos,h){ // producción por 36 minutos
  const m=Math.min(.95,clamp((ovr(a,pos)-38)/52,.08,1.2)**1.8*1.05);
  const pts=(8+.14*a.tir+.05*a.fis)*m, reb=(1.5+.07*a.reb+Math.max(0,h-185)*.08)*m, ast=(.5+.065*a.pas)*ASTF[pos]*m;
  const stl=(.3+.015*a.def)*m, blk=(.1+.012*a.def*(h>=203?1.5:.6))*m, tov=(1.5+.01*a.pas)*m*.8, miss=pts*.45;
  return {pts,reb,ast,stl,blk,val:pts+reb+ast+stl+blk-miss-tov};
}
const val30=(a,pos,h)=>prod(a,pos,h).val*30/36;
function depth(t,pos,myV){ // puesto en la rotación de tu posición
  const rivals=players(t).filter(p=>p.pos.includes(pos)&&p.g>=5).map(p=>p.val/Math.max(p.min,8)*30).sort((a,b)=>b-a);
  return 1+rivals.filter(v=>v>myV).length;
}
const ROLE=(r,age=18)=>r===1?'Titular':r===2?'Rotación':r===3?'Banquillo':age<22?'Cantera / filial':'Fondo de banquillo';
function scout(c){
  const err=Math.max(2,14-(c.age-18)*3), lo=Math.max(40,Math.round(c.pot-err)), hi=Math.min(99,Math.round(c.pot+err));
  return `Potencial estimado por los ojeadores: ${lo}–${hi}`;
}

/* ---------- Ofertas ---------- */
function rankIn(y,s){const ts=teamsOf(y).map(t=>({s:t.s,v:teamStrength(t)})).sort((a,b)=>b.v-a.v);return {r:1+ts.findIndex(t=>t.s===s),n:ts.length}}
function makeOffers(){
  const y=YEARS[C.yi], myV=val30(C.attr,C.pos,C.h), ts=teamsOf(y).filter(t=>t.s!==C.club);
  const cand=ts.map(t=>{const d=depth(t,C.pos,myV), rk=rankIn(y,t.s);return {s:t.s,t:t.t,d,rk:rk.r,n:rk.n}});
  const young=C.age<22;
  const want=cand.filter(o=>Math.random()<(o.d===1?.45:o.d===2?.3:o.d===3?(o.rk<=o.n/3?.12:.2):young&&o.rk<=o.n/2?.05:0));
  let out=want.sort(()=>Math.random()-.5).slice(0,3);
  // nadie te quiere: el equipo más flojo donde tendrías más sitio
  if(!out.length)out=[cand.sort((a,b)=>a.d-b.d||b.rk-a.rk)[0]];
  return out.map((o,i)=>({id:'o'+i,kind:'offer',s:o.s,t:o.t,d:o.d,rk:o.rk,n:o.n,sal:salaryFor(myV,o.rk,o.n),yrs:yearsFor(C.age)}));
}
function prepSeason(){
  const y=YEARS[C.yi], here=teamAt(y,C.club), myV=val30(C.attr,C.pos,C.h);
  if(!C.contract)C.contract={years:3,salary:15000};
  const opts=[];
  if(here&&!C.market){
    const rk=rankIn(y,C.club), d=depth(here,C.pos,myV);
    if(C.contract.years>0)opts.push({id:'stay',kind:'stay',s:C.club,t:here.t,d,rk:rk.r,n:rk.n,sal:C.contract.salary,yrs:C.contract.years});
    else opts.push({id:'renew',kind:'renew',s:C.club,t:here.t,d,rk:rk.r,n:rk.n,sal:Math.round(salaryFor(myV,rk.r,rk.n)*1.05/5000)*5000,yrs:yearsFor(C.age)});
  }
  if(C.history.length&&(!here||C.market||C.contract.years<=0))opts.push(...makeOffers());
  if(C.history.length&&!C.backFromNBA)opts.push(...nbaOffers());
  C.opts=opts;
  C.dec={train:C.dec?.train||Object.entries(W[C.pos]).sort((a,b)=>b[1]-a[1])[0][0],role:'aceptar',opt:opts[0]?.id};
  C.phase='pre';
}

/* ---------- Temporada ---------- */
function game(R,o,k=K){return Math.random()<1/(1+Math.exp(-(R-o)/k))}
function simulate(){
  const y=YEARS[C.yi], d=C.dec, ch=C.opts.find(o=>o.id===d.opt)||C.opts[0], moved=ch.s!==C.club, first=!C.history.length;
  if(ch.kind==='nba'){runNBA(ch);return}
  C.backFromNBA=false;
  if(ch.kind!=='stay')C.contract={years:ch.yrs,salary:ch.sal};
  C.club=ch.s; C.market=false;
  if(!first&&ch.kind!=='stay')queue.push({type:'sign',slug:ch.s,team:ch.t,title:first?`${C.name} firma con la cantera de ${ch.t}`:ch.kind==='renew'?`${C.name} renueva con ${ch.t}`:`¡${C.name} ficha por ${ch.t}!`,sub:`${C.contract.years} ${C.contract.years>1?'temporadas':'temporada'} · ${money(C.contract.salary)} por temporada · dorsal ${C.num}`});
  const t=teamAt(y,C.club), pr=prod(C.attr,C.pos,C.h), myV=pr.val*30/36, rank=depth(t,C.pos,myV);
  const ev=[];
  let min=[rnd(27,31),rnd(17,22),rnd(9,13),rnd(0,4)][Math.min(rank,4)-1];
  if(myV<3)min=rnd(0,3);
  if(d.role==='exigir'&&rank>1){
    if(Math.random()<.4){min=Math.max(0,min-3);C.market=true;ev.push('Tu exigencia de minutos ha molestado al entrenador. El club te pone en el mercado.')}
    else{min+=5;ev.push('Has convencido al entrenador: juegas más minutos.')}
  }
  let inj=0;
  if(Math.random()<.15+Math.max(0,C.age-30)*.03){inj=Math.round(rnd(3,14));C.attr.fis=clamp(C.attr.fis-Math.round(rnd(1,3)),1,99);ev.push(`Lesión: te pierdes ${inj} partidos.`)}
  let natl=Math.random()<(myV>10?.25:.08);
  if(natl)ev.push(`Verano con la selección de ${C.country}: mejoras en pretemporada.`);
  if(Math.random()<.08&&min>4){min+=3;ev.push('El nuevo entrenador confía en ti.')}
  min=clamp(min,0,34);
  // equipo
  const s=teamsOf(y).map(x=>({s:x.s,t:x.t,v:x.s===C.club?0:teamStrength(x)}));
  const played=min>=5;
  const mates=players(t).filter(p=>p.pos.includes(C.pos)&&p.g>=5).sort((a,b)=>b.val/Math.max(b.min,8)-a.val/Math.max(a.min,8));
  const drop=played&&rank<=3&&mates.length?mates[Math.min(2,mates.length-1)].n:null; // el compañero al que quitas minutos
  let R=teamStrength(t,played?myV*min/30:null,drop)+(d.role==='lider'?2:0);
  const opps=s.filter(x=>x.s!==C.club), top=[...opps].sort((a,b)=>b.v-a.v);
  let w=0;for(let i=0;i<GAMES;i++)if(game(R,pick(opps).v))w++;
  const res={rs:[w,GAMES-w],po:null,f4:null,stage:0};
  let teamGames=GAMES;
  if(w>=PO_WINS){
    res.stage=1;const po=pick(top.slice(0,8));let a=0,b=0;
    while(a<3&&b<3){game(R,po.v,KO)?a++:b++}
    res.po={t:po.t,a,b};teamGames+=a+b;
    if(a===3){
      res.stage=2;const f=top.slice(0,4).filter(x=>x.s!==po.s), sf=pick(f), semi=game(R,sf.v,KO);
      res.f4=[{t:sf.t,w:semi}];teamGames++;
      if(semi){const fi=pick(f.filter(x=>x.s!==sf.s)), win=game(R,fi.v,KO);res.f4.push({t:fi.t,w:win});teamGames++;res.stage=win?4:3}
    }
  }
  // tus números
  const g=played?Math.max(0,teamGames-inj):Math.min(Math.round(rnd(0,6)),teamGames);
  const k=min/36, r=()=>rnd(.92,1.08);
  const me={y,age:C.age,club:C.club,team:t.t,role:ROLE(min<5?4:rank,C.age),g,min:g?min:0,pts:g?pr.pts*k*r():0,reb:g?pr.reb*k*r():0,ast:g?pr.ast*k*r():0};
  me.val=g?(pr.val*k*r()):0;
  // premios frente a los jugadores reales de esa temporada
  const all=teamsOf(y).flatMap(x=>players(x)).filter(p=>p.g>=10);
  const rk=f=>1+all.filter(p=>p[f]>me[f]).length;
  me.ranks=g>=10?{val:rk('val'),pts:rk('pts'),reb:rk('reb'),ast:rk('ast')}:null;
  const aw=[];
  if(res.stage===4)aw.push('Campeón de Euroliga');
  if(me.ranks){
    if(res.stage>=1&&Math.random()<(me.ranks.val===1?.7:me.ranks.val===2?.2:0))aw.push('MVP de la temporada');
    if(me.ranks.val<=5)aw.push('Quinteto ideal');
    if(me.ranks.pts===1)aw.push('Máximo anotador');
    if(C.age<=22&&me.ranks.val<=20)aw.push('Mejor joven');
    if(res.stage===4&&me.val>=Math.max(...players(t).map(p=>p.val)))aw.push('MVP de la Final Four');
  }
  me.res=res;me.aw=aw;me.ev=ev;me.moved=moved;me.ovr=Math.round(ovr(C.attr,C.pos));me.s=C.club;me.sal=C.contract.salary;me.num=C.num;
  if(g&&me.pts>1.5){const op=pick(opps);me.best={pts:Math.round(me.pts*rnd(1.7,2.3)+1),reb:Math.round(me.reb*rnd(1.3,2)),ast:Math.round(me.ast*rnd(1.3,2)),t:op.t}}
  C.earn=(C.earn||0)+C.contract.salary;C.contract.years--;
  if(res.stage===4)queue.push({type:'cup',slug:C.club,team:t.t,title:`¡${C.name}, campeón de Europa!`,sub:`${t.t} gana la Euroliga ${y}`});
  if(aw.includes('MVP de la temporada'))queue.push({type:'mvp',slug:C.club,team:t.t,title:`${C.name}, MVP de la Euroliga`,sub:`${f1(me.pts)} puntos y ${f1(me.val)} de valoración por partido en ${y}`});
  C.history.push(me);
  // evolución
  const before={...C.attr};
  grow(d.train,natl);
  C.delta=Object.fromEntries(ATTRS.map(([k])=>[k,C.attr[k]-before[k]]));
  C.phase='post';
}
function nbaSeason(){
  const y=YEARS[C.yi], o=ovr(C.attr,C.pos), pr=prod(C.attr,C.pos,C.h), rr=nbaRoleRank(o);
  let min=[rnd(32,36),rnd(26,31),rnd(17,23),rnd(6,12)][rr-1]*(o<76?.5:1);
  const ev=[];let inj=0;
  if(Math.random()<.15+Math.max(0,C.age-30)*.03){inj=Math.round(rnd(4,22));C.attr.fis=clamp(C.attr.fis-Math.round(rnd(1,3)),1,99);ev.push(`Lesión: ${inj} partidos fuera.`)}
  const g=Math.max(0,Math.round(rnd(68,80))-inj), k=min/36*.82, r=()=>rnd(.92,1.08);
  // la franquicia: nivel al azar, tú lo mejoras si eres importante
  const p=clamp(rnd(.28,.68)+(rr===1?.12:rr===2?.06:rr===3?.02:0),.15,.85), w=clamp(Math.round(82*p+rnd(-4,4)),12,70);
  let round=0;if(w>=44||(w>=40&&Math.random()<.5)){round=1;while(round<5&&Math.random()<clamp(p-.12+(round===1?.05:0),.15,.8))round++}
  const me={y,age:C.age,club:C.club,s:C.club,team:nbaName(C.club,y),nba:true,role:NBA_ROLE[rr-1],g,min:g?min:0,pts:g?pr.pts*k*r():0,reb:g?pr.reb*k*r():0,ast:g?pr.ast*k*r():0};
  me.val=g?pr.val*k*r():0;me.ranks=null;me.res={nba:true,w,l:82-w,round,stage:0};me.sal=C.contract.salary;me.num=C.num;me.ovr=Math.round(o);me.ev=ev;me.moved=false;
  const aw=[];
  if(round===5)aw.push('Campeón de la NBA');
  if(rr<=2&&o>=88&&g>=50&&Math.random()<(o>=93?.8:.4))aw.push('All-Star NBA');
  if(o>=95&&rr===1&&g>=60&&Math.random()<.3)aw.push('MVP de la NBA');
  me.aw=aw;
  if(round===5)queue.push({type:'cup',slug:C.club,team:me.team,title:`¡${C.name}, campeón de la NBA!`,sub:`${me.team} gana el anillo en ${y}`});
  if(aw.includes('MVP de la NBA'))queue.push({type:'mvp',slug:C.club,team:me.team,title:`${C.name}, MVP de la NBA`,sub:`${f1(me.pts)} puntos por partido en ${y}`});
  C.history.push(me);C.earn=(C.earn||0)+C.contract.salary;C.contract.years--;
}
function runNBA(ch){
  const start=C.history.length;
  C.club=ch.s;C.contract={years:ch.yrs,salary:ch.sal};C.market=false;
  queue.push({type:'sign',slug:ch.s,team:ch.t,title:`¡${C.name} da el salto a la NBA con ${ch.t}!`,sub:`${ch.yrs} temporadas · ${money(ch.sal)} por temporada · dorsal ${C.num}`});
  const log=[];let back=false,end=null;
  for(;;){
    nbaSeason();
    grow(C.dec.train,false);
    C.age++;C.yi++;
    if(C.yi>=YEARS.length){end='data';break}
    if(C.age>40){end='age';break}
    if(C.contract.years>0)continue;
    const o=ovr(C.attr,C.pos), y=YEARS[C.yi];
    if(C.age>=35&&o<82&&Math.random()<.6){end='nba';break}
    if(o>=79&&C.age<=34&&Math.random()<clamp((o-76)/12,.25,.85)){
      const stay=Math.random()<.6, t=stay?{s:C.club,t:nbaName(C.club,y)}:pick(nbaTeams(y).filter(x=>x.s!==C.club));
      C.club=t.s;C.contract={years:C.age>=31?pick([1,2]):pick([2,3,4]),salary:nbaSalary(o)};
      C.history[C.history.length-1].ev.push(`Verano: ${stay?'renuevas con':'firmas con'} ${t.t} (${C.contract.years} ${C.contract.years>1?'temporadas':'temporada'}, ${money(C.contract.salary)}/temporada).`);
      continue;
    }
    back=true;break;
  }
  C.nbaRun={from:start,to:C.history.length,log,back,end};
  C.lastTeam=C.history[C.history.length-1].team;C.delta=null;
  C.phase='nba';
}
function afterNBA(){
  const r=C.nbaRun;
  if(r.end){endCareer(r.end);return}
  C.backFromNBA=true;C.contract={years:0,salary:0};prepSeason();
}
function grow(focus,natl){
  const base=C.age>=35?-22:GROWTH[C.age], potF=.6+(C.pot-60)/38*.6;
  let tot=base>0?base*potF*rnd(.8,1.2):base*rnd(.8,1.2);
  const room=C.pot-ovr(C.attr,C.pos);
  if(tot>0&&room<=0)tot=0;
  if(tot>0)tot=Math.min(tot,room*5+4);
  const add=(k,v)=>{C.attr[k]=clamp(C.attr[k]+v,1,99)};
  if(tot>0){
    add(focus,Math.round(tot*.55));
    const rest=ATTRS.map(([k])=>k).filter(k=>k!==focus), wsum=rest.reduce((s,k)=>s+W[C.pos][k],0);
    rest.forEach(k=>add(k,Math.round(tot*.45*W[C.pos][k]/wsum)));
  }else if(tot<0){
    add('fis',Math.round(tot*.3));ATTRS.forEach(([k])=>{if(k!=='fis')add(k,Math.round(tot*.175))});
    add(focus,2);
  }
  if(natl){const ks=ATTRS.map(([k])=>k).sort(()=>Math.random()-.5).slice(0,2);ks.forEach(k=>add(k,2))}
}
function nextSeason(){
  C.lastTeam=C.history[C.history.length-1].team;
  C.age++;C.yi++;
  if(C.yi>=YEARS.length||C.age>40){endCareer(C.yi>=YEARS.length?'data':'age');return}
  prepSeason();
}
const euroNBA=h=>{const e=h.filter(x=>!x.nba).length,n=h.length-e;return `${e} ${e===1?'temporada':'temporadas'} en la Euroliga`+(n?` y ${n} en la NBA`:'')};
function endCareer(why){
  C.phase='end';C.why=why;const h=C.history,last=h[h.length-1];
  if(last)queue.push({type:'retire',slug:last.s||C.club,team:last.team,years:`${h[0].y.slice(0,4)}–${last.y.slice(0,2)}${last.y.slice(-2)}`,title:`${last.team} retira el ${C.num} de ${C.name}`,sub:euroNBA(h)});
}

/* ---------- Guardado ---------- */
function save(){try{localStorage.setItem('qhe-career',JSON.stringify(C))}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem('qhe-career')||'null')}catch(e){return null}}

/* ---------- Vistas ---------- */
const root=()=>$('career');
function render(){
  if(!DATA){root().innerHTML='<p class="empty">Cargando plantillas…</p>';return}
  if(!C)renderCreate();
  else if(C.phase==='pre')renderPre();
  else if(C.phase==='post')renderPost();
  else if(C.phase==='nba')renderNBA();
  else renderEnd();
  save();showScene();
}

function newDraft(){
  const y=YEARS[0];
  draft={name:'',country:'España',pos:'B',h:188,num:7,skin:0,hair:'corto',attr:Object.fromEntries(ATTRS.map(([k])=>[k,BASE_ATTR])),y,club:'qhe-draft'};
}
const used=()=>ATTRS.reduce((s,[k])=>s+draft.attr[k]-BASE_ATTR,0);
function renderCreate(){
  if(!draft)newDraft();
  const d=draft, left=START_POINTS-used(), [hmin,hmax]=HEIGHT[d.pos];
  const teams=teamsOf(d.y).slice().sort((a,b)=>a.t.localeCompare(b.t));
  const pr=prod(d.attr,d.pos,d.h);
  root().innerHTML=`
<div class="cv-grid">
<div class="box">
<h2>Crea a tu jugador</h2>
<svg class="figbox" viewBox="0 -50 200 300" aria-hidden="true">${ART?ART.figure({slug:d.club,num:d.num,skin:d.skin,hair:d.hair,pose:'dribble'}):''}</svg>
<p class="note" style="margin:0 0 14px">Empiezas con 18 años en la cantera de un club sorteado de la temporada que elijas. Llegarás hasta donde te lleven tu talento, tus decisiones y la temporada 2025-26, la última con datos.</p>
<div class="form">
<label for="cName">Nombre</label><input id="cName" maxlength="24" placeholder="Tu nombre" value="${esc(d.name)}">
<label for="cCountry">País</label><select id="cCountry">${COUNTRIES.map(c=>`<option ${c===d.country?'selected':''}>${c}</option>`).join('')}</select>
<label for="cPos">Posición</label><select id="cPos">${Object.entries(POS).map(([k,v])=>`<option value="${k}" ${k===d.pos?'selected':''}>${v}</option>`).join('')}</select>
<label for="cH">Altura: <b id="cHv">${d.h} cm</b></label><input id="cH" type="range" min="${hmin}" max="${hmax}" value="${d.h}">
<label for="cNum">Dorsal</label><input id="cNum" type="number" min="0" max="99" value="${d.num}">
<span class="lab">Tono de piel</span><div class="opts">${(ART?ART.SKIN:[]).map((c,i)=>`<button class="sw" data-skin="${i}" aria-pressed="${d.skin===i}" aria-label="Tono ${i+1}" style="background:${c}"></button>`).join('')}</div>
<span class="lab">Peinado</span><div class="opts">${(ART?ART.HAIRS:[]).map(h=>`<button class="opt" data-hair="${h}" aria-pressed="${d.hair===h}"><b>${h[0].toUpperCase()+h.slice(1)}</b></button>`).join('')}</div>
<label for="cYear">Temporada de inicio</label><select id="cYear">${YEARS.map(y=>`<option ${y===d.y?'selected':''}>${y}</option>`).join('')}</select>
<span class="lab">Cantera</span><p class="note" style="margin:4px 0 0">Se sortea al empezar entre los ${teams.length} equipos de la Euroliga ${d.y}.</p>
</div>
</div>
<div class="box">
<h2>Atributos</h2>
<p class="note" style="margin:0 0 12px">Reparte <b id="cLeft" class="${left?'hot':''}">${left}</b> puntos. Máximo ${MAX_START} por atributo al empezar.</p>
<div class="attrs">${ATTRS.map(([k,l])=>`<div class="attr"><span>${l}</span><button data-a="${k}" data-v="-5" aria-label="Quitar 5 a ${l}">−</button><div class="ab"><i style="width:${d.attr[k]}%"></i><b>${d.attr[k]}</b></div><button data-a="${k}" data-v="5" aria-label="Sumar 5 a ${l}">+</button></div>`).join('')}</div>
<p class="note">Media de ${POS[d.pos].toLowerCase()}: <b>${Math.round(ovr(d.attr,d.pos))}</b>. Producción ahora mismo, en 30 minutos: ${f1(pr.pts*30/36)} puntos, ${f1(pr.reb*30/36)} rebotes, ${f1(pr.ast*30/36)} asistencias. El potencial se decide al empezar y lo irás descubriendo.</p>
<p class="msg" id="cMsg"></p>
<button class="main" id="cStart">Empezar carrera</button>
</div>
</div>`;
}
function startCareer(){
  const d=draft;
  if(!d.name.trim()){$('cMsg').textContent='Escribe el nombre de tu jugador.';return}
  if(START_POINTS-used()>0){$('cMsg').textContent='Te quedan puntos por repartir.';return}
  C={v:1,name:d.name.trim(),country:d.country,pos:d.pos,h:d.h,num:clamp(Math.round(+d.num||0),0,99),skin:d.skin,hair:d.hair,earn:0,attr:{...d.attr},pot:Math.round(60+38*Math.random()**1.6),
     yi:YEARS.indexOf(d.y),age:18,club:pick(teamsOf(d.y)).s,history:[],market:false};
  const t=teamAt(d.y,C.club);
  queue.push({type:'sign',slug:t.s,team:t.t,title:`El sorteo te lleva a la cantera de ${t.t}`,sub:`${C.name} firma por 3 temporadas · ${money(15000)} por temporada · dorsal ${C.num}`});
  prepSeason();render();
}

function attrBars(){
  return `<div class="attrs">${ATTRS.map(([k,l])=>{const dl=C.delta&&C.phase==='post'?C.delta[k]:0;return `<div class="attr ro"><span>${l}</span><div class="ab"><i style="width:${C.attr[k]}%"></i><b>${C.attr[k]}${dl?` <em class="${dl>0?'up':'dn'}">${dl>0?'+':''}${dl}</em>`:''}</b></div></div>`}).join('')}</div>`;
}
function clubTag(t){
  if(isNBA(C.club)&&!C.backFromNBA){const n=nbaName(C.club,YEARS[Math.min(C.yi,YEARS.length-1)]);return `${crestOf(C.club,n,30)}<span>${esc(n)} · NBA</span>`}
  return t?`${crestOf(t.s,t.t,30)}<span>${esc(t.t)}</span>`:'<span>Sin club</span>';
}
function card(){
  const t=teamAt(YEARS[Math.min(C.yi,YEARS.length-1)],C.club);
  return `<div class="box pcard">
<div class="ph"><svg class="figbox sm" viewBox="0 -50 200 300" aria-hidden="true">${ART?ART.figure({slug:C.club,num:C.num,skin:C.skin,hair:C.hair,pose:'dribble'}):''}</svg><div style="flex:1"><h2>${esc(C.name)}</h2><p>${POS[C.pos]} · ${C.h} cm · ${esc(C.country)} · ${C.age} años · dorsal ${C.num}</p><p class="club">${clubTag(t)}</p><p>Contrato: ${C.contract&&C.contract.years>0?`${C.contract.years} ${C.contract.years>1?'temporadas':'temporada'} más · ${money(C.contract.salary)}/temporada`:'termina este verano'}</p><p>Ganado en tu carrera: <b>${money(C.earn||0)}</b></p></div><div class="ovr2">${Math.round(ovr(C.attr,C.pos))}<small>media</small></div></div>
${attrBars()}
<p class="note">${scout(C)}</p>
</div>`;
}
function opt(group,val,cur,title,sub,dis){
  return `<button class="opt" data-g="${group}" data-v="${esc(val)}" aria-pressed="${cur===val}" ${dis?'disabled':''}><b>${title}</b>${sub?`<span>${sub}</span>`:''}</button>`;
}
function renderPre(){
  const y=YEARS[C.yi], myV=val30(C.attr,C.pos,C.h), d=C.dec;
  const here=teamAt(y,C.club);
  const clubOpts=C.opts.map(o=>opt('opt',o.id,d.opt,`${crestOf(o.s,o.t,30)}<span>${o.kind==='stay'?'Seguir en ':o.kind==='renew'?'Renovar con ':'Oferta de '}${esc(o.t)}</span>`,`${o.kind==='stay'?'Contrato en vigor':`${money(o.sal)} por temporada · ${o.yrs} ${o.yrs>1?'temporadas':'temporada'}`} · rol previsto: ${o.kind==='nba'?NBA_ROLE[o.d-1]:ROLE(myV<3?4:o.d,C.age)} ${o.kind==='nba'?' · NBA: la franquicia paga tu salida':` · nivel del equipo ${o.rk}º de ${o.n}`}`));
  const why=C.backFromNBA&&!here?'<p class="msg">Vuelves de la NBA: elige con qué club de la Euroliga quieres seguir tu carrera.</p>':!here?`<p class="msg">${esc(C.lastTeam||'Tu club')} no juega la Euroliga en ${y}: tienes que elegir una de las ofertas.</p>`:C.market?'<p class="msg">El club te ha puesto en el mercado tras el conflicto de la temporada pasada.</p>':'';
  root().innerHTML=`
<div class="cv-grid">
${card()}
<div class="box">
<h2>Pretemporada ${y}</h2>
<div class="dec"><h3>Entrenamiento</h3><div class="opts">${ATTRS.map(([k,l])=>opt('train',k,d.train,l,'')).join('')}</div></div>
<div class="dec"><h3>Tu actitud con el entrenador</h3><div class="opts">
${opt('role','aceptar',d.role,'Aceptar mi rol','Sin riesgos')}
${opt('role','exigir',d.role,'Exigir más minutos','+5 minutos o conflicto (40%)')}
${C.age>=26?opt('role','lider',d.role,'Líder del vestuario','El equipo rinde algo mejor'):''}
</div></div>
<div class="dec"><h3>Dorsal</h3><div class="opts"><label class="sr" for="cNum2">Dorsal</label><input id="cNum2" class="num" type="number" min="0" max="99" value="${C.num}"></div></div>
<div class="dec"><h3>Club</h3>${why}<div class="opts col">${clubOpts.join('')||'<p class="note">Sin ofertas este verano.</p>'}</div>${C.opts.some(o=>o.kind!=='stay')?'':'<p class="note">Tienes contrato en vigor: las ofertas llegarán cuando termine.</p>'}</div>
<div class="row">
<button class="main" id="cPlay">Jugar temporada ${y}</button>
${C.age>=32?'<button id="cRetire">Retirarme</button>':''}
</div>
</div>
</div>
${trajectory()}`;
}
function resLine(res){
  const p=res.po?` · Playoffs ${res.po.a}-${res.po.b} contra ${esc(res.po.t)}`:'';
  const f=res.f4?' · Final Four: '+res.f4.map((g,i)=>`${i?'final':'semifinal'} ${g.w?'ganada':'perdida'} contra ${esc(g.t)}`).join(', '):'';
  return `Liga regular ${res.rs[0]}-${res.rs[1]}${p}${f}`;
}
const STAGE=['Fuera de playoffs','Eliminados en playoffs','Semifinal de la Final Four','Subcampeones','Campeones de Europa'];
function renderPost(){
  const s=C.history[C.history.length-1];
  const rk=s.ranks?`<p class="note">Entre todos los jugadores reales de ${s.y} con 10 partidos o más: ${s.ranks.val}º en valoración, ${s.ranks.pts}º en puntos, ${s.ranks.reb}º en rebotes y ${s.ranks.ast}º en asistencias.</p>`:'<p class="note">Menos de 10 partidos: no entras en las clasificaciones de la temporada.</p>';
  root().innerHTML=`
<div class="cv-grid">
${card()}
<div class="box">
<h2 class="club">${crestOf(s.s,s.team,34)}<span>Temporada ${s.y} con ${esc(s.team)}</span></h2>
<p class="stage s${s.res.stage}">${STAGE[s.res.stage]}</p>
<p style="margin:0 0 12px">${resLine(s.res)}</p>
<div class="stats">
<div class="stat"><b>${s.g}</b><span>Partidos</span></div>
<div class="stat"><b>${f1(s.min)}</b><span>Minutos</span></div>
<div class="stat"><b>${f1(s.pts)}</b><span>Puntos</span></div>
<div class="stat"><b>${f1(s.reb)}</b><span>Rebotes</span></div>
<div class="stat"><b>${f1(s.ast)}</b><span>Asistencias</span></div>
<div class="stat"><b>${f1(s.val)}</b><span>Valoración</span></div>
</div>
<p class="note">Rol: ${s.role}. Salario: ${money(s.sal||0)}.</p>
${s.best?`<p class="best">Tu mejor partido: <b>${s.best.pts} puntos, ${s.best.reb} rebotes y ${s.best.ast} asistencias</b> contra ${esc(s.best.t)}.</p>`:''}
${rk}
${s.aw.length?`<div class="trophies">${s.aw.map(a=>`<span>${a}</span>`).join('')}</div>`:''}
${s.ev.length?`<ul class="evs">${s.ev.map(e=>`<li>${e}</li>`).join('')}</ul>`:''}
<div class="row"><button class="main" id="cNext">${C.yi+1>=YEARS.length||C.age>=40?'Ver final de carrera':'Siguiente temporada'}</button></div>
</div>
</div>
${trajectory()}`;
}
function renderNBA(){
  const r=C.nbaRun, h=C.history.slice(r.from,r.to), G=h.reduce((s,x)=>s+x.g,0), av=f=>G?f1(h.reduce((s,x)=>s+x[f]*x.g,0)/G):'0.0';
  const rings=h.filter(x=>x.res.round===5).length, stars=h.filter(x=>x.aw.includes('All-Star NBA')).length;
  const msg=r.end==='nba'?`Te retiras en la NBA a los ${C.age} años.`:r.end==='data'?'Has llegado a la última temporada con datos.':r.end==='age'?'Te retiras a los 40 años.':`Ninguna franquicia te renueva: a los ${C.age} años vuelves a Europa.`;
  root().innerHTML=`
<div class="cv-grid">
${card()}
<div class="box">
<h2>Tus años en la NBA</h2>
<p class="stage s4">${h.length} ${h.length>1?'temporadas':'temporada'} en la NBA</p>
<p style="margin:0 0 12px">${msg}</p>
<div class="stats">
<div class="stat"><b>${G}</b><span>Partidos</span></div>
<div class="stat"><b>${av('pts')}</b><span>Puntos</span></div>
<div class="stat"><b>${av('reb')}</b><span>Rebotes</span></div>
<div class="stat"><b>${av('ast')}</b><span>Asistencias</span></div>
<div class="stat"><b>${rings}</b><span>Anillos</span></div>
<div class="stat"><b>${stars}</b><span>All-Star</span></div>
</div>
<ul class="evs">${h.map(x=>`<li><span class="club">${crestOf(x.s,x.team,22)}<b>${x.y} · ${esc(x.team)}</b></span> ${x.res.w}-${x.res.l}, ${NBA_ROUND[x.res.round].toLowerCase()} · ${x.role} · ${f1(x.pts)} pts${x.aw.length?' · '+x.aw.join(', '):''}${x.ev.length?' · '+x.ev.join(' '):''}</li>`).join('')}${r.log.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>
<p class="note">La NBA se simula a partir de tu media: los equipos y sus resultados no son los reales.</p>
<div class="row"><button class="main" id="cNbaNext">${r.end?'Ver final de carrera':'Volver a Europa'}</button></div>
</div>
</div>
${trajectory()}`;
}
function totals(league){
  const h=C.history.filter(x=>league==null||!!x.nba===(league==='nba')), G=h.reduce((s,x)=>s+x.g,0), tot=f=>h.reduce((s,x)=>s+x[f]*x.g,0);
  const aw={};h.forEach(x=>x.aw.forEach(a=>aw[a]=(aw[a]||0)+1));
  return {G,pts:tot('pts'),reb:tot('reb'),ast:tot('ast'),val:tot('val'),aw,seasons:h.length};
}
function trophyRow(aw){return Object.keys(aw).length?`<div class="trophies">${Object.entries(aw).map(([a,n])=>`<span>${n>1?n+'× ':''}${a}</span>`).join('')}</div>`:'<p class="note">Aún sin títulos ni premios.</p>'}
function trajectory(){
  if(!C.history.length)return '';
  const t=totals();
  return `<div class="box" style="margin-top:20px">
<h2>Trayectoria</h2>
${trophyRow(t.aw)}
<div class="scroll"><table class="stack traj"><thead><tr><th>Temporada</th><th>Edad</th><th>Club</th><th>Salario</th><th>PJ</th><th>MIN</th><th>PTS</th><th>REB</th><th>AST</th><th>VAL</th><th>Equipo</th></tr></thead><tbody>
${C.history.map(x=>`<tr><td>${x.y}</td><td>${x.age}</td><td><span class="club">${crestOf(x.s,x.team,22)}<span>${esc(x.team)}</span></span></td><td>${x.sal?money(x.sal):''}</td><td>${x.g}</td><td>${f1(x.min)}</td><td>${f1(x.pts)}</td><td>${f1(x.reb)}</td><td>${f1(x.ast)}</td><td class="v">${f1(x.val)}</td><td>${x.nba?`NBA ${x.res.w}-${x.res.l} · ${NBA_ROUND[x.res.round]}`:STAGE[x.res.stage]}${x.aw.length?' · '+x.aw.join(', '):''}</td></tr>`).join('')}
${C.history.some(x=>x.nba)?[['eu','Euroliga'],['nba','NBA']].map(([k,l])=>{const u=totals(k);return `<tr class="tot"><td>${l}</td><td></td><td>${u.seasons} temporadas</td><td></td><td>${u.G}</td><td></td><td>${u.G?f1(u.pts/u.G):'0.0'}</td><td>${u.G?f1(u.reb/u.G):'0.0'}</td><td>${u.G?f1(u.ast/u.G):'0.0'}</td><td class="v">${u.G?f1(u.val/u.G):'0.0'}</td><td>${Math.round(u.pts)} puntos</td></tr>`}).join(''):''}
<tr class="tot"><td>Carrera</td><td></td><td>${t.seasons} temporadas</td><td>${money(C.earn||0)}</td><td>${t.G}</td><td></td><td>${t.G?f1(t.pts/t.G):'0.0'}</td><td>${t.G?f1(t.reb/t.G):'0.0'}</td><td>${t.G?f1(t.ast/t.G):'0.0'}</td><td class="v">${t.G?f1(t.val/t.G):'0.0'}</td><td>${Math.round(t.pts)} puntos en total</td></tr>
</tbody></table></div></div>`;
}
function summary(){
  const t=totals();
  return `${C.name} (${POS[C.pos]}, ${C.country}) · ${euroNBA(C.history)}, ${t.G} partidos, ${t.G?f1(t.pts/t.G):0} puntos, ${t.G?f1(t.reb/t.G):0} rebotes y ${t.G?f1(t.ast/t.G):0} asistencias por partido. `+(Object.keys(t.aw).length?Object.entries(t.aw).map(([a,n])=>`${n}× ${a}`).join(', '):'Sin títulos')+'.';
}
function renderEnd(){
  const t=totals(), titles=t.aw['Campeón de Euroliga']||0, mvp=t.aw['MVP de la temporada']||0, rings=t.aw['Campeón de la NBA']||0, nbaS=C.history.filter(x=>x.nba).length;
  const verdict=titles>=3||mvp>=2||(t.aw['MVP de la NBA']||0)>=1?'Leyenda del baloncesto':titles||mvp||rings?'Gran carrera':nbaS>=3?'Carrera entre Europa y la NBA':t.G>200?'Carrera sólida':'Carrera discreta';
  const why=C.why==='data'?'Has llegado a la temporada 2025-26, la última con datos.':C.why==='age'?'Te retiras a los 40 años.':`Te retiras a los ${C.age} años.`;
  root().innerHTML=`
<div class="box endc">
<h2>${esc(C.name)}: ${verdict}</h2>
<p>${why}</p>
<div class="stats">
<div class="stat"><b>${t.seasons}</b><span>Temporadas</span></div>
<div class="stat"><b>${t.G}</b><span>Partidos</span></div>
<div class="stat"><b>${Math.round(t.pts)}</b><span>Puntos totales</span></div>
<div class="stat"><b>${titles}</b><span>Euroligas</span></div>${nbaS?`<div class="stat"><b>${nbaS}</b><span>Temporadas NBA</span></div><div class="stat"><b>${rings}</b><span>Anillos NBA</span></div>`:''}
<div class="stat"><b>${money(C.earn||0)}</b><span>Ganado</span></div>
</div>
${trophyRow(t.aw)}
<div class="row"><button class="main" id="cCopy">Copiar resumen</button><button id="cNew">Nueva carrera</button></div>
</div>
${trajectory()}`;
}

/* ---------- Escenas ---------- */
function showScene(){
  if(!queue.length||$('scn')||!ART)return;
  const sc=queue.shift(), el=document.createElement('div');
  el.id='scn';el.className='scn';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',sc.title);
  el.innerHTML=`<div class="scn-in">${ART.scene(sc.type,{slug:sc.slug,team:sc.team,num:C.num,skin:C.skin,hair:C.hair,surname:surname(C.name),years:sc.years,label:sc.title})}<h2>${esc(sc.title)}</h2><p>${esc(sc.sub)}</p><button class="main" id="scnOk">Continuar</button></div>`;
  document.body.appendChild(el);el.querySelector('#scnOk').focus();
}
function closeScene(){const el=$('scn');if(el)el.remove();showScene()}
document.addEventListener('click',e=>{if(e.target.id==='scnOk')closeScene()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('scn'))closeScene()});

/* ---------- Eventos ---------- */
document.addEventListener('click',e=>{
  const r=root(); if(!r||!r.contains(e.target))return;
  const b=e.target.closest('button'); if(!b||b.disabled)return;
  if(b.dataset.a&&draft){const k=b.dataset.a,v=+b.dataset.v, nv=clamp(draft.attr[k]+v,BASE_ATTR,MAX_START);if(v>0&&used()+(nv-draft.attr[k])>START_POINTS)return;draft.attr[k]=nv;render();return}
  if(b.dataset.skin&&draft&&!C){draft.skin=+b.dataset.skin;render();return}
  if(b.dataset.hair&&draft&&!C){draft.hair=b.dataset.hair;render();return}
  if(b.dataset.g&&C){C.dec[b.dataset.g]=b.dataset.v;render();return}
  if(b.id==='cStart'){startCareer();if(C)window.scrollTo({top:r.offsetTop-20})}
  if(b.id==='cNbaNext'){afterNBA();render();window.scrollTo({top:r.offsetTop-20,behavior:'smooth'});return}
  if(b.id==='cPlay'){simulate();render();window.scrollTo({top:r.offsetTop-20,behavior:'smooth'})}
  if(b.id==='cNext'){nextSeason();render()}
  if(b.id==='cRetire'){endCareer('retire');render()}
  if(b.id==='cNew'){if(b.dataset.sure){C=null;draft=null;try{localStorage.removeItem('qhe-career')}catch(e){};render()}else{b.dataset.sure=1;b.textContent='¿Seguro? Pulsa otra vez'}}
  if(b.id==='cCopy'){navigator.clipboard.writeText(summary()).then(()=>{b.textContent='Copiado'},()=>{b.textContent='No se pudo copiar'})}
});
function redrawFig(d){const f=root()?.querySelector('.figbox');if(f&&ART)f.innerHTML=ART.figure({slug:d.club,num:d.num,skin:d.skin,hair:d.hair,pose:'dribble'})}
document.addEventListener('input',e=>{
  if(C&&e.target.id==='cNum2'){const n=Math.round(+e.target.value);if(e.target.value!==''&&n>=0&&n<=99){C.num=n;save();redrawFig(C)}return}
  if(!draft||!root()?.contains(e.target))return;
  if(e.target.id==='cNum'){const n=Math.round(+e.target.value);if(e.target.value!==''&&n>=0&&n<=99){draft.num=n;redrawFig(draft)}return}
  const id=e.target.id, v=e.target.value;
  if(id==='cName'){draft.name=v;return}
  if(id==='cH'){draft.h=+v;$('cHv').textContent=v+' cm';return}
});
document.addEventListener('change',e=>{
  if(C&&e.target.id==='cNum2'){e.target.value=C.num;return}
  if(!draft||!root()?.contains(e.target))return;
  const id=e.target.id, v=e.target.value;
  if(id==='cName'||id==='cH'||id==='cNum2')return;
  if(id==='cNum'){e.target.value=draft.num;return}
  if(id==='cCountry')draft.country=v;
  if(id==='cPos'){draft.pos=v;draft.h=HEIGHT[v][2]}
  if(id==='cYear')draft.y=v;
  render();
});

/* ---------- Pestañas ---------- */
function route(){
  const c=location.hash==='#carrera';
  $('viewQ').hidden=c;$('viewC').hidden=!c;
  $('tabQ').setAttribute('aria-current',c?'false':'page');$('tabC').setAttribute('aria-current',c?'page':'false');
}
addEventListener('hashchange',route);route();

(async()=>{
  render();
  try{const r=await fetch('data.json');DATA=await r.json()}catch(e){root().innerHTML='<p class="empty">No se pudieron cargar las plantillas. Recarga la página.</p>';return}
  YEARS=[...new Set(DATA.map(d=>d.y))].sort();
  C=load();if(C&&C.v!==1)C=null;
  if(C){C.num??=7;C.skin??=0;C.hair??='corto';C.earn??=0;if(C.phase==='pre'&&!C.opts)prepSeason()}
  render();
})();
}
