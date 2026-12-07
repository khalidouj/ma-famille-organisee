/* ============ L'ÉCHIQUIER (route #sanctum) — les 8 cas pratiques M1 droit pénal en mode échecs ============ */
const SXC=((window.__SX__||{}).cases)||[];
const SCR=[[0,'Pion','♟\uFE0E'],[150,'Cavalier','♞\uFE0E'],[400,'Fou','♝\uFE0E'],[800,'Tour','♜\uFE0E'],[1400,'Dame','♛\uFE0E']];
let _scI=null;
function scItems(){if(_scI)return _scI;const o=[];
 SXC.forEach(c=>{const col='#'+c.col,ctx=c.enonce,ct=c.title;
  o.push({id:`q:sx${c.n}:v`,q:c.vision.q,o:c.vision.o,a:0,e:c.vision.e,color:col,ctx,ctxTitle:ct});
  c.sorts.forEach((s,i)=>o.push({id:`q:sx${c.n}:s${i}`,q:s.q,o:s.o,a:0,e:s.e,color:col,ctx,ctxTitle:ct}));
  c.multi.forEach((s,i)=>o.push({id:`q:sx${c.n}:m${i}`,q:s.si+' — '+s.q,o:s.o,a:0,e:s.e,color:col,ctx,ctxTitle:ct}));});
 return _scI=o;}
function scS(){const s=S.sx=S.sx||{};s.mana=s.mana||0;s.p=s.p||{};s.lp=s.lp||0;s.wr=s.wr||0;return s;}
function scP(n){const s=scS();const p=s.p[n]=s.p[n]||{};p.v=p.v||0;p.f=p.f===undefined?-1:p.f;p.s=p.s||[0,0,0,0,0];p.m=p.m||[0,0,0];p.b=p.b||0;p.bl=p.bl||0;return p;}
const scCase=n=>SXC.find(c=>c.n===+n);
function scRank(m){let r=0;SCR.forEach((x,i)=>{if(m>=x[0])r=i;});return r;}
function scMana(n,why){if(!n)return;const s=scS(),r0=scRank(s.mana);s.mana+=n;addXp(Math.max(1,Math.round(n/2)));
 const r1=scRank(s.mana);toast(`♟ +${n} Elo${why?' · '+why:''}`,1400);
 if(r1>r0){setTimeout(()=>{try{confetti();}catch(e){}toast(`${SCR[r1][2]} Promotion : ${SCR[r1][1]} !`,3200);},900);}save();}
