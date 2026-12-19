
const K='lifedash.v1';
let S={};
S=Object.assign({prio:['','',''],tasks:[],notes:'',habits:[{id:1,n:'Étudier',h:{}},{id:2,n:'Bouger',h:{}},{id:3,n:'Boire assez',h:{}}],ci:{},subs:[],sport:[],tx:[],budget:0,theme:''},S);

const T=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const days=n=>Array.from({length:n},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return T(d)});
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const id=()=>Date.now()+Math.floor(Math.random()*1000);
const eur=n=>(+n||0).toLocaleString('fr-BE',{style:'currency',currency:'EUR'});
const v=i=>document.getElementById(i)?.value??'';
const sum=a=>a.reduce((x,y)=>x+y,0);
const avg=a=>a.length?sum(a)/a.length:0;
const rm=(w,r)=>Math.round(w*(1+r/30));
const bar=p=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></div>`;
const DEF=JSON.stringify(S);const mergeS=o=>{S=Object.assign(JSON.parse(DEF),o)};const applyTheme=()=>{if(S.theme)document.documentElement.dataset.theme=S.theme};
let cur='home',wipe=false,tm={run:false,sec:0,sub:'',t:null};
const tabs=[['home','🏠','Accueil'],['study','📚','Études'],['sport','🏋️','Sport'],['money','💶','Finances'],['week','📊','Bilan'],['data','⚙️','Données']];
const mi=()=>{const m=T().slice(0,7);return S.tx.filter(x=>x.date.startsWith(m))};

const V={
home(){const t=T(),c=S.ci[t]||{},open=S.tasks.filter(x=>!x.done).length;
const study=sum(S.subs.flatMap(s=>(s.log||[]).filter(l=>l.d==t).map(l=>l.m)));
const last=S.sport.length?S.sport.map(x=>x.date).sort().pop():null;
return `<h1>Bonjour 👋</h1><div class="sub">${new Date().toLocaleDateString('fr-BE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
<div class="grid">
<div class="card"><h2>Mes 3 priorités</h2>${[0,1,2].map(i=>`<input data-f="p${i}" value="${e(S.prio[i])}" placeholder="Priorité ${i+1}">`).join('')}</div>
<div class="card"><h2>Comment je vais</h2>
<label class="mu">Humeur : ${c.mood||'–'}/5</label><input type="range" min="1" max="5" data-f="mood" value="${c.mood||3}">
<label class="mu">Énergie : ${c.energy||'–'}/5</label><input type="range" min="1" max="5" data-f="energy" value="${c.energy||3}">
<label class="mu">Sommeil (heures)</label><input type="number" step="0.5" min="0" max="14" data-f="sleep" value="${c.sleep??''}"></div>
<div class="card"><h2>Tâches (${open} à faire)</h2><div class="row"><input id="nt" placeholder="Nouvelle tâche"><button class="b f0" data-a="addtask">+</button></div>
${S.tasks.map(x=>`<div class="li"><input type="checkbox" ${x.done?'checked':''} data-a="tt" data-i="${+x.id||0}"><span style="${x.done?'opacity:.5;text-decoration:line-through':''}">${e(x.t)}</span><button class="x" data-a="dt" data-i="${+x.id||0}">×</button></div>`).join('')||'<div class="mu">Rien à faire pour l’instant.</div>'}</div>
<div class="card"><h2>Habitudes</h2>${S.habits.map(h=>`<div class="li"><input type="checkbox" ${h.h[t]?'checked':''} data-a="hb" data-i="${+h.id||0}"><span>${e(h.n)}</span><div class="dots">${days(7).reverse().map(d=>`<i class="${h.h[d]?'on':''}"></i>`).join('')}</div></div>`).join('')}
<div class="mu" style="margin-top:8px">Les jours sans point ne sont pas des échecs, juste des jours sans trace.</div></div>
<div class="card" data-go="study"><h2>Études aujourd’hui</h2><div class="big">${Math.round(study)} min</div><div class="mu">${S.subs.length} matière(s) suivie(s)</div></div>
<div class="card" data-go="sport"><h2>Sport</h2><div>${last?'Dernière séance : '+last:'Aucune séance enregistrée'}</div></div>
<div class="card" data-go="money"><h2>Dépenses récentes</h2>${S.tx.slice(-3).reverse().map(x=>`<div class="li"><span>${e(x.label)}</span><b>${eur(x.amt)}</b></div>`).join('')||'<div class="mu">Aucune dépense.</div>'}</div>
<div class="card"><h2>Notes rapides</h2><textarea data-f="notes" placeholder="Écris ici…">${e(S.notes)}</textarea></div></div>`},
study(){const m=Math.floor(tm.sec/60),s=tm.sec%60;
return `<h1>Études</h1><div class="sub">Matières, progression et minuteur</div><div class="grid">
<div class="card"><h2>Minuteur de concentration</h2><div class="tm" id="tmv">${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}</div>
<select id="tsub">${S.subs.map(x=>`<option value="${x.id}" ${tm.sub==x.id?'selected':''}>${e(x.n)}</option>`).join('')||'<option value="">Ajoute d’abord une matière</option>'}</select>
<div class="row"><button class="b" data-a="timer">${tm.run?'Arrêter et enregistrer':'Démarrer'}</button></div><div class="mu">Le temps est ajouté à la matière choisie.</div></div>
<div class="card"><h2>Nouvelle matière</h2><input id="sn" placeholder="Nom"><div class="row"><input id="sc" type="number" min="1" placeholder="Chapitres"><select id="sd"><option value="1">Facile</option><option value="2" selected>Moyen</option><option value="3">Difficile</option></select></div><label class="mu">Date de l’examen</label><input id="se" type="date"><button class="b" data-a="addsub">Ajouter</button></div>
${S.subs.map(x=>{const left=x.ch-x.done,dl=x.ex?Math.ceil((new Date(x.ex)-new Date(T()))/864e5):null;
return `<div class="card"><div class="row"><h2 style="margin:0">${e(x.n)}</h2><button class="x f0" data-a="delsub" data-i="${+x.id||0}">×</button></div>
${bar(x.ch?x.done/x.ch*100:0)}<div class="mu">${x.done}/${x.ch} chapitres · ${(x.spent/60).toFixed(1)} h · difficulté ${x.diff}/3</div>
${dl!==null?`<div class="mu">Examen dans ${dl} jour(s)${dl>0&&left>0?` · environ ${(left/dl).toFixed(1)} chapitre(s) par jour`:''}</div>`:''}
<div class="row" style="margin-top:6px"><button class="b s" data-a="chap" data-i="${+x.id||0}" data-n="1">+ chapitre</button><button class="b s" data-a="chap" data-i="${+x.id||0}" data-n="-1">− chapitre</button></div></div>`}).join('')}
</div>`},
sport(){const ex=[...new Set(S.sport.map(x=>x.ex))],t=T();
return `<h1>Sport</h1><div class="sub">Séries, charges et progression</div><div class="grid">
<div class="card"><h2>Ajouter une série</h2><input id="ex" list="exl" placeholder="Exercice" value=""><datalist id="exl">${ex.map(x=>`<option value="${e(x)}">`).join('')}</datalist>
<div class="row"><input id="kg" type="number" step="0.5" placeholder="kg"><input id="rp" type="number" placeholder="Reps"><input id="ri" type="number" placeholder="RIR"></div>
<div id="hint" class="mu"></div><input id="pain" placeholder="Sensation ou douleur (facultatif)"><button class="b" data-a="addset">Enregistrer</button></div>
<div class="card"><h2>Aujourd’hui</h2>${S.sport.filter(x=>x.date==t).map(x=>`<div class="li"><span>${e(x.ex)} : ${x.kg} kg × ${x.rp} (RIR ${x.ri})${x.note?' · '+e(x.note):''}</span><button class="x" data-a="delset" data-i="${+x.id||0}">×</button></div>`).join('')||'<div class="mu">Pas encore de série aujourd’hui.</div>'}</div>
<div class="card"><h2>Records estimés (1RM)</h2>${ex.map(n=>{const b=Math.max(...S.sport.filter(x=>x.ex==n).map(x=>rm(x.kg,x.rp)));return `<div class="li"><span>${e(n)}</span><b>${b} kg</b></div>`}).join('')||'<div class="mu">Aucune donnée.</div>'}<div class="mu">Estimation par la formule d’Epley, à prendre comme indication.</div></div></div>`},
money(){const m=mi(),ex=m.filter(x=>x.type=='d'),inc=sum(m.filter(x=>x.type=='r').map(x=>x.amt)),dep=sum(ex.map(x=>x.amt)),cats={};
ex.forEach(x=>cats[x.cat||'Autre']=(cats[x.cat||'Autre']||0)+x.amt);
return `<h1>Finances</h1><div class="sub">Ce mois-ci</div><div class="grid">
<div class="card"><h2>Ajouter</h2><select id="tt"><option value="d">Dépense</option><option value="r">Revenu</option></select><input id="tl" placeholder="Libellé"><div class="row"><input id="ta" type="number" step="0.01" placeholder="Montant (€)"><input id="tc" placeholder="Catégorie"></div><button class="b" data-a="addtx">Ajouter</button></div>
<div class="card"><h2>Budget mensuel</h2><input type="number" data-f="budget" value="${S.budget||''}" placeholder="Budget (€)">${S.budget?bar(dep/S.budget*100):''}
<div class="stats"><div><div class="mu">Dépensé</div><b>${eur(dep)}</b></div><div><div class="mu">Revenus</div><b>${eur(inc)}</b></div><div><div class="mu">Reste du budget</div><b>${S.budget?eur(S.budget-dep):'–'}</b></div><div><div class="mu">Solde du mois</div><b>${eur(inc-dep)}</b></div></div></div>
<div class="card"><h2>Par catégorie</h2>${Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([k,x])=>`<div class="mu">${e(k)} · ${eur(x)}</div>${bar(x/dep*100)}`).join('')||'<div class="mu">Aucune dépense ce mois-ci.</div>'}</div>
<div class="card"><h2>Mouvements</h2>${S.tx.slice(-12).reverse().map(x=>`<div class="li"><span>${e(x.label)}<div class="mu">${x.date} · ${e(x.cat||'')}</div></span><b style="color:${x.type=='r'?'var(--g)':'inherit'}">${x.type=='r'?'+':'−'}${eur(x.amt)}</b><button class="x" data-a="deltx" data-i="${+x.id||0}">×</button></div>`).join('')||'<div class="mu">Rien pour l’instant.</div>'}</div></div>`},
week(){const d=days(7),sl=d.map(x=>S.ci[x]?.sleep).filter(x=>x),mo=d.map(x=>S.ci[x]?.mood).filter(x=>x),en=d.map(x=>S.ci[x]?.energy).filter(x=>x);
const st=sum(S.subs.flatMap(s=>(s.log||[]).filter(l=>d.includes(l.d)).map(l=>l.m)));
const ss=new Set(S.sport.filter(x=>d.includes(x.date)).map(x=>x.date)).size;
const sp=sum(S.tx.filter(x=>d.includes(x.date)&&x.type=='d').map(x=>x.amt));
const hb=sum(S.habits.map(h=>d.filter(x=>h.h[x]).length));
const f=x=>x.length?avg(x).toFixed(1):'–';
return `<h1>Bilan de la semaine</h1><div class="sub">7 derniers jours, calculé à partir de tes données</div><div class="card"><div class="stats">
<div><div class="mu">Études</div><div class="big">${(st/60).toFixed(1)} h</div></div><div><div class="mu">Jours de sport</div><div class="big">${ss}</div></div>
<div><div class="mu">Dépenses</div><div class="big">${eur(sp)}</div></div><div><div class="mu">Sommeil moyen</div><div class="big">${f(sl)} h</div></div>
<div><div class="mu">Humeur moyenne</div><div class="big">${f(mo)}/5</div></div><div><div class="mu">Énergie moyenne</div><div class="big">${f(en)}/5</div></div>
<div><div class="mu">Habitudes cochées</div><div class="big">${hb}</div></div><div><div class="mu">Tâches restantes</div><div class="big">${S.tasks.filter(x=>!x.done).length}</div></div></div>
<p class="mu">Ce sont des constats descriptifs : ils n’indiquent pas de cause et ne remplacent pas un avis médical.</p></div>`},
data(){return `<h1>Données</h1><div class="sub">Tout reste dans ce navigateur</div><div class="grid">
<div class="card"><h2>Exporter / restaurer</h2><button class="b s" data-a="exp">Afficher la sauvegarde</button><textarea id="bk" placeholder="Colle ici une sauvegarde pour la restaurer"></textarea><button class="b" data-a="imp">Restaurer</button></div>
<div class="card"><h2>Démonstration</h2><div class="row"><button class="b s" data-a="demo">Charger</button><button class="b s" data-a="undemo">Retirer</button></div><h2 style="margin-top:16px">Apparence</h2><button class="b s" data-a="theme">Changer clair / sombre</button></div>
<div class="card"><h2>Supprimer</h2><button class="b d" data-a="wipe">${wipe?'Confirmer la suppression définitive':'Tout supprimer'}</button></div></div>`}};

function render(){document.body.dataset.v=cur;document.getElementById('nav').innerHTML=tabs.map(t=>`<button class="${cur==t[0]?'on':''}" data-go="${t[0]}"><b>${t[1]}</b>${t[2]}</button>`).join('');document.getElementById('main').innerHTML=V[cur]();hint()}
function hint(){const h=document.getElementById('hint'),n=v('ex');if(!h)return;const l=S.sport.filter(x=>x.ex==n&&x.date<T()).slice(-1)[0];
if(l){h.textContent=`Dernière fois : ${l.kg} kg × ${l.rp} (RIR ${l.ri}). Suggestion, à toi de voir : ${l.ri>=2?'+2,5 kg possible':'même charge'}.`}else h.textContent=''}
document.addEventListener('input',x=>{if(x.target.id=='ex')hint()});
document.addEventListener('change',x=>{const t=x.target,f=t.dataset.f;if(!f)return;const c=T();
if(f[0]=='p'&&f.length==2)S.prio[+f[1]]=t.value;else if(f=='notes')S.notes=t.value;else if(f=='budget'){S.budget=+t.value||0;sv();return render()}
else{(S.ci[c]=S.ci[c]||{})[f]=+t.value;if(f!='sleep'){const l=t.previousElementSibling;if(l)l.textContent=(f=='mood'?'Humeur':'Énergie')+' : '+t.value+'/5'}}sv()});
function tick(){tm.sec++;const el=document.getElementById('tmv');if(el)el.textContent=String(Math.floor(tm.sec/60)).padStart(2,'0')+':'+String(tm.sec%60).padStart(2,'0')}
document.addEventListener('click',x=>{const g=x.target.closest('[data-go]');if(g){cur=g.dataset.go;wipe=false;return render()}
const b=x.target.closest('[data-a]');if(!b||b.dataset.a[0]=='_')return;const a=b.dataset.a,i=+b.dataset.i,t=T();
if(a=='addtask'&&v('nt').trim())S.tasks.push({id:id(),t:v('nt').trim(),done:0});
else if(a=='tt'){const k=S.tasks.find(y=>y.id==i);k.done=k.done?0:1}
else if(a=='dt')S.tasks=S.tasks.filter(y=>y.id!=i);
else if(a=='hb'){const h=S.habits.find(y=>y.id==i);h.h[t]?delete h.h[t]:h.h[t]=1}
else if(a=='addsub'&&v('sn').trim()&&+v('sc')>0)S.subs.push({id:id(),n:v('sn').trim(),ch:+v('sc'),done:0,diff:+v('sd'),ex:v('se'),spent:0,log:[]});
else if(a=='delsub')S.subs=S.subs.filter(y=>y.id!=i);
else if(a=='chap'){const s=S.subs.find(y=>y.id==i);s.done=Math.max(0,Math.min(s.ch,s.done+ +b.dataset.n))}
else if(a=='timer'){if(tm.run){clearInterval(tm.t);tm.run=false;const s=S.subs.find(y=>y.id==v('tsub'));const m=Math.round(tm.sec/60*10)/10;if(s&&m>0){s.spent+=m;s.log.push({d:t,m})}tm.sec=0}else if(v('tsub')){tm.sub=v('tsub');tm.run=true;tm.t=setInterval(tick,1000)}}
else if(a=='addset'&&v('ex').trim()&&+v('kg')>=0&&+v('rp')>0)S.sport.push({id:id(),date:t,ex:v('ex').trim(),kg:+v('kg'),rp:+v('rp'),ri:+v('ri')||0,note:v('pain').trim()});
else if(a=='delset')S.sport=S.sport.filter(y=>y.id!=i);
else if(a=='addtx'&&v('tl').trim()&&+v('ta')>0)S.tx.push({id:id(),date:t,type:v('tt'),label:v('tl').trim(),amt:+v('ta'),cat:v('tc').trim()});
else if(a=='deltx')S.tx=S.tx.filter(y=>y.id!=i);
else if(a=='exp'){document.getElementById('bk').value=JSON.stringify(S);return}
else if(a=='imp'){try{const o=JSON.parse(v('bk'));if(o&&typeof o=='object'){S=Object.assign(S,o)}else throw 0}catch(_){document.getElementById('bk').value='';document.getElementById('bk').placeholder='Sauvegarde invalide.';return}}
else if(a=='demo'){const d=days(3);S.tasks.push({id:id(),t:'Relire le chapitre 2',done:0,demo:1});S.subs.push({id:id(),n:'Anatomie (démo)',ch:10,done:4,diff:3,ex:'',spent:120,log:[{d:t,m:45}],demo:1});
S.sport.push({id:id(),date:d[1],ex:'Squat',kg:60,rp:8,ri:2,note:'',demo:1});S.tx.push({id:id(),date:t,type:'d',label:'Courses',amt:42.5,cat:'Alimentation',demo:1},{id:id(),date:t,type:'r',label:'Job étudiant',amt:300,cat:'Revenus',demo:1})}
else if(a=='undemo'){['tasks','subs','sport','tx'].forEach(k=>S[k]=S[k].filter(y=>!y.demo))}
else if(a=='theme'){S.theme=document.documentElement.dataset.theme=='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches)?'light':'dark';document.documentElement.dataset.theme=S.theme}
else if(a=='wipe'){if(!wipe){wipe=true;return render()}try{localStorage.removeItem(K)}catch(_){}S={prio:['','',''],tasks:[],notes:'',habits:[{id:1,n:'Étudier',h:{}},{id:2,n:'Bouger',h:{}},{id:3,n:'Boire assez',h:{}}],ci:{},subs:[],sport:[],tx:[],budget:0,theme:S.theme};wipe=false}
sv();render()});
if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}

/* ===== v2 : stockage IndexedDB, chiffrement, sauvegardes ===== */
const PBK=600000,te=new TextEncoder(),td=new TextDecoder(),SCH={tasks:{id:'n',t:'s'},subs:{id:'n',n:'s',ch:'n',done:'n',diff:'n',spent:'n'},sport:{id:'n',date:'s',ex:'s',kg:'n',rp:'n',ri:'n'},tx:{id:'n',date:'s',type:'s',label:'s',amt:'n'},habits:{id:'n',n:'s'}};
let idb,KEY=null,SN=[],MSG='',PREF={lockMin:5},last=Date.now(),locked=false,armed=false,cf='',PERS=null,st;
try{navigator.storage?.persisted?.().then(p=>PERS=p)}catch(_){}
const b64=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
async function derive(p,salt,it){const m=await crypto.subtle.importKey('raw',te.encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function enc(k,t){const iv=rnd(12);return{iv:b64(iv),ct:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(t)))}}
const dec=async(k,o)=>td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(o.iv)},k,ub(o.ct)));
const sha=async t=>b64(await crypto.subtle.digest('SHA-256',te.encode(t)));
const idbOpen=()=>new Promise((ok,ko)=>{const r=indexedDB.open('lifedash',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('snaps',{keyPath:'t'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const rq=(s,m,f)=>new Promise((ok,ko)=>{const t=idb.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error)});
const kvGet=k=>rq('kv','readonly',o=>o.get(k)),kvSet=(k,v)=>rq('kv','readwrite',o=>o.put(v,k));
const say=t=>{MSG=t;const m=document.getElementById('msg');if(m)m.textContent=t};
const fatal=m=>{document.getElementById('nav').innerHTML='';document.getElementById('main').innerHTML='<div class="card"><h2>Problème de stockage</h2><p>'+e(m)+'</p></div>'};
const sv=()=>{clearTimeout(st);st=setTimeout(flush,300)};
async function flush(){if(!idb||locked)return;try{const j=JSON.stringify(S);await kvSet('data',KEY?{v:2,enc:1,...await enc(KEY,j)}:{v:2,enc:0,json:j})}catch(x){say('Échec de l’enregistrement : exporte une sauvegarde dès que possible.')}}
async function loadSn(){SN=(await rq('snaps','readonly',o=>o.getAll())).sort((a,b)=>b.t-a.t)}
async function snap(label){const j=JSON.stringify(S),r={t:Date.now(),label};if(KEY)Object.assign(r,{enc:1},await enc(KEY,j));else r.json=j;await rq('snaps','readwrite',o=>o.put(r));const ks=await rq('snaps','readonly',o=>o.getAllKeys());for(const k of ks.sort((a,b)=>b-a).slice(8))await rq('snaps','readwrite',o=>o.delete(k));await loadSn()}
function clean(o){if(!o||typeof o!='object'||Array.isArray(o))throw new Error('Format invalide.');const d=JSON.parse(DEF),r={};
for(const k in d){if(!(k in o))continue;const a=o[k],b=d[k];if(a===null||(Array.isArray(b)?!Array.isArray(a):typeof a!=typeof b))throw new Error('Champ invalide : '+k);r[k]=a}
for(const k in SCH)for(const it of r[k]||[]){if(!it||typeof it!='object')throw new Error('Entrée invalide dans « '+k+' ».');for(const f in SCH[k])if(typeof it[f]!=(SCH[k][f]=='n'?'number':'string'))throw new Error('Entrée invalide dans « '+k+' ».')}
if(!(r.prio||[]).every(s=>typeof s=='string'))throw new Error('Priorités invalides.');return r}
async function boot(){applyTheme();
try{idb=await idbOpen()}catch(x){return fatal('Le stockage du navigateur est indisponible (navigation privée ?). Tes données ne peuvent pas être enregistrées.')}
try{Object.assign(PREF,await kvGet('prefs')||{})}catch(_){}
try{navigator.storage?.persist?.()}catch(_){}
const rec=await kvGet('data');
if(rec&&rec.enc){locked=true;return showLock()}
if(rec)mergeS(JSON.parse(rec.json));
else{let old=null;try{old=localStorage.getItem(K)}catch(_){}
if(old){try{mergeS(JSON.parse(old));await flush();const c=await kvGet('data');if(!c||c.json!==JSON.stringify(S))throw 0;await snap('avant-migration');MSG='Migration réussie. L’ancienne copie est conservée.'}
catch(x){try{await rq('kv','readwrite',o=>o.delete('data'))}catch(_){}return fatal('La migration a échoué. Tes anciennes données n’ont pas été touchées : ne supprime rien et reviens me voir.')}}}
await start()}
async function start(){locked=false;applyTheme();await loadSn();render();arm()}
function arm(){if(armed)return;armed=true;['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>{last=Date.now()},{passive:true}));setInterval(chk,15000);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else chk()})}
const chk=()=>{if(KEY&&!locked&&PREF.lockMin>0&&Date.now()-last>PREF.lockMin*60000)lockNow()};
async function lockNow(){clearTimeout(st);await flush();locked=true;KEY=null;S=JSON.parse(DEF);showLock()}
function showLock(m=''){document.getElementById('nav').innerHTML='';document.getElementById('main').innerHTML=`<div class="card" style="max-width:380px;margin:12vh auto"><h1>🔒 Life Dashboard</h1><p class="mu">Entre ta phrase secrète pour déverrouiller.</p><input id="lp" type="password" autocomplete="current-password" placeholder="Phrase secrète"><button class="b" data-a="_unlock" style="margin-top:8px">Déverrouiller</button><div class="mu">${e(m)}</div></div>`}
async function unlock(){const p=v('lp');if(!p)return;let k,j;try{const sl=await kvGet('salt'),rec=await kvGet('data');k=await derive(p,ub(sl.salt),sl.it);j=await dec(k,rec)}catch(x){await new Promise(r=>setTimeout(r,1000));return showLock('Phrase incorrecte.')}
KEY=k;mergeS(JSON.parse(j));last=Date.now();await start()}
async function setpass(){const a=v('p1');if(a.length<10)return say('10 caractères minimum.');if(a!==v('p2'))return say('Les deux phrases sont différentes.');if(!document.getElementById('ack').checked)return say('Coche la case de confirmation.');
say('Chiffrement en cours…');const salt=rnd(16);KEY=await derive(a,salt,PBK);
try{await kvSet('salt',{salt:b64(salt),it:PBK});await flush();await dec(KEY,await kvGet('data'))}catch(x){KEY=null;await flush();return say('Le chiffrement a échoué ; tes données restent comme avant.')}
await rq('snaps','readwrite',o=>o.clear());await snap('après-chiffrement');say('Chiffrement activé et vérifié.');render()}
async function exportBackup(plain){const j=JSON.stringify(S),base={app:'lifedash',fmt:2,t:Date.now()};let o;
if(plain)o={...base,enc:0,sum:await sha(j),data:S};else{const p=v('bp');if(p.length<10)return say('Choisis une phrase de 10 caractères minimum pour la sauvegarde.');const salt=rnd(16);o={...base,enc:1,salt:b64(salt),it:PBK,...await enc(await derive(p,salt,PBK),j)}}
const txt=JSON.stringify(o);document.getElementById('bk').value=txt;const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='life-dashboard-'+T()+(plain?'-NON-CHIFFREE':'')+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);say('Sauvegarde prête. Garde-la dans Fichiers, jamais sur GitHub.')}
async function importBackup(){let t=v('bk').trim();const f=document.getElementById('bf').files[0];if(f)t=await f.text();if(!t)return say('Choisis un fichier ou colle une sauvegarde.');
try{if(t.length>2e7)throw new Error('Fichier trop volumineux.');const o=JSON.parse(t);let d;
if(o.app==='lifedash'){if(o.enc)d=JSON.parse(await dec(await derive(v('ip'),ub(o.salt),o.it),o));else{if(o.sum!==await sha(JSON.stringify(o.data)))throw new Error('Contrôle d’intégrité échoué.');d=o.data}}
else if(o&&('subs' in o||'tasks' in o))d=o;else throw new Error('Ce fichier n’est pas une sauvegarde Life Dashboard.');
d=clean(d);await snap('avant-restauration');mergeS(d);await flush();await snap('après-restauration');render();say('Restauration réussie.')}
catch(x){say(x.name=='OperationError'?'Phrase incorrecte ou fichier altéré.':(x.message||'Sauvegarde illisible.'))}}
async function restoreSn(t){const r=SN.find(x=>x.t==t);if(!r)return;try{const d=JSON.parse(r.enc?await dec(KEY,r):r.json);await snap('avant-restauration');mergeS(d);await flush();render();say('Version restaurée.')}catch(x){say('Impossible de restaurer cette version.')}}
async function wipeAll(){try{localStorage.removeItem(K)}catch(_){}clearTimeout(st);idb.close();await new Promise(r=>{const q=indexedDB.deleteDatabase('lifedash');q.onsuccess=q.onerror=q.onblocked=r});location.reload()}
function cfm(k,f){if(cf!==k){cf=k;return render()}cf='';f();render()}
const AC={_lock:lockNow,_unlock:unlock,_setpass:setpass,_expe:()=>exportBackup(0),_expp:()=>exportBackup(1),_imp:importBackup,_delold:()=>cfm('old',()=>{try{localStorage.removeItem(K)}catch(_){}}),_wipe:()=>cfm('all',wipeAll)};
document.addEventListener('click',x=>{const b=x.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a=='_rs')restoreSn(+b.dataset.t);else if(AC[a])AC[a]()});
document.addEventListener('keydown',x=>{if(x.key=='Enter'&&x.target.id=='lp')unlock()});
document.addEventListener('change',async x=>{if(x.target.id=='lm'){PREF.lockMin=Math.max(0,+x.target.value||0);await kvSet('prefs',PREF)}});
V.data=()=>{let old=false;try{old=localStorage.getItem(K)!==null}catch(_){}
const cb=(k,l)=>`<button class="b d" data-a="${k=='old'?'_delold':'_wipe'}">${cf==k?'Confirmer : action définitive':l}</button>`;
return `<h1>Données</h1><div class="sub">Stockées uniquement sur cet appareil</div><div class="grid">
<div class="card"><h2>Protection</h2><p class="mu">${KEY?'🔒 Chiffrement actif (AES-GCM 256, clé dérivée de ta phrase par PBKDF2).':'⚠️ Tes données ne sont pas chiffrées sur cet appareil.'}</p>${KEY?`<label class="mu">Verrouillage automatique après (minutes, 0 = jamais)</label><input id="lm" type="number" min="0" value="${PREF.lockMin}"><button class="b s" data-a="_lock">Verrouiller maintenant</button>`:`<input id="p1" type="password" placeholder="Phrase secrète (10 caractères minimum)" autocomplete="new-password"><input id="p2" type="password" placeholder="Confirmer la phrase" autocomplete="new-password"><label class="mu"><input type="checkbox" id="ack" style="width:auto"> Je comprends que sans cette phrase mes données sont perdues définitivement.</label><button class="b" data-a="_setpass">Activer le chiffrement</button>`}<div class="mu" id="msg">${e(MSG)}</div></div>
<div class="card"><h2>Sauvegarde</h2><input id="bp" type="password" placeholder="Phrase de la sauvegarde (10+ caractères)" autocomplete="new-password"><div class="row"><button class="b" data-a="_expe">Exporter chiffrée</button><button class="b s" data-a="_expp">Non chiffrée</button></div><div class="mu">À ranger dans l’app Fichiers, jamais sur GitHub. La version non chiffrée contient tout en clair.</div><hr><input type="file" id="bf" accept=".json"><textarea id="bk" placeholder="…ou colle une sauvegarde ici"></textarea><input id="ip" type="password" placeholder="Phrase (si la sauvegarde est chiffrée)"><button class="b" data-a="_imp">Restaurer</button></div>
<div class="card"><h2>Versions automatiques</h2>${SN.map(x=>`<div class="li"><span>${x.enc?'🔒 ':''}${e(x.label)}<div class="mu">${new Date(x.t).toLocaleString('fr-BE')}</div></span><button class="b s f0" data-a="_rs" data-t="${+x.t}">Restaurer</button></div>`).join('')||'<div class="mu">Aucune pour l’instant.</div>'}<div class="mu">Créées avant migration, chiffrement et restauration (8 maximum).</div></div>
${old?`<div class="card"><h2>Ancienne copie non chiffrée</h2><p class="mu">L’ancien stockage (v1) est conservé tel quel. Une fois tes données vérifiées et sauvegardées, supprime-le, surtout si tu actives le chiffrement.</p>${cb('old','Supprimer l’ancienne copie')}</div>`:''}
<div class="card"><h2>Apparence et démo</h2><button class="b s" data-a="theme">Clair / sombre</button><div class="row" style="margin-top:8px"><button class="b s" data-a="demo">Charger la démo</button><button class="b s" data-a="undemo">Retirer la démo</button></div></div>
<div class="card"><h2>Fiabilité du stockage</h2><p class="mu">${PERS?'Stockage marqué persistant par le navigateur. ':''}Le navigateur peut effacer les données d’un site (manque de place, site peu utilisé). Fais des sauvegardes régulières.</p></div>
<div class="card"><h2>Supprimer</h2><p class="mu">Efface toutes les données de cet appareil.</p>${cb('all','Tout supprimer')}</div></div>`};
boot();
