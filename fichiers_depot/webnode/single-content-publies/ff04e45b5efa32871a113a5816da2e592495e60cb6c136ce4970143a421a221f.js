(function(){'use strict';
/* 🪞 L'Ultime Test pour Voir ses Chaînes — Consentement : de la Réalité à la Liberté.
   Un seul bloc, six étapes. Données : #t8u-data (8 Plans de la Table, leurs 64 questions et exemples usuels, 8 Portes de l'InCorporation).
   Rien n'est envoyé ni stocké : l'état vit dans la page. */
var R=document.getElementById('t8u-w'),SRC=document.getElementById('t8u-data');if(!R||!SRC)return;
var DATA;try{DATA=JSON.parse(SRC.textContent)}catch(e){return}
var PL=DATA.plans,PO=DATA.portes;
function vierge(){return{decision:'',faits:'',pense:'',ressens:'',portes:{},seuils:{},zoom:{},niveau:null,notes:'',evac:''}}
var S=vierge();
var NIV=[[0,'Consentement souverain','Libre, éclairé, réversible, sans pression.','#e6b450','#111'],
 [1,'Compromis conscient','Un choix assumé, avec des concessions dites et acceptées.','#3a9a5e','#fff'],
 [2,'Consentement adaptatif','Oui par contexte, pas par désir : à revisiter.','#e08a2e','#111'],
 [3,'Consentement érodé','Une pression diffuse ; le coût du non grandit.','#d04848','#fff'],
 [4,'Consentement contraint','Le non coûtait trop cher : ce n’est plus un oui.','#7a1e1e','#fff'],
 [5,'Non-consentement structurel','Le refus n’existait pas comme option.','#f2ede2','#09090e','Mentir pour Obtenir c’est Trahir ; Mentir pour Coucher c’est Violer.']];
var REP={oui:'Oui',pt:'Pas tout à fait',non:'Non',ps:'Pas sûr·e'};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cap(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s}
var nTip=0;
/* une question avec son exemple au survol (et au toucher) */
function tip(q,ex,tag){var t=el(tag||'b','t8u-tip',q);t.tabIndex=0;if(!ex)return t;var b=el('span','t8u-tipbox');b.id='t8u-tip'+(nTip++);b.setAttribute('role','tooltip');
 b.appendChild(el('b',null,'🌿 Exemples usuels'));b.appendChild(document.createTextNode('\n'+ex));t.appendChild(b);t.setAttribute('aria-describedby',b.id);return t}
var ETAPES=[['🌍','La Réalité'],['⛩️','Les 8 Seuils'],['🖼️','Le Zoom 8×8'],['⛓','Voir ses Chaînes'],['🛡️','La Protection'],['🕊️','Ma Liberté']];
var steps=R.querySelector('.t8u-steps'),panes=R.querySelector('.t8u-panes'),prev=R.querySelector('.t8u-prev'),next=R.querySelector('.t8u-next'),pos=R.querySelector('.t8u-pos');
var cur=0,BT=[],PN=[];
ETAPES.forEach(function(e,i){var li=el('li'),b=el('button',null,e[0]+' '+(i+1)+'. '+e[1]);b.type='button';b.setAttribute('role','tab');b.id='t8u-t'+i;b.setAttribute('aria-controls','t8u-p'+i);
 b.addEventListener('click',function(){aller(i)});li.appendChild(b);steps.appendChild(li);BT.push(b);
 var p=el('div','t8u-pane');p.id='t8u-p'+i;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);panes.appendChild(p);PN.push(p)});
function ouverts(){return PL.filter(function(p){var v=S.seuils[p.p];return v==='non'||v==='pt'||v==='ps'})}
function reponses(r,cle,etat){var w=el('div','t8u-rep');[['oui','Oui'],['pt','Pas tout à fait'],['non','Non']].concat(cle==='seuil'?[['ps','Pas sûr·e']]:[]).forEach(function(x){
 var b=el('button',null,x[1]);b.type='button';b.setAttribute('data-v',x[0]);b.setAttribute('aria-pressed',r()===x[0]?'true':'false');
 b.addEventListener('click',function(){var v=r()===x[0]?null:x[0];etat(v);[].forEach.call(w.children,function(y){y.setAttribute('aria-pressed',v&&y===b?'true':'false')})});w.appendChild(b)});return w}
/* ── 1 · La Réalité ── */
function r1(){var p=PN[0];p.innerHTML='';p.appendChild(el('h4','t8u-h','🌍 La Réalité — ce qui s’est passé'));
 p.appendChild(el('p','t8u-s','D’abord les faits, puis ce que j’en pense, puis ce que je ressens : les séparer, c’est déjà se libérer d’une chaîne. Puis la Porte par où c’est entré en moi.'));
 function zone(id,lab,ph,k,aide){var l=el('label','t8u-lab',lab);l.htmlFor=id;p.appendChild(l);if(aide){var a=el('p','t8u-aide');a.innerHTML=aide;p.appendChild(a)}
  var t=el('textarea');t.id=id;t.rows=3;t.placeholder=ph;t.value=S[k];t.addEventListener('input',function(){S[k]=t.value});p.appendChild(t)}
 zone('t8u-dec','La décision, la situation que j’examine','Ex. : ce soin, ce contrat, cette relation, cette soirée…','decision');
 zone('t8u-faits','📍 Les Faits — ce que j’ai vu, entendu, ce qui est daté','Qui, quoi, quand, où ; ce qui peut se montrer.','faits');
 zone('t8u-pense','💭 Ce que J’en Pense','Ce que j’en comprends, ce que je suppose de ses intentions…','pense',
  'C’est mon <b>interprétation</b>. Dire « <i>j’ai ressenti que tu étais dans une démarche…</i> » est une Interprétation : c’est ce que je pense, pas ce que je ressens.');
 zone('t8u-ressens','⚡️ Ce que Je Ressens','Peur, colère, lourdeur dans la poitrine…','ressens',
  'Un <b>Ressenti</b> est une émotion dans le corps ou la psyché : peur, joie, colère, tristesse, peine, lourdeur dans la poitrine, oreille bouchée, mal aux doigts… C’est ce que je ressens. Il est une donnée du vécu ; seul, il n’établit pas une intention.');
 p.appendChild(el('label','t8u-lab','🏆 L’InCorporation : La Porte Réceptacle du Vivant 💦'));
 p.appendChild(el('p','t8u-aide','Par quelle Porte c’est entré en moi ?'));
 var g=el('div','t8u-portes');PO.forEach(function(o){var l=el('label','t8u-porte'),c=el('input');c.type='checkbox';c.checked=!!S.portes[o.n];c.addEventListener('change',function(){S.portes[o.n]=c.checked});
  var d=el('span');d.innerHTML='<b>'+o.e+' '+esc(o.n)+'</b> <small>'+esc(o.lieu)+' · '+esc(o.entre)+'</small><small><i>'+esc(o.q)+'</i></small>';l.appendChild(c);l.appendChild(d);g.appendChild(l)});p.appendChild(g);
 p.appendChild(el('p','t8u-s','« Tout ce qui entre en nous nous transforme. » — Trois grandes Portes : la Bouche (le physique), l’Esprit (le psychique), le Sexe (l’éthique, le karmique).'))}
/* ── 2 · Les 8 Seuils ── */
function r2(){var p=PN[1];p.innerHTML='';p.appendChild(el('h4','t8u-h','⛩️ Les 8 Seuils — une question par Plan'));
 p.appendChild(el('p','t8u-s','Réponds pour la décision que tu examines. « Pas tout à fait » et « Pas sûr·e » comptent : un doute est un Seuil à éclairer.'));
 PL.forEach(function(o){var d=el('div','t8u-seuil');d.style.setProperty('--pc',o.col);
  var h=el('div','t8u-qh');h.appendChild(el('span','t8u-pl',o.p));var q=el('span','t8u-q',o.seuil+' — ');q.appendChild(tip(o.q,o.ex));h.appendChild(q);d.appendChild(h);
  var e=el('div','t8u-etat');
  function etat(){var v=S.seuils[o.p];e.innerHTML=v==='oui'?'<span class="t8u-cle">🔑 Clé tenue : '+esc(o.cle)+'</span>':(v?'<span class="t8u-br">🕳️ Brèche possible : '+esc(o.br)+'</span> · <span class="t8u-cle">🔑 la Clé à retrouver : '+esc(o.cle)+'</span>':'')}
  d.appendChild(reponses(function(){return S.seuils[o.p]},'seuil',function(v){if(v)S.seuils[o.p]=v;else delete S.seuils[o.p];etat()}));
  etat();d.appendChild(e);p.appendChild(d)})}
/* ── 3 · Le Zoom 8×8 ── */
function r3(){var p=PN[2];p.innerHTML='';p.appendChild(el('h4','t8u-h','🖼️ Le Zoom 8×8 — les questions croisées'));
 var o=ouverts();if(!o.length){p.appendChild(el('p','t8u-vide','Aucun Seuil en « Non », « Pas tout à fait » ou « Pas sûr·e » pour l’instant. Tu peux revenir à l’étape 2, ou passer à la suite.'));return}
 p.appendChild(el('p','t8u-s','Pour chaque Seuil qui doute, ses 8 questions vues par les 8 Plans. Réponds à celles qui te parlent : une case laissée vide ne vaut ni oui ni non. Chaque question a sa fiche complète dans la Table.'));
 var COL={};PL.forEach(function(x){COL[x.p]=x.col});
 o.forEach(function(x){var z=el('div','t8u-zoom');z.style.setProperty('--pc',x.col);z.appendChild(el('h4',null,x.p+' · '+x.seuil));var zl=el('div','t8u-zl');
  x.ligne.forEach(function(c){var k=c.id,r=el('div','t8u-zr');r.style.setProperty('--cc',COL[c.c]||x.col);r.appendChild(el('span','t8u-c',c.c));
   var h=el('div','t8u-qh');h.appendChild(tip(c.q,c.ex,'span'));var a=el('a','t8u-fl','→ fiche');a.href='#'+k;a.setAttribute('data-fiche',k);h.appendChild(document.createTextNode(' '));h.appendChild(a);r.appendChild(h);
   r.appendChild(reponses(function(){return S.zoom[k]&&S.zoom[k].v},'zoom',function(v){if(v)S.zoom[k]={v:v,p:x.p,c:c.c,q:c.q};else delete S.zoom[k]}));zl.appendChild(r)});z.appendChild(zl);p.appendChild(z)});
 [].forEach.call(p.querySelectorAll('a[data-fiche]'),function(a){a.addEventListener('click',function(ev){var f=document.getElementById(a.getAttribute('data-fiche'));if(!f)return;if(ev.defaultPrevented)return; /* la navigation du volume (onglets) s’en est chargée */
  ev.preventDefault();
  for(var d=f;d;d=d.parentElement){if(d.tagName==='DETAILS')d.open=true}f.open=true;f.scrollIntoView({behavior:'smooth',block:'start'})})})}
/* ── 4 · Voir ses Chaînes — et le niveau proposé ── */
function propose(){var n=[],d=[],a=0;PL.forEach(function(x){var v=S.seuils[x.p];if(!v)return;a++;if(v==='non')n.push(x);else if(v!=='oui')d.push(x)});
 if(!a)return null;var has=function(c){return n.some(function(x){return x.p===c})},L=function(t){return t.map(function(x){return x.p}).join(', ')},lv,why;
 if(has('RÉ')){lv=5;why='RÉ = Non : je ne suis pas en état de consentir — sans capacité, le oui n’existe pas.'}
 else if(has('MI')){lv=5;why='MI = Non : je ne peux pas choisir autre chose — le refus n’existait pas comme option.'}
 else if(has('DO')){lv=4;why='DO = Non : refuser m’exposait à des représailles — le non coûtait trop cher.'}
 else if(n.length>=2){lv=4;why=n.length+' Seuils en Non ('+L(n)+') : plusieurs Clés manquent.'}
 else if(n.length===1){lv=3;why='Un Seuil en Non ('+L(n)+') : une Clé manque, la pression s’installe.'}
 else if(d.length>=3){lv=3;why=d.length+' Seuils qui doutent ('+L(d)+') : une pression diffuse.'}
 else if(d.length){lv=2;why=d.length+' Seuil'+(d.length>1?'s':'')+' qui doute'+(d.length>1?'nt':'')+' ('+L(d)+') : un oui par contexte, à revisiter.'}
 else{var z=Object.keys(S.zoom).filter(function(k){return S.zoom[k].v!=='oui'}).length;
  if(a<8){lv=0;why='Tous les Seuils répondus sont en Oui.'}else if(z){lv=1;why='Les 8 Clés sont tenues, mais '+z+' question'+(z>1?'s':'')+' croisée'+(z>1?'s':'')+' ne sont pas en Oui : des concessions, à dire.'}else{lv=0;why='Les 8 Clés sont tenues.'}}
 if(a<8)why+=' Proposition partielle : '+(8-a)+' Seuil'+(8-a>1?'s':'')+' sans réponse.';
 return{n:lv,why:why}}
function r4(){var p=PN[3];p.innerHTML='';p.appendChild(el('h4','t8u-h','⛓ Voir ses Chaînes — de la Brèche à la Perversion'));
 var o=ouverts();if(!o.length)p.appendChild(el('p','t8u-vide','Aucune Brèche déclarée. Si tout est « Oui », les 8 Clés sont tenues.'));
 else{p.appendChild(el('p','t8u-s','Une Brèche, c’est ce qui empêche l’accès ; la Perversion, c’est la fuite dans la déchéance qui s’y engouffre. Les nommer, c’est commencer à s’en délier.'));
  o.forEach(function(x){var d=el('div','t8u-chaine');d.style.setProperty('--pc',x.col);
   d.innerHTML='<span class="t8u-pl">'+esc(x.p)+'</span> <span class="t8u-br">🕳️ '+esc(x.br)+' — '+esc(cap(x.brd))+'</span><br><span class="t8u-pv">💥 '+esc(x.pv)+(x.pvd?' — '+esc(x.pvd):'')+'</span><br><span class="t8u-cle">🔑 '+esc(x.cle)+' — '+esc(x.cledesc)+'</span>';p.appendChild(d)})}
 p.appendChild(el('label','t8u-lab t8u-niv-l','📊 Où se situe ce consentement ?'));
 var pr=propose(),bx=el('div','t8u-prop');
 if(pr){var v=NIV[pr.n];bx.innerHTML='🧮 <b>Niveau proposé</b> : <b class="n" style="background:'+v[3]+';color:'+v[4]+'">'+v[0]+'</b><b>'+esc(v[1])+'</b><span class="why">Parce que : '+esc(pr.why)+'</span><span class="why">Le calcul propose, il lit tes réponses ; c’est toi qui connais ta situation : ajuste si besoin.</span>'}
 else bx.innerHTML='🧮 Réponds aux 8 Seuils (étape 2) : un niveau te sera proposé, avec sa raison. Tu pourras l’ajuster.';
 p.appendChild(bx);
 var choisi=S.niveau!=null?S.niveau:(pr?pr.n:null);
 var n=el('div','t8u-niv');NIV.forEach(function(v){var l=el('label'),r=el('input');r.type='radio';r.name='t8u-niv';r.checked=choisi===v[0];r.addEventListener('change',function(){S.niveau=v[0]});
  if(pr&&pr.n===v[0])l.className='prop';
  var s=el('span');s.innerHTML='<span class="n" style="background:'+v[3]+';color:'+v[4]+'">'+v[0]+'</span> <b>'+esc(v[1])+'</b> — '+esc(v[2])+(v[5]?'<span class="x">'+esc(v[5])+'</span>':'');l.appendChild(r);l.appendChild(s);n.appendChild(l)});p.appendChild(n);
 p.appendChild(el('p','t8u-s','Seuls 0 et 1 valent consentement. Si le non n’était plus possible, le oui perd sa valeur.'))}
/* ── 5 · La Protection ── */
function r5(){var p=PN[4];p.innerHTML='';p.appendChild(el('h4','t8u-h','🛡️ De la Question à la Protection'));
 var o=ouverts();if(!o.length){p.appendChild(el('p','t8u-vide','Rien à protéger d’après tes réponses — ou rien encore de déclaré. Les suites concrètes des 64 questions restent dans la Table.'))}
 else{p.appendChild(el('p','t8u-s','Pour chaque Brèche : ce qui peut protéger, le recours possible, et les articles du Code Peinal aMi qui la nomment (survole un article pour son titre).'));
  o.forEach(function(x){var d=el('div','t8u-prot');d.style.setProperty('--pc',x.col);
   d.innerHTML='<b style="color:'+x.col+'">'+esc(x.p)+' · '+esc(x.seuil)+'</b> <span class="t8u-br">🕳️ '+esc(x.br)+'</span><p>🛡️ '+esc(x.prot)+'</p><p>🆘 '+esc(x.rec)+'</p><p class="t8u-code">⚖️ '+x.code.map(function(c){return '<a href="'+esc(c.u)+'" target="_blank" rel="noopener" title="'+esc(c.t)+'">'+esc(c.t.split(' · ')[0])+'</a>'}).join(' · ')+'</p>';p.appendChild(d)})}
 var l=el('label','t8u-lab','✍️ Ce que je décide de faire, à qui j’en parle, quand');l.htmlFor='t8u-notes';var t=el('textarea');t.id='t8u-notes';t.rows=3;t.value=S.notes;t.placeholder='Une personne de confiance, un relais, une date pour revérifier…';t.addEventListener('input',function(){S.notes=t.value});p.appendChild(l);p.appendChild(t)}
/* ── 6 · Ma Liberté ── */
function texte(){var L=[],d=new Date(),o=ouverts(),pr=propose();
 L.push('🪞 L’ULTIME TEST POUR VOIR SES CHAÎNES — Consentement : de la Réalité à la Liberté 🕊️');L.push('Protocole de ConScience aMi · 8.1 Complémentarité');L.push('📅 '+d.toLocaleDateString('fr-FR')+' '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}));L.push('');
 L.push('🌍 LA RÉALITÉ');L.push('Situation : '+(S.decision||'—'));L.push('📍 Faits : '+(S.faits||'—'));L.push('💭 Ce que j’en pense : '+(S.pense||'—'));L.push('⚡️ Ce que je ressens : '+(S.ressens||'—'));
 var po=PO.filter(function(x){return S.portes[x.n]}).map(function(x){return x.e+' '+x.n});L.push('🏆 Portes du Vivant : '+(po.length?po.join(' · '):'—'));L.push('');
 L.push('⛩️ LES 8 SEUILS');PL.forEach(function(x){var v=S.seuils[x.p];L.push(x.p+' · '+x.q+' → '+(v?REP[v]+(v==='oui'?' — 🔑 '+x.cle:''):'—'))});L.push('');
 var z=Object.keys(S.zoom);if(z.length){L.push('🖼️ LE ZOOM 8×8');z.forEach(function(k){var q=S.zoom[k];L.push(q.p+'×'+q.c+' · '+q.q+' → '+REP[q.v])});L.push('')}
 L.push('⛓ MES CHAÎNES');if(!o.length)L.push('Aucune Brèche déclarée.');o.forEach(function(x){L.push(x.p+' · 🕳️ '+x.br+' → 💥 '+x.pv+' · 🔑 à retrouver : '+x.cle)});
 L.push('Niveau proposé : '+(pr?pr.n+' · '+NIV[pr.n][1]+' — '+pr.why:'—'));
 var ch=S.niveau!=null?S.niveau:(pr?pr.n:null);L.push('Niveau retenu : '+(ch==null?'—':ch+' · '+NIV[ch][1]+(pr&&S.niveau!=null&&S.niveau!==pr.n?' (ajusté)':'')));L.push('');
 L.push('🛡️ CE QUE JE DÉCIDE');L.push(S.notes||'—');L.push('');
 L.push('🌊 L’ÉVACUATION — ce que je lâche, ce que je rends');L.push(S.evac||'—');L.push('');
 L.push('Rien n’a quitté ce navigateur. Ce n’est ni un verdict juridique, ni un diagnostic : un repère pour voir clair.');return L.join('\n')}
function hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2)}).join('')}
function r6(){var p=PN[5];p.innerHTML='';p.appendChild(el('h4','t8u-h','🕊️ Mon Récap — Emprise & Liberté'));
 var l=el('label','t8u-lab','🌊 L’Évacuation — ce que je lâche, ce que je rends');l.htmlFor='t8u-evac';p.appendChild(l);
 p.appendChild(el('p','t8u-aide','Ce qui est entré par une Porte et ne m’appartient pas : une honte, une dette, une peur, une croyance, un lien… Ce qui est entré peut aussi sortir : le nommer, c’est commencer à le rendre.'));
 var ev=el('textarea');ev.id='t8u-evac';ev.rows=3;ev.value=S.evac;ev.placeholder='Je rends… Je lâche… Je ne porte plus…';p.appendChild(ev);
 p.appendChild(el('p','t8u-s','Relis ta fiche. Tu peux la sceller (une empreinte qui montre plus tard qu’elle n’a pas changé), la copier ou la télécharger.'));
 var pre=el('pre','t8u-fiche');pre.textContent=texte();p.appendChild(pre);var st=el('p','t8u-statut');st.setAttribute('role','status');
 ev.addEventListener('input',function(){S.evac=ev.value;pre.textContent=texte();st.textContent=''});
 var a=el('div','t8u-act');
 function bt(t,f){var b=el('button',null,t);b.type='button';b.addEventListener('click',f);a.appendChild(b)}
 bt('🕯️ Sceller',function(){var tx=texte();if(!(window.crypto&&crypto.subtle)){st.textContent='Le sceau demande une page sécurisée (https).';return}
  crypto.subtle.digest('SHA-256',new TextEncoder().encode(tx)).then(function(h){pre.textContent=tx+'\n🕯️ SCEAU SHA-256 : '+hex(h);st.textContent='Scellé. Rien n’a quitté ton navigateur.'})});
 bt('📋 Copier',function(){var t=pre.textContent;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){st.textContent='Copié.'},function(){st.textContent='Copie impossible : sélectionne le texte.'});else st.textContent='Copie impossible : sélectionne le texte.'});
 bt('📥 Télécharger',function(){var t=pre.textContent,b=new Blob([t],{type:'text/plain;charset=utf-8'}),u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download='Ultime_Test_Consentement_'+new Date().toISOString().slice(0,10)+'.txt';(document.getElementById('ami-vol-complementarite')||document.body).appendChild(l);l.click();setTimeout(function(){URL.revokeObjectURL(u);l.remove()},500);st.textContent='Fiche téléchargée.'});
 bt('↺ Recommencer',function(){S=vierge();BT.forEach(function(b){b.classList.remove('fait')});aller(0);monte()});
 p.appendChild(a);p.appendChild(st);
 var f=el('p','t8u-fin');f.innerHTML='Voir ses chaînes, c’est déjà en tenir les Clés.<br><a href="#c7-regle-or">Φ La Règle d’Or : L’Harmonie</a>';p.appendChild(f)}