function scPct(n){const p=scP(n);return Math.round(10*(p.v?1:0)+10*(p.f>=6?1:Math.max(0,p.f)/6)+40*p.s.filter(Boolean).length/5+15*p.m.filter(Boolean).length/3+25*(p.b?1:0));}
function scTotal(){return SXC.length?Math.round(SXC.reduce((a,c)=>a+scPct(c.n),0)/SXC.length):0;}
function scBadges(){const s=scS(),all=SXC.map(c=>scP(c.n));const sk=all.reduce((a,p)=>a+p.s.filter(Boolean).length,0),mk=all.reduce((a,p)=>a+p.m.filter(Boolean).length,0);
 const B=[['first','♟','Premier coup','Réussir un premier coup',sk>=1],['vis','♙','Bonnes ouvertures','Réussir l\'ouverture des 8 parties',all.every(p=>p.v)],
  ['multi','🌿','Analyste des variantes','Réussir les 24 « Et si… »',mk>=SXC.length*3],['wr','🪶','Notation parfaite','Terminer 10 analyses écrites',s.wr>=10],
  ['perf','⚡','Mat parfait','Gagner une partie sans erreur',all.some(p=>p.b&&p.bl===1)],['day','🧩','Joueuse de puzzles','Réussir 3 puzzles du jour',s.lp>=3]];
 SXC.forEach(c=>B.push(['p'+c.n,c.em,'Mat : '+c.portail.replace(/^\S+ (du |de la |des |de l'|de )?/,''),'Mater l\'adversaire : '+c.portail,!!scP(c.n).b]));
 B.push(['all','♚','Grande Maîtresse','Gagner les 8 parties',SXC.every(c=>scP(c.n).b)]);return B;}
const scTab=(n,st)=>`#sanctum/p/${n}${st?'/'+st:''}`;
/* ---------- QCM maison ---------- */
function scAsk(box,it,o,cb){const idx=shuffle([0,1,2]);
 box.innerHTML=`${o.pre||''}<div class="sc-q">${rt(it.q)}</div><div class="sc-opts">${idx.map((k,j)=>`<button class="sc-opt" type="button" data-k="${k}" style="animation-delay:${j*80}ms"><b>${'ABC'[j]}</b><span>${rtn(it.o[k])}</span></button>`).join('')}</div><div class="sc-fb"></div>`;
 const bs=[...box.querySelectorAll('.sc-opt')];let done=false;
 const pick=b=>{if(done)return;done=true;const good=+b.dataset.k===0;
  bs.forEach(x=>{x.classList.add('lock');if(+x.dataset.k===0)x.classList.add('good');});if(!good)b.classList.add('bad');
  rec(it.id,good);const fb=box.querySelector('.sc-fb');
  fb.innerHTML=`<div class="sc-ex ${good?'ok':'ko'}"><b>${good?(o.okMsg||'♟ Bon coup !'):(o.koMsg||'💥 Coup imprécis…')}</b><br>${rt(it.e)}</div>`;
  cb(good,fb);};
 bs.forEach(b=>b.onclick=()=>pick(b));
 document.onkeydown=ev=>{const k={'1':0,'2':1,'3':2,a:0,b:1,c:2}[ev.key.toLowerCase()];if(k!==undefined&&bs[k])pick(bs[k]);if(ev.key==='Enter'){const n=box.querySelector('.sc-go');if(n)n.click();}};}
const scHead=(c,t,st)=>`<div class="sc-ban" style="--c:#${c.col}"><div class="sc-rune"></div><div class="mini" style="color:#fff;opacity:.85">PARTIE ${c.n} · ${esc(c.portail.toUpperCase())} · ${esc(t)}</div><h1>${c.em} ${esc(c.title)}</h1></div><div class="sc-nav"><button class="btn alt" type="button" onclick="go('sanctum/p/${c.n}')">♟ Partie</button><button class="btn alt" type="button" onclick="go('sanctum')">🏁 Échiquier</button>${st||''}</div>`;
/* ---------- HUB ---------- */
function viewSanctum(parts){parts=parts||[];if(!SXC.length)return viewHome();
 if(parts[0]==='p'){const c=scCase(parts[1]);if(!c)return go('sanctum');const st=parts[2]||'';
  return ({'':scPortal,vision:scVision,fils:scFils,sorts:scSorts,multi:scMulti,boss:scBoss}[st]||scPortal)(c);}
 if(parts[0]==='jour')return scDaily();
 if(parts[0]==='grimoire')return scGrimoire();
 const s=scS(),r=scRank(s.mana),nx=SCR[r+1],pr=nx?Math.round(100*(s.mana-SCR[r][0])/(nx[0]-SCR[r][0])):100;
 const bd=scBadges(),got=bd.filter(b=>b[4]).length,gr=scWeak().length;
 setApp(`<div class="sc-hero"><div class="sc-orb"><i></i><i></i><i></i><span>${SCR[r][2]}</span></div>
  <div class="mini" style="color:#fff;opacity:.8;letter-spacing:.12em">L'ÉCHIQUIER DU DROIT</div><h1>${SCR[r][1]}</h1>
  <div class="sc-mana"><i style="width:${pr}%"></i></div><p class="mini" style="color:#fff;opacity:.85">♟ <b>${800+s.mana}</b> Elo${nx?` · encore ${nx[0]-s.mana} pour devenir ${nx[1]}`:' · rang maximal'} · maîtrise <b>${scTotal()}%</b></p>
  <p class="sc-lead">Huit parties, huit affaires pénales. Lis la position, repère les cases clés, joue tes coups, explore les variantes… puis mène l'adversaire à l'<b>échec et mat</b> : 5 coups justes d'affilée, sinon la partie recommence.</p>
  <div class="row" style="justify-content:center"><button class="btn" type="button" onclick="go('sanctum/jour')">🧩 Puzzle du jour</button><button class="btn alt" type="button" onclick="go('sanctum/grimoire')">📒 Carnet d'erreurs${gr?` (${gr})`:''}</button></div></div>
  <h2>♟ Les huit parties</h2>
  <div class="sc-grid">${SXC.map(c=>{const p=scPct(c.n),b=scP(c.n).b;return `<button class="sc-por" type="button" style="--c:#${c.col};--p:${p}" onclick="go('sanctum/p/${c.n}')"><span class="sc-ring"><b>${c.em}</b></span><span class="sc-pt"><small>Partie ${c.n} · ${esc(c.portail)}${b?' · 🏆':''}</small><b>${esc(c.title)}</b><small>${esc(c.theme)}</small><span class="sc-pp">${p}%</span></span></button>`;}).join('')}</div>
  <h2>🏅 Palmarès <small class="mini">${got}/${bd.length}</small></h2>
  <div class="sc-badges">${bd.map(b=>`<div class="sc-bd ${b[4]?'on':''}" title="${esc(b[3])}"><span>${b[4]?b[1]:'🔒'}</span><b>${esc(b[2])}</b><small>${esc(b[3])}</small></div>`).join('')}</div>
  <div class="card mini" style="margin-top:16px;line-height:1.7">🔁 Tes coups ratés reviennent automatiquement dans <b>Révision</b> et <b>Points faibles</b> (répétition espacée), comme le reste de ton cours.<br>📚 Contenu tiré des 8 cas pratiques M1 (énoncés et corrigés). Relis toujours les textes officiels.</div>`);}
/* ---------- PORTAIL ---------- */
function scPortal(c){const p=scP(c.n),sk=p.s.filter(Boolean).length,mk=p.m.filter(Boolean).length;
 const T=(st,em,t,sub,done,lock)=>`<button class="sc-st ${done?'done':''} ${lock?'lock':''}" type="button" ${lock?'disabled':`onclick="go('${scTab(c.n,st).slice(1)}')"`}><span>${lock?'🔒':em}</span><div><b>${t}</b><small>${sub}</small></div><i>${done?'✓':'›'}</i></button>`;
 setApp(`${scHead(c,'La position')}
  <div class="card sc-sit"><b>♟ La position</b><p>${rtn(c.enonce)}</p></div>
  <div class="sc-path">
   ${T('vision','♙','Ouverture','choisir le bon plan',p.v)}
   ${T('fils','🔍','Lire l\'échiquier','repérer les cases clés (faits décisifs)',p.f>=6,0)}
   ${T('sorts','♞','Les 5 coups','questions + analyse écrite · '+sk+'/5',sk>=5,0)}
   ${T('multi','🌿','Variantes','3 « Et si… » · '+mk+'/3',mk>=3,sk<1)}
   ${T('boss','♚','Échec et mat','5 coups justes d\'affilée'+(p.b?' · gagnée en '+p.bl+' partie'+(p.bl>1?'s':''):''),p.b,sk<3)}
  </div>${sk<3?'<p class="mini" style="text-align:center">🔒 L\'échec et mat se débloque après 3 coups maîtrisés.</p>':''}`);}
/* ---------- VISION ---------- */
function scVision(c){const p=scP(c.n);setApp(`${scHead(c,'Ouverture')}<div class="card"><div id="scb"></div></div>`);
 scAsk($('#scb'),scItems().find(x=>x.id===`q:sx${c.n}:v`),{pre:`<div class="sc-tag">♙ Choisis ton ouverture</div><details class="ctx" style="margin:8px 0"><summary><b>♟ Revoir la position</b></summary>${rtn(c.enonce)}</details>`,okMsg:'♙ Belle ouverture !',koMsg:'🌫️ Ouverture douteuse…'},(ok,fb)=>{
  if(ok&&!p.v){p.v=1;scMana(15,'Ouverture');}
  fb.insertAdjacentHTML('beforeend',`<div class="row"><button class="btn sc-go" type="button" onclick="go('sanctum/p/${c.n}/fils')">🔍 Lire l\'échiquier ➜</button>${ok?'':`<button class="btn alt" type="button" onclick="scVision(scCase(${c.n}))">🔁 Réessayer</button>`}</div>`);});}
/* ---------- FILS DU TEMPS ---------- */
function scFils(c){const p=scP(c.n);const F=shuffle(c.faits.map((f,i)=>({t:f[0],d:f[1],w:f[2]})));const sel=new Set();
 const draw=res=>{setApp(`${scHead(c,'Lire l\'échiquier')}<div class="card"><div class="sc-tag">🔍 Cases clés</div><p>Touche les faits qui <b>comptent vraiment</b> pour la qualification : ce sont tes cases clés. Les autres sont du décor.</p>
  <div class="sc-fils">${F.map((f,i)=>{const on=sel.has(i);let cl=on?'on':'';let why='';if(res){cl=f.d&&on?'ok':(!f.d&&!on)?'ok2':f.d?'miss':'bad';why=`<small>${f.d?(on?'🎯 Case clé — ':'⚠️ Case clé manquée — '):(on?'🚫 Fausse piste — ':'🌫️ Simple décor — ')}${rtn(f.w)}</small>`;}
   return `<button type="button" class="sc-fil ${cl}" data-i="${i}" ${res?'disabled':''}><span>${res?'':(on?'♟':'◯')}</span><div>${rtn(f.t)}${why}</div></button>`;}).join('')}</div>
  ${res?`<div class="sc-ex ${res.n>=6?'ok':'ko'}"><b>${res.n>=6?'🌟 Bonne lecture de la position !':'🌀 Quelques cases clés t\'ont échappé.'}</b> ${res.n}/8 faits bien classés.</div>`:''}
  <div class="row">${res?`<button class="btn sc-go" type="button" onclick="go('sanctum/p/${c.n}/sorts')">♞ Jouer les coups ➜</button><button class="btn alt" type="button" id="rp">🔁 Rejouer</button>`:`<button class="btn" type="button" id="wv">🎯 Valider ma lecture</button>`}</div></div>`);
  if(res){$('#rp').onclick=()=>scFils(c);return;}
  document.querySelectorAll('.sc-fil').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);b.classList.toggle('on');b.firstElementChild.textContent=sel.has(i)?'♟':'◯';});
  $('#wv').onclick=()=>{let n=0;F.forEach((f,i)=>{if(!!f.d===sel.has(i))n++;});const best=p.f;if(n>best){scMana((n-Math.max(0,best))*3,'Lecture');p.f=n;}else if(p.f<0)p.f=n;save();draw({n});};};
 draw(null);}
