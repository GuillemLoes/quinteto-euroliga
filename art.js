/* ===== Ilustraciones: escudos ficticios, figura del jugador y escenas =====
   Todo se dibuja en SVG. Escudos inventados a partir de los colores de cada club (no son los oficiales). */
window.QHE_ART=(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// [color principal, color secundario]
const TEAM={'barcelona':['#a3183a','#1d3f8f'],'real-madrid':['#f5f5f0','#5b2a86'],'cska-moscow':['#c8202f','#1d3f8f'],'maccabi-tel-aviv':['#f2c230','#1d3f8f'],'olympiakos':['#d23a2e','#f5f5f0'],'panathinaikos':['#1f8a4c','#f5f5f0'],'ulker-fenerbahce':['#f4d01b','#1d2f6f'],'anadolu-efes':['#1e4fa0','#f5f5f0'],'vitoria':['#2b4ea2','#c8202f'],'milano':['#f5f5f0','#c8202f'],'virtus-bologna':['#151515','#f5f5f0'],'fortitudo-bologna':['#1d3f8f','#f5f5f0'],'red-star':['#d9262e','#f5f5f0'],'unicaja-malaga':['#3f9b3a','#6b2d8f'],'valencia':['#ef7d00','#151515'],'zalgiris':['#1d7a3a','#f5f5f0'],'bayern-muenchen':['#c4122f','#f5f5f0'],'alba-berlin':['#f6d200','#1d3f8f'],'partizan':['#222222','#f5f5f0'],'monaco':['#d6213a','#f5f5f0'],'villeurbanne':['#2b2b2b','#f5f5f0'],'paris-basket':['#151515','#f5f5f0'],'siena':['#a50d2c','#f5f5f0'],'treviso':['#3ca33a','#f5f5f0'],'prokom':['#f2c200','#1d3f8f'],'khimki':['#1d4e9e','#f5f5f0'],'unics-kazan':['#2f6fb5','#f5f5f0'],'brose-baskets':['#e30613','#f5f5f0'],'cibona-zagreb':['#2b6cb0','#f5f5f0'],'olimpija-ljubljana':['#3aa047','#f5f5f0'],'kuban':['#c8202f','#151515'],'triumph-moscow':['#4aa3df','#f5f5f0'],'dubai':['#151515','#c9a646'],'hapoel-tel-aviv':['#d9262e','#f5f5f0'],'galatasaray':['#a90432','#fdb912'],'darussafaka':['#f6d200','#151515'],'pau-orthez':['#1d3f8f','#f5f5f0'],'joventut':['#2e8b3e','#151515'],'estudiantes':['#4aa3df','#f5f5f0'],'aris':['#f2d230','#151515'],'aek-athens':['#f2d230','#151515'],'buducnost':['#1d3f8f','#f5f5f0'],'lietuvos-rytas':['#1d3f8f','#f5f5f0'],'vilnius':['#1d3f8f','#f5f5f0']};
const PAL=[['#ff6a00','#151515'],['#2f6fb5','#f5f5f0'],['#1f8a4c','#f5f5f0'],['#c8202f','#f5f5f0'],['#f2c230','#151515'],['#7a4bc2','#f5f5f0'],['#3aa7a3','#151515'],['#e05a8a','#151515'],['#4a6fa5','#f2c230'],['#b04a1a','#f5f5f0']];
const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const colors=slug=>TEAM[slug]||PAL[hash(slug)%PAL.length];
const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000};
const ink=h=>lum(h)>150?'#151515':'#ffffff';
const ABBR={};
function addTeams(list){list.forEach(([slug,a,b,abbr])=>{TEAM[slug]=[a,b];if(abbr)ABBR[slug]=abbr})}
function initials(name,slug){
  if(slug&&ABBR[slug])return typeof ABBR[slug]==='function'?ABBR[slug](name):ABBR[slug];
  const w=String(name).split(/\s+/).filter(x=>x&&!/^(de|del|la|el|bc|b\.c\.|basket|basketball|club|s\.k\.)$/i.test(x));
  if(w.length===1)return w[0].slice(0,3).toUpperCase();
  if(/^[A-ZÀ-Ý]{2,4}$/.test(w[0]))return w[0];
  return w.slice(0,3).map(x=>x[0]).join('').toUpperCase();
}
let uid=0;
/* Escudo ficticio: forma y dibujo según el club */
function crest(slug,name,size=28){
  const [a,b]=colors(slug), v=hash(slug)%4, id='cr'+(uid++), t=initials(name,slug), fs=t.length>3?13:t.length>2?16:19;
  const shield='M20 2 H80 Q84 2 84 6 V46 Q84 78 50 98 Q16 78 16 46 V6 Q16 2 20 2 Z';
  const shape=v===2?'<circle cx="50" cy="50" r="46"/>':`<path d="${shield}"/>`;
  const deco=v===0?`<rect x="30" y="0" width="12" height="100" fill="${b}"/><rect x="58" y="0" width="12" height="100" fill="${b}"/>`
    :v===1?`<path d="M0 100 L100 0 L100 100 Z" fill="${b}"/>`
    :v===2?`<circle cx="50" cy="50" r="34" fill="none" stroke="${b}" stroke-width="8"/>`
    :`<path d="M0 30 L50 62 L100 30 L100 48 L50 80 L0 48 Z" fill="${b}"/>`;
  const tc=v===1||v===3?ink(a):ink(a);
  return `<svg class="crest" width="${size}" height="${size}" style="width:${size}px;height:${size}px" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}">${shape}</clipPath></defs><g clip-path="url(#${id})"><rect width="100" height="100" fill="${a}"/>${deco}</g>${v===2?`<circle cx="50" cy="50" r="46" fill="none" stroke="#151515" stroke-width="4"/>`:`<path d="${shield}" fill="none" stroke="#151515" stroke-width="4"/>`}<rect x="22" y="${v===2?38:30}" width="56" height="26" rx="4" fill="#151515" opacity=".82"/><text x="50" y="${v===2?57:49}" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" font-size="${fs}" fill="#ffffff">${esc(t)}</text></svg>`;
}
/* Camiseta suelta (para la presentación o la retirada) */
function jersey(slug,num,surname,x,y,w){
  const [a,b]=colors(slug), s=w/100;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M28 0 L40 0 Q50 14 60 0 L72 0 L100 14 L92 40 L80 34 L80 120 L20 120 L20 34 L8 40 L0 14 Z" fill="${a}" stroke="${b}" stroke-width="4"/><text x="50" y="44" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" font-size="15" fill="${ink(a)}">${esc(String(surname).toUpperCase().slice(0,12))}</text><text x="50" y="96" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" font-size="46" fill="${b===a?ink(a):b}" stroke="${ink(b)}" stroke-width="${lum(a)>150&&lum(b)>150?1.5:0}">${esc(num)}</text></g>`;
}
const SKIN=['#f1c9a5','#d9a77c','#a8714a','#6b4329'];
const HAIR={rapado:'',corto:'<path d="M78 46 Q78 22 100 22 Q122 22 122 46 Q116 34 100 34 Q84 34 78 46 Z" fill="#2b1d14"/>',rizado:'<circle cx="100" cy="36" r="27" fill="#2b1d14"/>',largo:'<path d="M76 50 Q74 18 100 18 Q126 18 124 50 L128 84 Q118 70 120 48 Q110 34 100 34 Q90 34 80 48 Q82 70 72 84 Z" fill="#4a2f1c"/>'};
/* Figura del jugador. pose: dribble | hold | cup | mvp */
function figure(o){
  const [a,b]=colors(o.slug), skin=SKIN[o.skin||0], hair=HAIR[o.hair]??HAIR.corto, num=esc(o.num??7), arm=`stroke="${skin}" stroke-width="13" stroke-linecap="round" fill="none"`;
  const head=`<rect x="93" y="62" width="14" height="14" fill="${skin}"/>${o.hair==='rizado'?hair:''}<circle cx="100" cy="50" r="21" fill="${skin}"/>${o.hair!=='rizado'?hair:''}<circle cx="93" cy="50" r="2.2" fill="#151515"/><circle cx="107" cy="50" r="2.2" fill="#151515"/><path d="M93 59 Q100 ${o.pose==='dribble'?62:65} 107 59" stroke="#151515" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const legs=`<rect x="80" y="176" width="16" height="60" rx="7" fill="${skin}"/><rect x="104" y="176" width="16" height="60" rx="7" fill="${skin}"/><rect x="76" y="230" width="24" height="12" rx="5" fill="#151515"/><rect x="100" y="230" width="24" height="12" rx="5" fill="#151515"/><rect x="80" y="218" width="16" height="8" fill="#f5f5f0"/><rect x="104" y="218" width="16" height="8" fill="#f5f5f0"/>`;
  const shorts=`<path d="M72 150 H128 L132 192 H104 L100 178 L96 192 H68 Z" fill="${a}" stroke="${b}" stroke-width="3"/>`;
  const torso=`<path d="M76 74 Q100 86 124 74 L132 84 L128 156 H72 L68 84 Z" fill="${a}" stroke="${b}" stroke-width="3"/><path d="M88 74 Q100 90 112 74" fill="none" stroke="${b}" stroke-width="4"/><text x="100" y="134" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" font-size="34" fill="${b}" stroke="${ink(b)}" stroke-width="${lum(a)>150&&lum(b)>150?1:0}">${num}</text>`;
  let arms='',extra='';
  if(o.pose==='dribble'){arms=`<path d="M128 86 Q146 118 150 150" ${arm}/><path d="M72 86 Q58 116 70 138" ${arm}/>`;extra=`<g class="ball"><circle cx="152" cy="200" r="14" fill="#e8742b" stroke="#151515" stroke-width="2"/><path d="M138 200 H166 M152 186 V214" stroke="#151515" stroke-width="1.6"/></g>`}
  else if(o.pose==='hold'){arms=`<path d="M72 86 Q56 96 60 104" ${arm}/><path d="M128 86 Q144 96 140 104" ${arm}/>`;extra=`<g class="held">${jersey(o.slug,o.num??7,o.surname||'',52,92,96)}</g>`}
  else{arms=`<path d="M72 86 Q58 50 74 16" ${arm}/><path d="M128 86 Q142 50 126 16" ${arm}/>`;
    extra=o.pose==='cup'?`<g class="raise"><path d="M70 -46 H130 Q130 -6 100 4 Q70 -6 70 -46 Z" fill="#d9d9de" stroke="#8a8a92" stroke-width="3"/><path d="M70 -38 Q52 -36 58 -18 Q62 -10 74 -12" fill="none" stroke="#8a8a92" stroke-width="5"/><path d="M130 -38 Q148 -36 142 -18 Q138 -10 126 -12" fill="none" stroke="#8a8a92" stroke-width="5"/><rect x="92" y="2" width="16" height="10" fill="#8a8a92"/><rect x="80" y="10" width="40" height="10" rx="2" fill="#5a5a60"/><path d="M80 -40 Q84 -16 96 -8" stroke="#ffffff" stroke-width="4" fill="none" opacity=".7"/></g>`
      :`<g class="raise"><path d="M100 -48 L108 -30 L128 -28 L112 -16 L118 4 L100 -8 L82 4 L88 -16 L72 -28 L92 -30 Z" fill="#f3c969" stroke="#9a7420" stroke-width="3"/><rect x="88" y="4" width="24" height="14" rx="2" fill="#9a7420"/></g>`}
  return `<g class="fig"><ellipse cx="100" cy="244" rx="52" ry="8" fill="#000" opacity=".35"/>${legs}${shorts}${torso}${arms}${head}${extra}</g>`;
}
/* Escena completa para la ventana de celebración */
function scene(type,o){
  const [a,b]=colors(o.slug);
  const conf=type==='cup'||type==='mvp'?Array.from({length:34},(_,i)=>{const c=[a,b,'#ff6a00','#f3c969','#ffffff'][i%5],x=(i*53)%400,d=(i%9)*.35,s=4+(i%3)*2;return `<rect class="cf" x="${x}" y="-20" width="${s}" height="${s*1.8}" fill="${c}" style="animation-delay:${d}s"/>`}).join(''):'';
  const flashes=type==='sign'?[[60,90],[340,70],[90,200],[320,190],[200,40]].map(([x,y],i)=>`<circle class="fl" cx="${x}" cy="${y}" r="26" fill="#ffffff" style="animation-delay:${i*.45}s"/>`).join(''):'';
  const body=type==='retire'?`<g class="hang"><line x1="200" y1="0" x2="200" y2="40" stroke="#8a8a92" stroke-width="3"/><rect x="130" y="36" width="140" height="190" rx="6" fill="#151515" stroke="${b}" stroke-width="4"/>${jersey(o.slug,o.num??7,o.surname||'',150,56,100)}<text x="200" y="210" text-anchor="middle" font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" font-size="18" fill="#ffffff">${esc(o.years||'')}</text></g>`
    :`<g transform="${type==='sign'?'translate(100 46)':'translate(108 52) scale(.92)'}">${figure({...o,pose:type==='sign'?'hold':type==='cup'?'cup':type==='mvp'?'mvp':'dribble'})}</g>`;
  return `<svg class="scene s-${type}" viewBox="0 0 400 300" role="img" aria-label="${esc(o.label||'')}">
<rect width="400" height="300" fill="${a}"/><rect y="170" width="400" height="130" fill="#151515" opacity=".55"/>
<path d="M0 0 L120 0 L200 300 L80 300 Z" fill="#ffffff" opacity=".06"/><path d="M280 0 L400 0 L320 300 L200 300 Z" fill="#ffffff" opacity=".06"/>
<g opacity=".18" transform="translate(${type==='retire'?280:20} ${type==='retire'?150:150})">${crest(o.slug,o.team,130).replace('<svg ','<svg x="0" y="0" ')}</g>
${flashes}${body}${conf}</svg>`;
}
return {addTeams,colors,crest,figure,scene,jersey,initials,SKIN,HAIRS:Object.keys(HAIR)};
})();