var REND=[r1,r2,r3,r4,r5,r6];
function aller(i){if(i!==cur)BT[cur].classList.add('fait');cur=i;REND[i]();PN.forEach(function(p,k){p.classList.toggle('on',k===i)});
 BT.forEach(function(b,k){b.setAttribute('aria-selected',k===i?'true':'false');b.tabIndex=k===i?0:-1});
 prev.disabled=i===0;next.disabled=i===ETAPES.length-1;pos.textContent='Étape '+(i+1)+' sur '+ETAPES.length}
/* remonter juste au-dessus des étapes, sous les titres collants des chapitres ouverts */
function couvre(){var m=0,L=[].filter.call(document.querySelectorAll('[class*="i-colle"]'),function(e){return !/i-colle-ph/.test(e.className)&&!R.contains(e)&&!e.contains(R)}).map(function(e){return e.getBoundingClientRect()}).filter(function(r){return r.height>0&&r.height<320&&r.bottom>0}),k=1;
 while(k){k=0;L.forEach(function(r){if(r.top<=m+24&&r.bottom>m){m=r.bottom;k=1}})}
 for(var d=R.parentElement;d;d=d.parentElement){if(d.tagName==='DETAILS'&&d.open){var s=d.querySelector(':scope>summary');if(s){var c=getComputedStyle(s);if(c.position==='sticky'||c.position==='fixed'){var r=s.getBoundingClientRect();if(r.top<=24&&r.bottom>0)m=Math.max(m,r.bottom)}}}}return m}