/* ---------- SORTS (QCM + atelier) ---------- */
function scSorts(c,k){let i=k||0;const p=scP(c.n);
 const step=()=>{if(i>=c.sorts.length)return end();const s=c.sorts[i];
  setApp(`${scHead(c,'Les coups')}<div class="card"><div class="sc-prog"><i style="width:${i/5*100}%"></i></div><div class="sc-tag">♞ Coup ${i+1}/5 · ${esc(s.k.replace(/^Sort (du |de la |des |de l'|de |d')?/,''))}</div><div id="scb"></div></div>`);
  scAsk($('#scb'),scItems().find(x=>x.id===`q:sx${c.n}:s${i}`),{},(ok,fb)=>{
   if(ok&&!p.s[i]){p.s[i]=1;scMana(10,'Coup juste');}else if(ok)addXp(2);save();
   fb.insertAdjacentHTML('beforeend',`<details class="sc-wk" id="wk"><summary>✍️ Analyse écrite <small>(+ Elo bonus)</small></summary><p class="mini">Comme à l'examen : rédige ta réponse en 2 à 4 phrases, <b>avant</b> de voir le corrigé.</p><textarea id="wt" rows="5" placeholder="Ta réponse rédigée…"></textarea><div class="row"><button class="btn" type="button" id="wr">📜 Révéler le corrigé</button></div><div id="wc"></div></details>
    <div class="row"><button class="btn sc-go" type="button" id="nx">${i>=4?'🏁 Terminer les coups':'Coup suivant ➜'}</button></div>`);
   $('#nx').onclick=()=>{i++;step();};
   $('#wr').onclick=()=>{$('#wr').remove();$('#wc').innerHTML=`<div class="sc-cor"><b>📜 Corrigé</b><p>${rt(s.c)}</p></div><div class="mini" style="margin:8px 0 4px"><b>Auto-évaluation</b> — coche ce que ta réponse contenait :</div>${s.r.map((x,j)=>`<label class="sc-ck"><input type="checkbox" class="rk" data-j="${j}"><span>${rtn(x)}</span></label>`).join('')}<div class="row"><button class="btn alt" type="button" id="wv">✅ Valider mon évaluation</button></div>`;
    $('#wv').onclick=()=>{const n=document.querySelectorAll('.rk:checked').length;$('#wv').remove();const s2=scS();const first=!(p.w||(p.w=[0,0,0,0,0]))[i];if(first){p.w[i]=1;s2.wr=(s2.wr||0)+1;}scMana(first?n*4:0,n===3?'Réponse complète':'Atelier');toast(n===3?'🪶 Réponse complète, bravo !':'🪶 Relis le corrigé et recommence si besoin',1800);};};});};
 const end=()=>{const n=p.s.filter(Boolean).length;confettiMaybe(n>=4);
  setApp(`${scHead(c,'Les coups')}<div class="card" style="text-align:center"><div class="big">${n}/5</div><h2>${n>=5?'Tous les coups maîtrisés !':n>=3?'L\'adversaire est à ta portée…':'Encore quelques coups à travailler'}</h2><p class="mini">Les coups ratés reviennent dans ta Révision.</p><div class="row" style="justify-content:center"><button class="btn" type="button" onclick="go('sanctum/p/${c.n}/multi')">🌿 Variantes ➜</button>${n>=3?`<button class="btn" type="button" onclick="go('sanctum/p/${c.n}/boss')">♚ Chercher le mat</button>`:''}<button class="btn alt" type="button" onclick="scSorts(scCase(${c.n}))">🔁 Refaire</button></div></div>`);};
 step();}
