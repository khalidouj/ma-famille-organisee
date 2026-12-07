/* ============ ÉCHIQUIER : vraie partie d'échecs (moteur maison + chess.js pour les règles) ============ */
const ScEng=(()=>{
 const PV=[0,100,320,330,500,900,0];
 const PST=[null,
 [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
 [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
 [-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
 [0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
 [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
 [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]];
 const KEND=[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50];
 const CR=new Array(64).fill(15);CR[0]=7;CR[4]=3;CR[7]=11;CR[56]=13;CR[60]=12;CR[63]=14;
 const NT=[],KT=[],RAY=[];
 const DIRS=[[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
 for(let i=0;i<64;i++){const r=i>>3,c=i&7;NT[i]=[];KT[i]=[];RAY[i]=[];
  [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([a,b])=>{const rr=r+a,cc=c+b;if(rr>=0&&rr<8&&cc>=0&&cc<8)NT[i].push(rr*8+cc);});
  DIRS.forEach(([a,b])=>{const rr=r+a,cc=c+b;if(rr>=0&&rr<8&&cc>=0&&cc<8)KT[i].push(rr*8+cc);const ray=[];let x=r+a,y=c+b;while(x>=0&&x<8&&y>=0&&y<8){ray.push(x*8+y);x+=a;y+=b;}RAY[i].push(ray);});}
 function parse(fen){const [pp,sd,cs,ep]=fen.split(' ');const b=new Array(64).fill(0);let i=0,kw=0,kb=0;
  for(const ch of pp){if(ch==='/')continue;if(ch>='1'&&ch<='8'){i+=+ch;continue;}const lo=ch.toLowerCase(),t='pnbrqk'.indexOf(lo)+1;b[i]=ch===lo?-t:t;if(t===6){if(ch===lo)kb=i;else kw=i;}i++;}
  return {b,side:sd==='w'?1:-1,cs:(cs.includes('K')?1:0)|(cs.includes('Q')?2:0)|(cs.includes('k')?4:0)|(cs.includes('q')?8:0),ep:ep&&ep!=='-'?(8-(+ep[1]))*8+(ep.charCodeAt(0)-97):-1,kw,kb};}
 function att(st,sq,by){const b=st.b,r=sq>>3,c=sq&7;
  const pr=by===1?r+1:r-1;if(pr>=0&&pr<8){if(c>0&&b[pr*8+c-1]===by)return true;if(c<7&&b[pr*8+c+1]===by)return true;}
  const N=NT[sq];for(let k=0;k<N.length;k++)if(b[N[k]]===2*by)return true;
  const K=KT[sq];for(let k=0;k<K.length;k++)if(b[K[k]]===6*by)return true;
  for(let d=0;d<8;d++){const ray=RAY[sq][d];for(let k=0;k<ray.length;k++){const v=b[ray[k]];if(v){const a=v*by;if(a>0&&(a===5||(d<4?a===3:a===4)))return true;break;}}}
  return false;}
 const mv=(f,t,pr,fl)=>f|(t<<6)|((pr||0)<<12)|((fl||0)<<16);
 function gen(st,caps){const out=[],b=st.b,s=st.side;
  for(let i=0;i<64;i++){const p=b[i]*s;if(p<=0)continue;const r=i>>3,c=i&7;
   if(p===1){const dir=s===1?-8:8,pr=s===1?1:6,sr=s===1?6:1,t=i+dir;
    if(b[t]===0){if(r===pr)out.push(mv(i,t,5));else if(!caps){out.push(mv(i,t));if(r===sr&&b[t+dir]===0)out.push(mv(i,t+dir,0,4));}}
    for(let dc=-1;dc<=1;dc+=2){const cc=c+dc;if(cc<0||cc>7)continue;const t2=t+dc;if(b[t2]*s<0){if(r===pr)out.push(mv(i,t2,5));else out.push(mv(i,t2));}else if(t2===st.ep&&b[t2]===0)out.push(mv(i,t2,0,1));}
   }else if(p===2){const N=NT[i];for(let k=0;k<N.length;k++){const t=N[k],v=b[t]*s;if(v<=0&&(!caps||v<0))out.push(mv(i,t));}}
   else if(p===6){const K=KT[i];for(let k=0;k<K.length;k++){const t=K[k],v=b[t]*s;if(v<=0&&(!caps||v<0))out.push(mv(i,t));}
    if(!caps){const o=-s;
     if(s===1&&i===60){if((st.cs&1)&&b[61]===0&&b[62]===0&&b[63]===4&&!att(st,60,o)&&!att(st,61,o)&&!att(st,62,o))out.push(mv(60,62,0,2));if((st.cs&2)&&b[59]===0&&b[58]===0&&b[57]===0&&b[56]===4&&!att(st,60,o)&&!att(st,59,o)&&!att(st,58,o))out.push(mv(60,58,0,3));}
     if(s===-1&&i===4){if((st.cs&4)&&b[5]===0&&b[6]===0&&b[7]===-4&&!att(st,4,o)&&!att(st,5,o)&&!att(st,6,o))out.push(mv(4,6,0,2));if((st.cs&8)&&b[3]===0&&b[2]===0&&b[1]===0&&b[0]===-4&&!att(st,4,o)&&!att(st,3,o)&&!att(st,2,o))out.push(mv(4,2,0,3));}}}
   else{const d0=p===3?0:p===4?4:0,d1=p===3?4:p===4?8:8;
    for(let d=d0;d<d1;d++){const ray=RAY[i][d];for(let k=0;k<ray.length;k++){const t=ray[k],v=b[t]*s;if(v===0){if(!caps)out.push(mv(i,t));}else{if(v<0)out.push(mv(i,t));break;}}}}}
  return out;}
 function make(st,m){const f=m&63,t=(m>>6)&63,pr=(m>>12)&15,fl=(m>>16)&7,b=st.b,p=b[f],s=st.side;
  const u={cap:b[t],cs:st.cs,ep:st.ep,kw:st.kw,kb:st.kb,m};
  b[t]=pr?pr*s:p;b[f]=0;
  if(fl===1){const cp=t+(s===1?8:-8);u.cap=b[cp];b[cp]=0;}
  else if(fl===2){b[t-1]=b[t+1];b[t+1]=0;}
  else if(fl===3){b[t+1]=b[t-2];b[t-2]=0;}
  if(p*s===6){if(s===1)st.kw=t;else st.kb=t;}
  st.cs&=CR[f]&CR[t];st.ep=fl===4?(f+t)>>1:-1;st.side=-s;return u;}
 function unmake(st,u){const m=u.m,f=m&63,t=(m>>6)&63,pr=(m>>12)&15,fl=(m>>16)&7,b=st.b;st.side=-st.side;const s=st.side;
  b[f]=pr?s:b[t];
  if(fl===1){b[t]=0;b[t+(s===1?8:-8)]=u.cap;}else b[t]=u.cap;
  if(fl===2){b[t+1]=b[t-1];b[t-1]=0;}else if(fl===3){b[t-2]=b[t+1];b[t+1]=0;}
  st.cs=u.cs;st.ep=u.ep;st.kw=u.kw;st.kb=u.kb;}
 const inChk=(st,s)=>att(st,s===1?st.kw:st.kb,-s);
 function ev(st){const b=st.b;let sc=0,np=0;
  for(let i=0;i<64;i++){const v=b[i];if(!v)continue;const a=v>0?v:-v;if(a>1&&a<6)np+=PV[a];}
  const end=np<=1300;
  for(let i=0;i<64;i++){const v=b[i];if(!v)continue;const a=v>0?v:-v,w=v>0;let x=PV[a];const ix=w?i:i^56;x+=(a===6&&end)?KEND[ix]:PST[a][ix];sc+=w?x:-x;}
  return st.side===1?sc:-sc;}
 let nodes=0,tend=0,abort=false;const MATE=30000;
 const order=(st,ms)=>{const b=st.b,sc=ms.map(m=>{const f=m&63,t=(m>>6)&63,pr=(m>>12)&15;let s=0;const c=b[t]?Math.abs(b[t]):((m>>16&7)===1?1:0);if(c)s=10*PV[c]-PV[Math.abs(b[f])]/10+1000;if(pr)s+=800;return s;});
  const idx=ms.map((_,i)=>i).sort((x,y)=>sc[y]-sc[x]);return idx.map(i=>ms[i]);};
 function qs(st,al,be){if((++nodes&1023)===0&&Date.now()>tend)abort=true;if(abort)return 0;
  const sc=ev(st);if(sc>=be)return be;if(sc>al)al=sc;const me=st.side;
  const ms=order(st,gen(st,true));
  for(let k=0;k<ms.length;k++){const u=make(st,ms[k]);if(inChk(st,me)){unmake(st,u);continue;}const v=-qs(st,-be,-al);unmake(st,u);if(abort)return 0;if(v>=be)return be;if(v>al)al=v;}
  return al;}
 function nm(st,d,al,be,ply){if((++nodes&1023)===0&&Date.now()>tend)abort=true;if(abort)return 0;
  const me=st.side,chk=inChk(st,me);if(chk&&ply<14)d++;
  if(d<=0)return qs(st,al,be);
  const ms=order(st,gen(st,false));let legal=0;
  for(let k=0;k<ms.length;k++){const u=make(st,ms[k]);if(inChk(st,me)){unmake(st,u);continue;}legal++;const v=-nm(st,d-1,-be,-al,ply+1);unmake(st,u);if(abort)return 0;if(v>=be)return be;if(v>al)al=v;}
  if(!legal)return chk?-MATE+ply:0;
  return al;}
 const sqn=i=>'abcdefgh'[i&7]+(8-(i>>3));
 const toObj=(m,sc)=>({f:sqn(m&63),t:sqn((m>>6)&63),p:((m>>12)&15)?'q':undefined,sc});
 function best(fen,lv){const st=parse(fen),me=st.side;nodes=0;abort=false;
  let roots=order(st,gen(st,false)).filter(m=>{const u=make(st,m);const ok=!inChk(st,me);unmake(st,u);return ok;});
  if(!roots.length)return null;if(roots.length===1)return toObj(roots[0],0);
  tend=Date.now()+(lv.ms||1500);
  if(lv.blunder===0){ // recherche à approfondissement itératif, sans erreur volontaire
   let bestM=roots[0],bestS=0;
   for(let d=1;d<=lv.d;d++){let al=-MATE-1,cur=null,curS=-MATE-1;const sc=[];
    for(const m of roots){const u=make(st,m);const v=-nm(st,d-1,-MATE-1,-al,1);unmake(st,u);if(abort)break;sc.push([m,v]);if(v>curS){curS=v;cur=m;}if(v>al)al=v;}
    if(abort)break;
    bestM=cur;bestS=curS;roots=sc.sort((a,b)=>b[1]-a[1]).map(x=>x[0]);}
   return toObj(bestM,bestS);}
  // niveaux avec erreurs : on note chaque coup, puis on choisit parmi les meilleurs
  const sc=[];tend=Date.now()+(lv.ms||1500)*2;
  for(const m of roots){const u=make(st,m);const v=-nm(st,lv.d-1,-MATE-1,MATE+1,1);unmake(st,u);if(abort)break;sc.push([m,v]);}
  if(!sc.length)return toObj(roots[0],0);
  sc.sort((a,b)=>b[1]-a[1]);const top=sc[0][1];
  let pick=sc[0];
  if(Math.random()<lv.blunder){const cand=sc.filter(x=>x[1]>=top-(lv.slack||120)).slice(0,4);pick=cand[(Math.random()*cand.length)|0];}
  else{const cand=sc.filter(x=>x[1]>=top-12).slice(0,3);pick=cand[(Math.random()*cand.length)|0];}
  return toObj(pick[0],pick[1]);}
 function perft(fen,d){const st=parse(fen);const go=(d)=>{if(d===0)return 1;let n=0;const me=st.side;for(const m of gen(st,false)){const u=make(st,m);if(!inChk(st,me))n+=go(d-1);unmake(st,u);}return n;};return go(d);}
 function legalCount(fen){const st=parse(fen),me=st.side;let n=0;for(const m of gen(st,false)){const u=make(st,m);if(!inChk(st,me))n++;unmake(st,u);}return n;}
 return {best,perft,legalCount};
})();
/* ============ UI de la partie ============ */
const SCLV={e:{n:'Facile',em:'🌱',d:2,blunder:.3,slack:150,ms:900,win:30},i:{n:'Intermédiaire',em:'♞',d:3,blunder:.1,slack:100,ms:1500,win:60},f:{n:'Fort',em:'🔥',d:5,blunder:0,ms:2500,win:100}};
const SCFR={N:'C',B:'F',R:'T',Q:'D',K:'R'};
const scFrSan=s=>String(s).replace(/^[NBRQK]/,m=>SCFR[m]).replace(/=([NBRQ])/,(a,m)=>'='+SCFR[m]);
const SCST='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function scgMat(fen){const pp=fen.split(' ')[0],V={p:1,n:3,b:3,r:5,q:9},st={p:8,n:2,b:2,r:2,q:1};const cnt={w:{},b:{}};for(const ch of pp){const lo=ch.toLowerCase();if(!V[lo])continue;const c=ch===lo?'b':'w';cnt[c][lo]=(cnt[c][lo]||0)+1;}
 const lost=(c)=>{const o=[];['q','r','b','n','p'].forEach(t=>{for(let i=0;i<st[t]-(cnt[c][t]||0);i++)o.push(t);});return o;};
 const val=c=>Object.keys(V).reduce((a,t)=>a+(cnt[c][t]||0)*V[t],0);
 return {lw:lost('w'),lb:lost('b'),diff:val('w')-val('b')};}
function scgPick(o,G){let c=o.pool.filter(x=>!G.used.includes(x.id));if(!c.length){G.used=[];c=o.pool.slice();}
 const pr=x=>isDue(x.id)?0:(S.items[x.id]?2:1);c=shuffle(c).sort((a,b)=>pr(a)-pr(b));const it=c[0];G.used.push(it.id);return it;}
function scGame(o){const s=scS(),sv=s.g&&s.g.key===o.key?s.g:null;
 setApp(`${o.head}<div class="card sc-intro"><h2>♟ Une vraie partie d'échecs</h2>
  <p class="sc-rules">Tu joues les <b>Blancs</b> contre l'adversaire. À chaque tour, une question de droit :<br>✅ <b>bonne réponse</b> → tu joues le coup de ton choix<br>❌ <b>mauvaise réponse</b> → tu passes ton tour (l'adversaire rejoue)<br>♚ <b>en échec</b> → pas de question, tu dois te défendre<br>💡 toutes les 3 bonnes réponses d'affilée, tu gagnes un <b>conseil du coach</b>.<br><b>La partie ne se termine que par un mat, une nulle ou un abandon</b>, pas sur une erreur.</p>
  ${sv?`<div class="sc-resume"><b>▶ Partie en cours</b> · ${SCLV[sv.lvl].em} ${SCLV[sv.lvl].n} · coup ${Math.ceil(sv.san.length/2)} · ✅ ${sv.ok} ❌ ${sv.ko}<div class="row"><button class="btn" type="button" id="gr">Reprendre</button><button class="btn alt" type="button" id="gn">Nouvelle partie</button></div></div>`:''}
  <div class="${sv?'':'sc-lvs'}" id="glv" ${sv?'style="display:none"':''}><div class="mini" style="margin:8px 0 4px"><b>Choisis ton adversaire</b></div>${['e','i','f'].map(k=>`<button class="btn ${k==='i'?'':'alt'}" type="button" data-l="${k}">${SCLV[k].em} ${SCLV[k].n}${k==='i'?' (conseillé)':''}</button>`).join('')}</div></div>`);
 const start=l=>scgRun(o,{key:o.key,lvl:l,fen:SCST,san:[],ok:0,ko:0,streak:0,coach:0,used:[]});
 document.querySelectorAll('#glv [data-l]').forEach(b=>b.onclick=()=>start(b.dataset.l));
 if(sv){$('#gr').onclick=()=>scgRun(o,sv);$('#gn').onclick=()=>{$('#glv').style.display='';$('.sc-resume').style.display='none';};}}
function scgRun(o,G){const ch=new Chess(G.fen),LV=SCLV[G.lvl],s=scS();let sel=null,targets=new Map(),last=null,hint=null,moving=false,done=false;
 const Gs=()=>{s.g={key:G.key,lvl:G.lvl,fen:ch.fen(),san:G.san,ok:G.ok,ko:G.ko,streak:G.streak,coach:G.coach,used:G.used};save();};
 setApp(`${o.head}<div class="sc-gs"><span class="pill">${LV.em} ${LV.n}</span><span class="pill" id="gOk"></span><span class="pill" id="gKo"></span><span class="pill" id="gCo"></span></div>
  <div class="sc-cap" id="gcap"></div><div class="sc-bw"><div id="scbd"></div></div><div class="sc-mvs" id="gmv"></div><div class="card" id="scg"></div>
  <div class="row" style="justify-content:center"><button class="btn alt" type="button" id="gcoach">💡 Conseil du coach</button><button class="btn alt" type="button" id="gres">🏳️ Abandonner</button><button class="btn alt" type="button" onclick="go('sanctum')">⏸ Pause</button></div>`);
 const msg=h=>{$('#scg').innerHTML=h;};
 const pills=()=>{$('#gOk').textContent='✅ '+G.ok;$('#gKo').textContent='❌ '+G.ko;$('#gCo').textContent='💡 '+G.coach;const m=scgMat(ch.fen()),g=x=>x.map(t=>SCGL[t]).join('');
  $('#gcap').innerHTML=`<small>Pris par toi</small><span class="k">${g(m.lb)||'—'}</span><small>Pris par lui</small><span class="w">${g(m.lw)||'—'}</span>${m.diff?`<b>${m.diff>0?'+':''}${m.diff}</b>`:''}`;
  const n0=Math.max(0,G.san.length-8);let t='';G.san.slice(n0).forEach((x,i)=>{const idx=n0+i;t+=(idx%2===0?`<b>${idx/2+1}.</b> `:'')+esc(x)+' ';});$('#gmv').innerHTML=(n0?'… ':'')+t;};
 const draw=()=>{const bd=ch.board(),kingSq=ch.inCheck()?(()=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=bd[r][c];if(p&&p.type==='k'&&p.color===ch.turn())return 'abcdefgh'[c]+(8-r);}})():null;
  let h='';bd.forEach((row,ri)=>row.forEach((p,ci)=>{const nm='abcdefgh'[ci]+(8-ri);const cl=['sc-sq',(ri+ci)%2?'d':'l',last&&last.includes(nm)?'hl':'',hint&&hint.includes(nm)?'hint':'',sel===nm?'sel':'',targets.has(nm)?(p?'tgc':'tg'):'',kingSq===nm?'chk':'',done&&ch.isCheckmate()&&kingSq===nm?'mate':''].join(' ');
   h+=`<i class="${cl}" data-sq="${nm}">${p?`<b class="${p.color==='w'?'w':'k'}">${SCGL[p.type]}</b>`:''}${ci===0?`<u class="r">${8-ri}</u>`:''}${ri===7?`<u class="f">${'abcdefgh'[ci]}</u>`:''}</i>`;}));
  $('#scbd').innerHTML=`<div class="sc-board live${moving?' mine':''}${done?' end':''}">${h}</div>`;pills();};
 $('#scbd').onclick=e=>{const q=e.target.closest('.sc-sq');if(!q||!moving)return;const nm=q.dataset.sq;if(sel&&targets.has(nm))return play(sel,nm);const p=ch.get(nm);hint=null;
  if(p&&p.color==='w'){sel=nm;targets=new Map(ch.moves({square:nm,verbose:true}).map(m=>[m.to,m]));}else{sel=null;targets=new Map();}draw();};
 const over=()=>done||ch.isGameOver()||G.san.length>=240||false;
 const finish=(forced)=>{if(done)return;done=true;moving=false;let res='draw';if(forced==='resign')res='loss';else if(ch.isCheckmate())res=ch.turn()==='b'?'win':'loss';else if(!ch.isGameOver()&&G.san.length>=240)res='draw';
  s.g=null;s.gw=s.gw||0;s.gl=s.gl||0;s.gn=s.gn||0;if(res==='win')s.gw++;else if(res==='loss')s.gl++;else s.gn++;if(res==='win'&&G.lvl==='f')s.gf=1;
  const pts=res==='win'?LV.win+(G.ko===0?20:0):res==='draw'?25:8;scMana(pts,res==='win'?'Victoire':res==='draw'?'Nulle':'Partie jouée');if(res==='win')try{confetti();}catch(e){}
  const extra=(o.onEnd&&o.onEnd(res,G))||'';const why=forced==='resign'?'Tu as abandonné.':ch.isCheckmate()?(res==='win'?'Échec et mat !':'Tu es mat.'):ch.isStalemate()?'Pat : partie nulle.':'Partie nulle.';
  save();setApp(`${o.head}<div class="card sc-win"><div class="big">${res==='win'?'♚':res==='draw'?'½':'♟'}</div><h2>${res==='win'?'Victoire !':res==='draw'?'Partie nulle':'Défaite'}</h2><p>${why}</p><p class="mini">✅ ${G.ok} bonnes réponses · ❌ ${G.ko} erreurs · coup ${Math.ceil(G.san.length/2)}<br>Niveau ${LV.em} ${LV.n} · <b>+${pts} Elo</b></p><div class="sc-bw" id="fbd"></div>${res==='win'&&G.ko===0?'<p>⚡ <b>Mat parfait</b> : aucune erreur !</p>':''}<div class="row" style="justify-content:center"><button class="btn" type="button" id="rvn">🔁 Revanche</button>${extra}<button class="btn alt" type="button" onclick="go('sanctum')">🏁 Échiquier</button></div></div>`);
  $('#fbd').innerHTML=boardHtml();$('#rvn').onclick=()=>scGame(o);};
 const boardHtml=()=>{const bd=ch.board();let h='';bd.forEach((row,ri)=>row.forEach((p,ci)=>{const nm='abcdefgh'[ci]+(8-ri);const mate=ch.isCheckmate()&&p&&p.type==='k'&&p.color===ch.turn();h+=`<i class="sc-sq ${(ri+ci)%2?'d':'l'} ${last&&last.includes(nm)?'hl':''} ${mate?'mate':''}">${p?`<b class="${p.color==='w'?'w':'k'}">${SCGL[p.type]}</b>`:''}</i>`;}));return `<div class="sc-board${ch.isCheckmate()?' won':''}">${h}</div>`;};
 const apply=m=>{const r=ch.move(m);if(r){G.san.push(scFrSan(r.san));last=[r.from,r.to];}return r;};
 const engine=()=>{if(over())return finish();msg('<div class="sc-think">⏳ L\'adversaire réfléchit…</div>');draw();
  setTimeout(()=>{if(done)return;let mv=null;try{mv=ScEng.best(ch.fen(),LV);}catch(e){mv=null;}
   if(!mv){const ms=ch.moves({verbose:true});if(ms.length){const x=ms[(Math.random()*ms.length)|0];mv={f:x.from,t:x.to,p:x.promotion};}}
   if(mv)apply({from:mv.f,to:mv.t,promotion:mv.p||'q'});hint=null;draw();if(over())return finish();Gs();turn();},380);};
 function play(f,t){const r=apply({from:f,to:t,promotion:'q'});if(!r)return;moving=false;sel=null;targets=new Map();hint=null;draw();Gs();if(over())return finish();engine();}
 const pass=()=>{G.san.push('…');try{const parts=ch.fen().split(' ');parts[1]='b';parts[3]='-';ch.load(parts.join(' '));}catch(e){}engine();};
 function ask(){const it=scgPick(o,G);moving=false;draw();
  scAsk($('#scg'),it,{pre:`<div class="sc-tag">♟ Ton tour · réponds pour jouer</div>`+scCtx(it),okMsg:'♟ Bonne réponse : tu joues !',koMsg:'⏳ Mauvaise réponse : tu passes ton tour.'},(ok,fb)=>{
   if(ok){G.ok++;G.streak++;addXp(5);if(G.streak%3===0&&G.coach<3){G.coach++;toast('💡 Conseil du coach gagné !',1600);}Gs();
    fb.insertAdjacentHTML('beforeend',`<div class="row"><button class="btn sc-go" type="button" id="gp">♟ Jouer mon coup ➜</button></div>`);$('#gp').onclick=()=>startMove('♟ À toi : touche une pièce, puis sa case d\'arrivée.');}
   else{G.ko++;G.streak=0;Gs();fb.insertAdjacentHTML('beforeend',`<div class="row"><button class="btn sc-go" type="button" id="gp">Continuer ➜</button></div>`);$('#gp').onclick=()=>pass();}});}
 function startMove(t){moving=true;msg(`<div class="sc-think">${t}</div>`);draw();}
 function turn(){if(over())return finish();if(ch.turn()!=='w'){return engine();}
  if(ch.inCheck()){startMove('♚ <b>Échec !</b> Pas de question : défends ton roi.');return;}ask();}
 $('#gcoach').onclick=()=>{if(!moving)return toast('Le conseil se demande à ton tour de jouer',1500);if(G.coach<=0)return toast('Pas de conseil : enchaîne 3 bonnes réponses',1800);
  let mv=null;try{mv=ScEng.best(ch.fen(),{d:4,blunder:0,ms:1200});}catch(e){}if(!mv)return;G.coach--;hint=[mv.f,mv.t];sel=null;targets=new Map();draw();toast('💡 Le coach te montre un bon coup',1800);Gs();};
 $('#gres').onclick=()=>{if(confirm('Abandonner la partie ?'))finish('resign');};
 draw();turn();}