/* remonter juste au-dessus des étapes, sous les barres collées (onglets du volume, titres de chapitre) */
function haut(){R.style.scrollMarginTop=(couvre()+10)+'px';try{R.scrollIntoView({block:'start',behavior:'instant'})}catch(e){R.scrollIntoView(true)}}
function monte(){haut();setTimeout(haut,180);setTimeout(haut,450)} /* le cadre Webnode suit la hauteur avec un temps de retard */
prev.addEventListener('click',function(){if(cur>0){aller(cur-1);monte()}});
next.addEventListener('click',function(){if(cur<ETAPES.length-1){aller(cur+1);monte()}});
aller(0);
/* exemples : un toucher ouvre, un second referme */
var W=document.getElementById('t8u');
W.addEventListener('click',function(e){var t=e.target.closest('.t8u-tip');if(t&&e.target.closest('.t8u-tipbox'))return;
 [].forEach.call(W.querySelectorAll('.t8u-tip.on'),function(x){if(x!==t)x.classList.remove('on')});if(t)t.classList.toggle('on')});
document.addEventListener('keydown',function(e){if(e.key==='Escape')[].forEach.call(W.querySelectorAll('.t8u-tip.on'),function(x){x.classList.remove('on')})});
/* définitions au toucher (Jauge / Juge) */
[].forEach.call(document.querySelectorAll('#t8u .t8u-def'),function(s){s.addEventListener('click',function(){var n=s.parentElement.nextElementSibling;
 if(n&&n.classList&&n.classList.contains('t8u-defbox')&&n.dataset.k===s.textContent){n.remove();return}
 if(n&&n.classList&&n.classList.contains('t8u-defbox'))n.remove();var b=el('p','t8u-defbox',s.getAttribute('title'));b.dataset.k=s.textContent;s.parentElement.insertAdjacentElement('afterend',b)})});
})();