function confettiMaybe(b){if(b)try{confetti();}catch(e){}}
/* ---------- MULTIVERS ---------- */
function scMulti(c){let i=0;const p=scP(c.n);
 const step=()=>{if(i>=3){const n=p.m.filter(Boolean).length;confettiMaybe(n>=3);setApp(`${scHead(c,'Variantes')}<div class="card" style="text-align:center"><div class="big">${n}/3</div><h2>${n>=3?'Tu maîtrises les variantes !':'Certaines variantes te résistent…'}</h2><div class="row" style="justify-content:center">${(p.s.filter(Boolean).length>=3)?`<button class="btn" type="button" onclick="go('sanctum/p/${c.n}/boss')">♚ Chercher le mat ➜</button>`:`<button class="btn" type="button" onclick="go('sanctum/p/${c.n}/sorts')">♞ Retour aux coups</button>`}<button class="btn alt" type="button" onclick="scMulti(scCase(${c.n}))">🔁 Refaire</button></div></div>`);return;}
  const m=c.multi[i];setApp(`${scHead(c,'Variantes')}<div class="card sc-mv"><div class="sc-prog"><i style="width:${i/3*100}%"></i></div><div id="scb"></div></div>`);
  scAsk($('#scb'),scItems().find(x=>x.id===`q:sx${c.n}:m${i}`),{pre:`<div class="sc-tag">🌿 Variante ${i+1}/3</div><div class="sc-si">${rtn(m.si)}</div>`,okMsg:'🌿 Variante maîtrisée !',koMsg:'🌀 Cette variante t\'a piégée…'},(ok,fb)=>{
   if(ok&&!p.m[i]){p.m[i]=1;scMana(12,'Variante');}save();
   fb.insertAdjacentHTML('beforeend',`<div class="row"><button class="btn sc-go" type="button" id="nx">${i>=2?'🏁 Terminer':'Variante suivante ➜'}</button></div>`);$('#nx').onclick=()=>{i++;step();};});};
 step();}
