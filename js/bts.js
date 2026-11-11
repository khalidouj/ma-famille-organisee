/* ---------- BTS ESF (espace Ichrak) ---------- */
const ICH_H='5043221f6b4f7aaa98350630b78f6c4030fd3e8be87e8c4645fc63e5e472dd0f';
const ICH=window.__ICH__||{mods:[],method:null};
const stHome=()=>S.stl==='i'?'bts':'etudes';
const btM=n=>ICH.mods.find(m=>m.n===+n);
const btQ=m=>m.quiz.map((q,i)=>({...q,id:`q:b${m.n}:${i}`,color:m.color,mod:m.n}));
const btF=m=>m.flash.map((f,i)=>({id:`f:b${m.n}:${i}`,front:f[0],back:f[1],color:m.color,mod:m.n}));
const btAllQ=()=>ICH.mods.flatMap(btQ);
const btAllF=()=>ICH.mods.flatMap(btF);
const btNorm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function btPg(n){S.bpg=S.bpg||{};const g=S.bpg[n]=S.bpg[n]||{r:0,c:[]};if(!g.c)g.c=[];return g;}
function btParts(m){const g=btPg(m.n),fl=btF(m),qs=btQ(m);let qm=0;qs.forEach(x=>{const k=(S.items[x.id]||{}).box||0;qm+=k>=3?1:k===2?.5:0;});
 return {r:g.r?1:0,c:Math.min(1,g.c.length/m.blocks.length),f:fl.length?fl.filter(x=>S.items[x.id]).length/fl.length:0,q:qs.length?qm/qs.length:0};}
const btProg=m=>{const p=btParts(m);return Math.round(25*(p.r+p.c+p.f+p.q));};
const btAll=()=>ICH.mods.length?Math.round(ICH.mods.reduce((a,m)=>a+btProg(m),0)/ICH.mods.length):0;
const btWeak=()=>btAllQ().filter(x=>{const it=S.items[x.id];return it&&it.ko>0&&it.box<=2;}).sort((a,b)=>S.items[b.id].ko-S.items[a.id].ko);
const btFocus=()=>[...ICH.mods].sort((a,b)=>btProg(a)-btProg(b)).find(m=>btProg(m)<100)||ICH.mods[0];
function btNext(m){const p=btParts(m);return p.r<1?'resume':p.c<1?'cours':p.f<1?'cartes':'quiz';}
function btDaily(n=15){const all=btAllQ();let out=shuffle(all.filter(x=>isDue(x.id))).slice(0,n);
 if(out.length<n){const f=btFocus();const un=btQ(f).filter(x=>!S.items[x.id]).concat(shuffle(all.filter(x=>!S.items[x.id]&&x.mod!==f.n)));for(const x of un){if(out.length>=n)break;if(!out.includes(x))out.push(x);}}
 if(out.length<n){const low=all.filter(x=>S.items[x.id]&&!out.includes(x)).sort((a,b)=>S.items[a.id].box-S.items[b.id].box);for(const x of low){if(out.length>=n)break;out.push(x);}}
 return shuffle(out);}
function btsDashCard(){if(S.stl!=='i'||!ICH.mods.length)return '';const f=btFocus(),dl=daysLeft();
 return `<div class="plan stdash" onclick="go('bts')" style="cursor:pointer"><h3>🎓 BTS ESF</h3><div class="mini">Avancement <b>${btAll()}%</b>${S.exam&&dl!==null&&dl>=0?' · 📅 J-'+dl:''} · prochain module : ${f.emoji} ${esc(f.title)}</div><div class="row" style="margin-top:8px"><button class="btn" onclick="event.stopPropagation();go('bts/today')">🎯 Session du jour</button><button class="btn alt" onclick="event.stopPropagation();go('bts/m/${f.n}/${btNext(f)}')">▶️ Continuer</button></div></div>`;}
function viewBts(p){
 if(!ICH.mods.length){setApp('<div class="card">Contenu indisponible pour le moment. Réessaie après une mise à jour de l’appli.</div>');return;}
 const s=p[0]||'';
 if(s==='m')return btMod(p[1],p[2]||'resume');
 if(s==='rev')return btReview();
 if(s==='weak')return btWeakView();
 if(s==='exam')return btExam();
 if(s==='today')return btToday();
 if(s==='fiches')return btFiches();
 if(s==='meth')return btMeth();
 if(s==='search')return btSearch();
 return btHome();}