/* ---------- BOUCLE TEMPORELLE (gardien & boucle du jour) ---------- */
function scLoop(o){const need=o.need||5;let loop=1,k=0,seq=[];
 const draw=()=>{seq=shuffle(o.pool).slice(0,need);k=0;step();};
 const step=()=>{if(k>=need)return win();const it=seq[k];
  o.render(`${o.head}<div class="card sc-loop"><div class="sc-lp"><span class="pill">♟ Partie n° ${loop}</span><span class="pill">🎯 ${k}/${need} coups</span></div><div class="sc-chain">${Array.from({length:need},(_,j)=>`<i class="${j<k?'on':''}"></i>`).join('')}</div><div id="scb"></div></div>`);
  const hint=loop>=3?`<details class="sc-hint"><summary>🎓 Conseil du coach (dès la partie 3)</summary>${rt(it.e.split('. ')[0]+'.')}</details>`:'';
  scAsk($('#scb'),it,{pre:hint,okMsg:'⚡ Coup précis !',koMsg:'💥 Tu perds la partie !'},(ok,fb)=>{
   if(ok){k++;fb.insertAdjacentHTML('beforeend',`<div class="row"><button class="btn sc-go" type="button" id="nx">${k>=need?'♚ Donner le mat':'Coup suivant ➜'}</button></div>`);$('#nx').onclick=step;}
   else{fb.insertAdjacentHTML('beforeend',`<div class="sc-cut">Tu étais à <b>${k}/${need}</b>. On remet les pièces en place…</div><div class="row"><button class="btn sc-go" type="button" id="nx">🔁 Nouvelle partie (n° ${loop+1})</button><button class="btn alt" type="button" onclick="${o.back}">🏳️ Abandonner</button></div>`);$('#nx').onclick=()=>{loop++;draw();};}});};
 const win=()=>{try{confetti();}catch(e){}o.onWin(loop);};
 draw();}