const btBar=(t,c,sub)=>`<div class="banner" style="--c:${c}"><h1>${t}</h1>${sub?`<div class="mini" style="color:#fff;opacity:.9">${sub}</div>`:''}</div><div class="row noprint" style="margin:6px 0"><button class="btn alt" onclick="go('bts')">🏠 BTS ESF</button></div>`;
function btHome(){
 const qs=btAllQ(),fs=btAllF(),due=qs.filter(x=>isDue(x.id)).length+fs.filter(x=>isDue(x.id)).length,w=btWeak().length,ov=btAll(),dl=daysLeft(),f=btFocus();
 const cd=(S.exam&&dl!==null&&dl>=0)?` · 📅 <b>J-${dl}</b>`:'';
 const T=(h,i,t,sm,bd)=>`<button class="sxt" type="button" onclick="go('bts/${h}')"><span class="sxti">${i}</span><b>${t}</b><small>${sm}</small>${bd?`<span class="mbadge">${bd}</span>`:''}</button>`;
 const doms=[...new Set(ICH.mods.map(m=>m.domaine))];
 setApp(`<div data-nt><div class="hero sxhero" style="background:linear-gradient(135deg,#0d47a1,#6a1b9a)">
  <h1>🎓 BTS ESF</h1>
  <p class="mini" style="color:#fff;opacity:.9">Préparation à l’examen · avancement <b>${ov}%</b>${cd}</p>
  <div class="gbar" style="background:rgba(255,255,255,.25)"><i style="width:${ov}%"></i></div>
  <div class="row"><button class="btn" onclick="go('bts/m/${f.n}/${btNext(f)}')">▶️ Continuer · module ${f.n}</button><button class="btn alt" onclick="go('bts/today')">🎯 Session du jour</button></div></div>
  <div class="sxtg">
   ${T('rev','🔁','Révision',due?due+' à revoir':'à jour',due>0?due:0)}
   ${T('weak','🎯','Points faibles',w?w+' à corriger':'aucun',w>0?w:0)}
   ${T('exam','📝','Examen blanc','QCM chronométré','')}
   ${T('fiches','🗂️','Résumés','les 7 matières','')}
   ${T('meth','✍️','Mon devoir','méthode & notions','')}
   ${T('search','🔎','Chercher','dans les cours','')}
  </div>
  ${doms.map(d=>`<h2>${esc(d)}</h2><div class="sxst">${ICH.mods.filter(m=>m.domaine===d).map(m=>`<div class="stc" style="--c:#${m.color}" onclick="go('bts/m/${m.n}')"><span class="em">${m.emoji}</span><div class="stcb"><b>Module ${m.n}</b><span class="mini">${esc(m.title)}</span><div class="gbar"><i style="width:${btProg(m)}%;background:#${m.color}"></i></div></div><span class="stcp">${btProg(m)}%</span></div>`).join('')}</div>`).join('')}
  <details class="mesec" ${S.exam?'':'open'}><summary><span>🗓️</span><b>Mon examen</b><i>›</i></summary><div class="mebody">
   <div class="plan"><h3>📅 Date de mon examen</h3><div class="row"><input type="date" class="srch" id="btExd" value="${esc(S.exam||'')}" style="max-width:220px"></div>
   <div class="mini" style="margin-top:6px">${S.exam&&dl!==null?(dl>=0?`Il reste <b>${dl} jour${dl>1?'s':''}</b>. ${dl>0?`Pour finir les 7 modules : environ <b>${Math.max(1,Math.ceil(dl/7))} module${Math.ceil(dl/7)>1?'s':''} par semaine</b> si tu veux tout revoir une fois.`:''}`:'Cette date est passée : mets-en une nouvelle.'):'Indique la date : le compte à rebours apparaît sur l’accueil.'}</div></div>
   <div class="mini" style="line-height:1.7;margin-top:10px"><b>Méthode :</b> 1) lis le résumé · 2) parcours le cours · 3) flashcards (cache la réponse, essaie de te souvenir) · 4) QCM · 5) tes erreurs reviennent automatiquement dans « Révision ».</div></div></details>
  <p class="mini" style="margin-top:14px">Contenu tiré uniquement de tes cours CNED (7 modules). Les QCM servent à t’entraîner : l’évaluation officielle est un <b>développement rédigé</b>, voir « Mon devoir ».</p></div>`);
 const d=$('#btExd');if(d)d.onchange=()=>{S.exam=d.value;S.exm={};save();btHome();};}
function btMod(n,tab){const m=btM(n);if(!m)return btHome();
 tab=['resume','cours','cartes','quiz'].includes(tab)?tab:'resume';
 const p=btParts(m),tabs=[['resume','📋 Résumé','r'],['cours','📖 Cours','c'],['cartes','🃏 Flashcards','f'],['quiz','🎯 QCM','q']];
 setApp(`<div data-nt style="--c:#${m.color}"><div class="banner"><div class="mini" style="color:#fff;opacity:.85">MODULE ${m.n} · ${esc(m.domaine.toUpperCase())} · ${esc(m.pages.toUpperCase())}</div><h1>${m.emoji} ${esc(m.title)}</h1></div>
  <div class="bref"><b>🔎 En bref</b><br>${rtn(m.bref)}</div>
  <div class="tabs">${tabs.map(([k,l,pk])=>{const v=p[pk];const lab=v>=1?' ✓':v>0?' '+Math.round(v*100)+'%':'';return `<button class="tab ${k===tab?'on':''}" onclick="go('bts/m/${m.n}/${k}')">${l}${lab}</button>`;}).join('')}<button class="tab" onclick="go('bts')" style="margin-left:auto">🏠</button></div>
  <div id="pane"></div></div>`);
 ({resume:()=>btResume(m),cours:()=>btCours(m),cartes:()=>runCards($('#pane'),btF(m),'#'+m.color),quiz:()=>runQuiz($('#pane'),btQ(m),{title:'BTS · Module '+m.n,color:'#'+m.color,shuffleQ:true,onEnd:()=>{}})})[tab]();}
function btResume(m){const g=btPg(m.n);
 $('#pane').innerHTML=`<div>${m.resume.map(r=>`<div class="pt in">${rtn(r)}</div>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn ${g.r?'alt':''}" id="btRd" type="button">${g.r?'✅ Résumé lu':'✅ J’ai relu ce résumé'}</button><button class="btn alt" type="button" onclick="go('bts/m/${m.n}/cours')">📖 Voir le cours</button></div>`;
 $('#btRd').onclick=()=>{if(!g.r){g.r=1;save();addXp(5);}toast('Résumé validé ✅');btMod(m.n,'resume');};}
function btCours(m){const g=btPg(m.n);const mk=k=>{if(!g.c.includes(k)){g.c.push(k);save();}};
 $('#pane').innerHTML=`<div class="row" style="margin:0 0 8px"><button class="btn alt" id="ao" type="button">📂 Tout ouvrir</button></div>`+m.blocks.map((b,i)=>`<div class="acc ${i===0?'open':''}"><button type="button">${rtn(b.h)}</button><div class="body">${b.items.map(it=>typeof it==='string'?`<div class="pt">${rtn(it)}</div>`:it.key?`<div class="call key">⭐ <b>À retenir :</b> ${rtn(it.key)}</div>`:it.tip?`<div class="call tip">⚠️ <b>Piège :</b> ${rtn(it.tip)}</div>`:'').join('')}</div></div>`).join('');
 mk(0);
 document.querySelectorAll('#pane .acc>button').forEach((b,k)=>b.onclick=()=>{b.parentElement.classList.toggle('open');if(b.parentElement.classList.contains('open'))mk(k);observe();});
 $('#ao').onclick=()=>{document.querySelectorAll('#pane .acc').forEach((a,k)=>{a.classList.add('open');mk(k);});observe();addXp(5);};
 observe();}
function btFiches(){
 setApp(`<div data-nt>${btBar('🗂️ Résumés des 7 modules','#00695c','L’essentiel de chaque matière, à relire avant l’examen')}
  <div class="row noprint"><button class="btn alt" id="fo" type="button">📂 Tout ouvrir</button><button class="btn alt" onclick="window.print()" type="button">🖨️ Imprimer</button></div>
  ${ICH.mods.map(m=>`<div class="acc" style="--c:#${m.color}"><button type="button">${m.emoji} Module ${m.n} · ${esc(m.title)}</button><div class="body">${m.resume.map(r=>`<div class="pt in">${rtn(r)}</div>`).join('')}<div class="row noprint"><button class="btn alt" type="button" onclick="go('bts/m/${m.n}/cours')">📖 Cours complet</button></div></div></div>`).join('')}</div>`);
 document.querySelectorAll('#app .acc>button').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));
 $('#fo').onclick=()=>document.querySelectorAll('#app .acc').forEach(a=>a.classList.add('open'));}