function scBoss(c){const p=scP(c.n);const pool=scItems().filter(x=>x.id.startsWith(`q:sx${c.n}:s`)||x.id.startsWith(`q:sx${c.n}:m`));
 scLoop({pool,need:5,back:`go('sanctum/p/${c.n}')`,render:h=>setApp(h),head:scHead(c,'Échec et mat')+`<div class="sc-boss">♚ <b>${esc(c.portail)}</b> : mène l'adversaire à l'échec et mat. 5 coups justes d'affilée, sinon la partie recommence.</div>`,
  onWin:loops=>{const first=!p.b;if(first||loops<p.bl){p.bl=loops;}p.b=1;const g=first?Math.max(30,80-(loops-1)*15):5;scMana(g,loops===1?'Mat parfait':'Échec et mat');
   setApp(`${scHead(c,'Victoire')}<div class="card sc-win"><div class="sc-orb"><i></i><i></i><i></i><span>♚\uFE0E</span></div><h2>Échec et mat !</h2><p>${loops===1?'⚡ <b>Mat parfait</b> : sans une seule erreur.':`Gagnée en <b>${loops}</b> parties — chaque erreur t'a rapprochée de la maîtrise.`}</p><p class="mini">Partie maîtrisée à <b>${scPct(c.n)}%</b>.</p><div class="row" style="justify-content:center">${c.n<8?`<button class="btn" type="button" onclick="go('sanctum/p/${c.n+1}')">♟ Partie suivante ➜</button>`:''}<button class="btn alt" type="button" onclick="go('sanctum')">🏁 Échiquier</button><button class="btn alt" type="button" onclick="scBoss(scCase(${c.n}))">🔁 Rejouer</button></div></div>`);}});}
/* ---------- BOUCLE DU JOUR ---------- */
function scDaily(){const all=scItems();const due=shuffle(all.filter(x=>isDue(x.id)));const pool=due.length>=8?due.slice(0,12):shuffle(all).slice(0,12);
 const head=`<div class="sc-ban" style="--c:#6a1b9a"><div class="sc-rune"></div><div class="mini" style="color:#fff;opacity:.85">ENTRAÎNEMENT MIXTE</div><h1>🧩 Puzzle du jour</h1></div><div class="sc-nav"><button class="btn alt" type="button" onclick="go('sanctum')">🏁 Échiquier</button></div><div class="sc-boss">${due.length>=8?'🔁 Tes coups à revoir aujourd\'hui, toutes parties mêlées.':'🎲 Des coups de toutes les parties, mélangés.'} 5 coups justes d'affilée pour gagner.</div>`;
 scLoop({pool,need:5,back:`go('sanctum')`,render:h=>setApp(h),head,onWin:loops=>{const s=scS();s.lp=(s.lp||0)+1;scMana(Math.max(15,40-(loops-1)*8),'Puzzle du jour');
  setApp(`${head.split('<div class="sc-boss">')[0]}<div class="card sc-win"><div class="sc-orb"><i></i><i></i><i></i><span>🧩</span></div><h2>Puzzle résolu !</h2><p>${loops===1?'⚡ Du premier coup.':`En ${loops} parties.`}</p><div class="row" style="justify-content:center"><button class="btn" type="button" onclick="go('sanctum/jour')">🔁 Un autre puzzle</button><button class="btn alt" type="button" onclick="go('sanctum')">🏁 Échiquier</button></div></div>`);}});}
/* ---------- GRIMOIRE ---------- */
function scWeak(){return scItems().filter(x=>{const it=S.items[x.id];return it&&it.ko>0&&it.box<=2;});}
function scGrimoire(){const w=scWeak();
 setApp(`<div class="sc-ban" style="--c:#8e24aa"><div class="sc-rune"></div><div class="mini" style="color:#fff;opacity:.85">TES COUPS À TRAVAILLER</div><h1>📒 Carnet d'erreurs</h1></div><div class="sc-nav"><button class="btn alt" type="button" onclick="go('sanctum')">🏁 Échiquier</button></div><div class="card" id="gr"></div>`);
 if(!w.length){$('#gr').innerHTML=`<div style="text-align:center"><div class="big">✨</div><h2>Carnet vide</h2><p>Aucun coup à retravailler pour le moment. Continue à jouer tes parties !</p></div>`;return;}
 runQuiz($('#gr'),w,{title:'Carnet d\'erreurs',color:'#8e24aa',shuffleQ:true});}