function btReview(){const qs=btAllQ().filter(x=>isDue(x.id)),fs=btAllF().filter(x=>isDue(x.id));
 const ids=new Set(btAllQ().concat(btAllF()).map(x=>x.id));
 const boxes=[1,2,3,4,5].map(b=>Object.entries(S.items).filter(([k,i])=>ids.has(k)&&i.box===b).length);
 setApp(`<div data-nt>${btBar('🔁 Révision espacée','#2e7d32')}
 <p>Méthode de <b>Leitner</b> : une bonne réponse fait monter la carte de boîte (rappel de plus en plus espacé : 1, 3, 7, 16 jours) ; une erreur la ramène en boîte 1.</p>
 <div class="grid2">${boxes.map((n,i)=>`<div class="card" style="text-align:center"><div class="big" style="font-size:2rem">${n}</div>Boîte ${i+1}</div>`).join('')}</div>
 <div class="row"><button class="btn" id="rq" ${qs.length?'':'disabled'}>🎯 Questions à réviser (${qs.length})</button><button class="btn alt" id="rf" ${fs.length?'':'disabled'}>🃏 Flashcards à réviser (${fs.length})</button></div>
 ${!qs.length&&!fs.length?'<p>🎉 Rien à réviser pour le moment. Fais d’abord des QCM ou des flashcards : tes erreurs reviendront ici.</p>':''}<div id="ex"></div></div>`);
 $('#rq').onclick=()=>runQuiz($('#ex'),qs,{title:'BTS · Révision espacée',color:'#2e7d32',shuffleQ:true});
 $('#rf').onclick=()=>runCards($('#ex'),fs,'#2e7d32');}
function btWeakView(){const w=btWeak(),by={};
 w.forEach(x=>{const m=btM(x.mod);const k='Module '+m.n+' · '+m.title;(by[k]=by[k]||[]).push(x);});
 setApp(`<div data-nt>${btBar('🎯 Points faibles','#c62828','Les questions que tu rates encore')}
 ${w.length?`<div class="row"><button class="btn" id="wk" type="button">🎯 Refaire mes ${w.length} points faibles</button></div>`:'<div class="card">Aucun point faible pour l’instant 🎉 Fais quelques QCM : les questions ratées apparaîtront ici.</div>'}
 <div id="ex"></div>
 ${Object.entries(by).map(([k,l])=>`<h3>${esc(k)} <span class="mini">· ${l.length}</span></h3>`+l.map(x=>{const tf=x.o===undefined;const right=tf?(x.a?'Vrai':'Faux'):x.o[x.a];return `<details class="card" style="margin:8px 0"><summary><b>${rtn(x.q)}</b> <span class="mini">· raté ${S.items[x.id].ko}×</span></summary><p><span style="color:var(--ok)">✔ ${rtn(right)}</span></p><p class="mini">${rtn(x.e||'')}${x.p?' (cours p. '+x.p+')':''}</p></details>`;}).join('')).join('')}</div>`);
 const b=$('#wk');if(b)b.onclick=()=>{$('#ex').scrollIntoView();runQuiz($('#ex'),w,{title:'BTS · Points faibles',color:'#c62828',shuffleQ:true});};}
function btToday(){const set=btDaily(15);
 setApp(`<div data-nt>${btBar('🎯 Ma session du jour','#2e7d32','Un mélange de questions à revoir et de nouveautés')}<div id="ex"></div></div>`);
 runQuiz($('#ex'),set,{title:'BTS · Session du jour',color:'#2e7d32'});}
function btExam(){const doms=[...new Set(ICH.mods.map(m=>m.domaine))],all=btAllQ();
 setApp(`<div data-nt>${btBar('📝 Examen blanc','#b71c1c','QCM pour vérifier que tu maîtrises les notions')}
 <p>L’évaluation officielle est un <b>développement structuré</b> rédigé (voir « Mon devoir »). Ces QCM chronométrés te servent à savoir si les <b>notions à mobiliser</b> sont solides.</p>
 <div class="row"><button class="btn" id="bl" type="button">⏱️ Examen blanc (20 questions, 20 min)</button><button class="btn alt" id="mx" type="button">🧩 Série mixte (40 questions)</button></div>
 <h3>Par domaine</h3><div class="row">${doms.map((d,i)=>`<button class="btn alt" data-d="${i}" type="button">${esc(d)} (15)</button>`).join('')}</div><div id="ex"></div></div>`);
 const go2=(l,o)=>{$('#ex').scrollIntoView({behavior:'smooth'});runQuiz($('#ex'),l,{color:'#b71c1c',...o});};
 $('#bl').onclick=()=>go2(shuffle(all).slice(0,20),{title:'BTS · Examen blanc',minutes:20});
 $('#mx').onclick=()=>go2(shuffle(all).slice(0,40),{title:'BTS · Série mixte'});
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const d=doms[+b.dataset.d];go2(shuffle(all.filter(x=>btM(x.mod).domaine===d)).slice(0,15),{title:'BTS · '+d});});}
function btMeth(){const M=ICH.method;if(!M){setApp('<div class="card">Page indisponible.</div>');return;}
 setApp(`<div data-nt>${btBar('✍️ '+esc(M.title),'#4527a0')}
 <div class="bref" style="--c:#4527a0"><b>🔎 À savoir</b><br>${rtn(M.intro)}</div>
 <div class="call tip">⚠️ ${rtn(M.avertissement)}</div>
 <h2>🧭 La méthode, pas à pas</h2>
 ${M.steps.map((s,i)=>`<div class="acc ${i===0?'open':''}" style="--c:#4527a0"><button type="button">${rtn(s.h)}</button><div class="body">${s.items.map(t=>`<div class="pt in">${rtn(t)}</div>`).join('')}</div></div>`).join('')}
 <h2>✅ Ce que le correcteur regarde</h2><div class="card"><ul class="btl">${M.grille.map(g=>`<li>${rtn(g)}</li>`).join('')}</ul></div>
 <h2>📚 Les 3 étapes du devoir : questions et notions à mobiliser</h2>
 ${M.etapes.map(e=>`<div class="card" style="margin:10px 0"><h3 style="margin:0 0 4px">${rtn(e.h)}</h3><div class="mini">Type de travail : ${rtn(e.type)}</div>
  <div style="margin-top:8px"><b>Questions à te poser</b><ul class="btl">${e.questions.map(q=>`<li>${rtn(q)}</li>`).join('')}</ul></div>
  <div><b>Notions à mobiliser</b><ul class="btl">${e.notions.map(n=>{const m=btM(n.m);return `<li>${m?`<a href="#bts/m/${m.n}/cours" class="pill" style="text-decoration:none">${m.emoji} Module ${m.n}</a> `:''}${rtn(n.t)}</li>`;}).join('')}</ul></div>
  <div class="call key">💡 ${rtn(e.conseil)}</div></div>`).join('')}
 <h2>🚫 Erreurs à éviter</h2><div class="card"><ul class="btl">${M.erreurs.map(g=>`<li>${rtn(g)}</li>`).join('')}</ul></div></div>`);
 document.querySelectorAll('#app .acc>button').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));}
function btSearch(){
 setApp(`<div data-nt>${btBar('🔎 Chercher dans les cours','#37474f')}<input class="srch" id="bq" placeholder="Un mot, une notion… (ex : diagnostic, CCAS, Erikson)" autocomplete="off"><div id="br" style="margin-top:10px"></div></div>`);
 const inp=$('#bq'),out=$('#br');
 const run=()=>{const q=btNorm(inp.value.trim());if(q.length<2){out.innerHTML='<div class="mini">Tape au moins 2 lettres.</div>';return;}
  const hits=[];ICH.mods.forEach(m=>{
   m.resume.forEach(r=>{if(btNorm(r).includes(q))hits.push([m,'resume','Résumé',r]);});
   m.blocks.forEach(b=>{b.items.forEach(it=>{const t=typeof it==='string'?it:(it.key||it.tip||'');if(t&&btNorm(t).includes(q))hits.push([m,'cours',b.h,t]);});});
   m.flash.forEach(f=>{if(btNorm(f[0]+' '+f[1]).includes(q))hits.push([m,'cartes','Flashcard',f[0]+' → '+f[1]]);});});
  const sn=t=>{t=t.replace(/\*\*/g,'');const i=btNorm(t).indexOf(q);const a=Math.max(0,i-60);return (a?'… ':'')+t.slice(a,a+200)+(t.length>a+200?' …':'');};
  out.innerHTML=hits.length?`<div class="mini">${hits.length} résultat${hits.length>1?'s':''}${hits.length>40?' (40 premiers)':''}</div>`+hits.slice(0,40).map(([m,tab,h,t])=>`<div class="card" style="margin:8px 0;cursor:pointer" onclick="go('bts/m/${m.n}/${tab}')"><div class="mini">${m.emoji} Module ${m.n} · ${rtn(h)}</div><div>${rtn(sn(t))}</div></div>`).join(''):'<div class="card">Rien trouvé. Essaie un autre mot.</div>';};
 inp.oninput=run;inp.focus();}
