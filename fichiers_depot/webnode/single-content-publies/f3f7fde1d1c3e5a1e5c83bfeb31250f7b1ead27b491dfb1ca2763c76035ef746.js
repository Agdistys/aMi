/* aMi · le bouton flottant V008 · 05/12/2026 — réglages par attributs sur #ami-bf :
   data-bf-sommaire="sélecteur"   le bouton ☰ de la page à actionner ; absent ou introuvable : le bouton fabrique le sommaire
   data-bf-onglets="sélecteur"    (sommaire fabriqué) les onglets de la page ; par défaut, ceux de la première barre d'onglets
   data-bf-chapitres="sélecteur"  (sommaire fabriqué) les titres de chapitre ; par défaut, les <summary> des <details> de premier niveau
   data-bf-recherche="sélecteur"  le bouton 🔍 de la page ; "navbar" : la recherche de la barre commune (V012 : window.amiNav.ouvrirRecherche()) ; absent : pas de 🔍
   data-bf-haut="sélecteur"       (facultatif) le bouton ↑ de la page ; sinon, retour en haut de la page
   data-bf-sceau="sélecteur"      (facultatif) le dessin du sceau ; par défaut .ap-v3 svg
   data-bf-cacher="sélecteurs"    les anciens boutons flottants de la page, séparés par | : cachés, ils restent actionnables */
(function(){function go(){var B=document.getElementById('ami-bf');if(!B||B.dataset.bfPret)return;B.dataset.bfPret='1';
var D=B.dataset,M=B.querySelector('.bf-main'),P=B.querySelector('.bf-pile'),S=B.querySelector('.bf-som'),SL=S.querySelector('.bf-som-l');
var NAV=function(){return document.getElementById('ami-nav-commune');};
function horsBouton(e){return !B.contains(e)&&!e.closest('#ami-nav-commune');}
function pageEl(sel){if(!sel)return null;var L=[].slice.call(document.querySelectorAll(sel));for(var i=0;i<L.length;i++){if(horsBouton(L[i]))return L[i];}return null;}
if(D.bfCacher){D.bfCacher.split('|').forEach(function(s){s=s.trim();if(!s)return;[].forEach.call(document.querySelectorAll(s),function(e){if(!B.contains(e)){e.setAttribute('data-bf-remplace','');e.style.setProperty('display','none','important');}});});}
/* V009 · 07/12/2026 · les anciens ☰ / ↑ flottants que data-bf-cacher ne nommait pas : repérés, cachés (ils restent actionnables) ; le ☰ trouvé devient le sommaire du ⋮. Un seul bouton en bas à droite. */function orphelins(){try{[].forEach.call(document.querySelectorAll('button,a'),function(e){if(B.contains(e)||e.hasAttribute('data-bf-remplace'))return;var t=(e.textContent||'').replace(/\s+/g,'');if(t!=='\u2630'&&t!=='\u2191'&&t!=='\u25b2'&&t!=='\u2b06')return;var s=getComputedStyle(e);if(s.position!=='fixed'||s.display==='none'||s.visibility==='hidden')return;var r=e.getBoundingClientRect();if(!r.width||r.left<innerWidth*0.6||r.top<innerHeight*0.4)return;e.setAttribute('data-bf-remplace','');e.style.setProperty('display','none','important');if(!e.id)e.id='bf-orph-'+Math.random().toString(36).slice(2,8);if(t==='\u2630')D.bfSommaire='#'+e.id;else if(!D.bfHaut)D.bfHaut='#'+e.id;});}catch(x){}}orphelins();[400,1200,3000,6000].forEach(function(t){setTimeout(orphelins,t);});document.addEventListener('click',function(){setTimeout(orphelins,350);setTimeout(orphelins,1200);},true);addEventListener('resize',function(){setTimeout(orphelins,300);});/* V009 · le bandeau Tuto ne se déroule que si l'on clique sur son titre : la recherche (celle de la page ou celle du navigateur) ne l'ouvre plus. */(function(){if(window.__amiGardeTuto)return;window.__amiGardeTuto=1;var der=0,SEL='.ami-bande-pli,#ami-tuto-ec,.ami-tuto,[data-ami-tuto]';document.addEventListener('pointerdown',function(e){var t=e.target;if(t&&t.closest&&(t.closest('summary')||t.closest(SEL)))der=Date.now();},true);document.addEventListener('keydown',function(e){var a=document.activeElement;if((e.key==='Enter'||e.key===' ')&&a&&(a.tagName==='SUMMARY'||(a.closest&&a.closest(SEL))))der=Date.now();},true);document.addEventListener('toggle',function(e){var d=e.target;if(!d||d.tagName!=='DETAILS'||!d.open)return;if(!d.closest(SEL))return;if(Date.now()-der>700)d.open=false;},true);function ombre(){[].forEach.call(document.querySelectorAll('.ami-tuto-hote'),function(h){var R=h.shadowRoot;if(!R||R.__amiGarde)return;R.__amiGarde=1;R.addEventListener('pointerdown',function(){der=Date.now();},true);R.addEventListener('keydown',function(){der=Date.now();},true);R.addEventListener('toggle',function(e){var d=e.target;if(!d||d.tagName!=='DETAILS'||!d.open)return;if(Date.now()-der>700)d.open=false;},true);});}ombre();[300,1200,3000,6000].forEach(function(t){setTimeout(ombre,t);});})();
/* 🔍 sans recherche possible : on retire la ligne entière (sinon un trou dans le pas des ronds) */
var Br=P.querySelector('[data-bf="recherche"]');
if(Br&&!(D.bfRecherche==='navbar'?NAV():pageEl(D.bfRecherche)))Br.parentNode.remove();
var items=function(){return [].slice.call(P.querySelectorAll('.bf-b'));};
var NOMS={haut:'haut de page',sommaire:'sommaire',recherche:'recherche',fluide:'lecture fluide',contraste:'contraste \u00e9lev\u00e9'};
var LAB='Outils de la page : '+items().map(function(b){return NOMS[b.getAttribute('data-bf')]||'';}).filter(Boolean).join(', ');
function ouvrir(on,focus){P.hidden=!on;M.setAttribute('aria-expanded',on?'true':'false');B.classList.toggle('bf-ouvert',on||!S.hidden);
 M.setAttribute('aria-label',on?'Fermer les outils de la page':LAB);
 if(on){fermerSom(false);if(focus){var I=items();if(I.length)I[0].focus();}}}
M.addEventListener('click',function(){if(!S.hidden){fermerSom(true);return;}ouvrir(P.hidden,false);});
M.addEventListener('keydown',function(e){if((e.key==='ArrowUp'||e.key==='Enter'||e.key===' ')&&P.hidden&&S.hidden){e.preventDefault();ouvrir(true,true);}});
B.addEventListener('keydown',function(e){
 if(e.key==='Escape'){if(!S.hidden){e.preventDefault();fermerSom(true);return;}if(!P.hidden){e.preventDefault();ouvrir(false);M.focus();return;}}
 if(!S.hidden&&(e.key==='ArrowDown'||e.key==='ArrowUp')){var L=[].slice.call(S.querySelectorAll('.bf-som-i')),j=L.indexOf(document.activeElement);if(j<0)return;e.preventDefault();var k=e.key==='ArrowDown'?Math.min(L.length-1,j+1):Math.max(0,j-1);L[k].focus();return;}
 if(P.hidden)return;var I=items(),i=I.indexOf(document.activeElement);if(i<0)return;
 /* la pile monte : ↑ remonte dans la pile, ↓ redescend vers le bouton */
 if(e.key==='ArrowUp'){e.preventDefault();(I[i+1]||I[0]).focus();}else if(e.key==='ArrowDown'){e.preventDefault();if(i===0)M.focus();else I[i-1].focus();}});
document.addEventListener('click',function(e){if(B.contains(e.target))return;if(!P.hidden)ouvrir(false);if(!S.hidden)fermerSom(false);});
function cliquer(sel){var c=pageEl(sel);if(c){c.click();return true;}return false;}
function enHaut(){var fx=document.fullscreenElement||document.webkitFullscreenElement||document.querySelector('.ami-faux-fs');
 var opt={top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'};
 var el=(fx&&fx.scrollTop>0)?fx:null;try{if(el)el.scrollTo(opt);else window.scrollTo(opt);}catch(x){window.scrollTo(0,0);}
 /* V005 : la remontée douce peut s'arrêter en route (la barre du site qui se redéplie, un panneau ou un focus de la page) ;
    tant que la personne ne reprend pas la main (molette, toucher, touche, clic), on vérifie et on finit le trajet à 0.
    V006 : pendant le trajet, l'ancrage du défilement est suspendu (overflow-anchor) : la barre du site qui se redéplie près du haut
    faisait sauter la page d'une quarantaine de pixels vers le bas ; et 0 doit tenir 300 ms avant qu'on cesse de veiller. */
 var pos=function(){return el?el.scrollTop:(window.pageYOffset||document.documentElement.scrollTop||0);},
     fin=function(){if(el)el.scrollTop=0;else{try{window.scrollTo({top:0,behavior:'instant'});}catch(x){window.scrollTo(0,0);}}},
     main=false,EV=['wheel','touchstart','keydown','mousedown'],
     lache=function(e){if(e&&e.target&&B.contains(e.target))return;main=true;},
     ancres=[document.documentElement,document.body].concat(el?[el]:[]),av=ancres.map(function(x){return x.style.getPropertyValue('overflow-anchor');}),
     stop=function(){EV.forEach(function(k){removeEventListener(k,lache,true);});ancres.forEach(function(x,i){if(av[i])x.style.setProperty('overflow-anchor',av[i]);else x.style.removeProperty('overflow-anchor');});};
 ancres.forEach(function(x){x.style.setProperty('overflow-anchor','none');});
 EV.forEach(function(k){addEventListener(k,lache,{capture:true,passive:true});});
 var avant=-1,calme=0,zero=0,t0=Date.now(),veille=function(){if(main||Date.now()-t0>4000){stop();return;}var y=pos();
  if(y<=0){if(++zero>=3){stop();return;}avant=y;setTimeout(veille,100);return;}
  zero=0;calme=(y===avant)?calme+1:0;avant=y;
  if(calme>=1||Date.now()-t0>2600){fin();setTimeout(veille,100);return;}
  setTimeout(veille,100);};
 setTimeout(veille,200);}
/* ── le sommaire fabriqué : les onglets, et sous chacun ses titres de chapitre ── */
function texte(el){var t=(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();return t;}
function nomOnglet(t){var ic=t.querySelector('.tab-icon,.og,.e,.anc-e'),l=t.getAttribute('aria-label');
 if(l){var i=ic?texte(ic):((texte(t).match(/\p{Extended_Pictographic}\uFE0F?/u)||[''])[0]);return (i&&l.indexOf(i)<0?i+' ':'')+l;}
 return texte(t).replace(/^(\p{Extended_Pictographic}️?)(?=[^\s\ufe0f])/u,'$1 ');}
function onglets(){var L;if(D.bfOnglets)L=[].slice.call(document.querySelectorAll(D.bfOnglets));
 else{var tl=[].slice.call(document.querySelectorAll('[role="tablist"]')).filter(horsBouton)[0];L=tl?[].slice.call(tl.querySelectorAll('[role="tab"]')):[];}
 return L.filter(horsBouton);}
function panneauDe(t){var id=t.getAttribute('aria-controls')||(t.getAttribute('href')||'').replace(/^#/,'');return id?document.getElementById(id):null;}
function chapitres(dans){var L=[].slice.call((dans||document).querySelectorAll(D.bfChapitres||'details > summary')).filter(horsBouton);
 if(!D.bfChapitres)L=L.filter(function(s){var d=s.parentElement,a=d&&d.parentElement&&d.parentElement.closest('details');return !a||(dans&&!dans.contains(a));});
 return L;}
function item(txt,cls,fn){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.className='bf-som-i '+cls;b.textContent=txt;b.addEventListener('click',function(){fermerSom(false);setTimeout(fn,0);});li.appendChild(b);SL.appendChild(li);return b;}
/* un onglet d'une barre repliée (amiPliOnglets) : le clic ne ferait que la redérouler ; on la déplie d'abord par son ▾, puis on choisit l'onglet */
function choisir(t){var pl=t.closest('.ami-plie,[data-folded]');if(pl){var bb=pl.querySelector('.ami-pli-btn');if(bb)bb.click();}t.click();}
function fabriquer(){SL.textContent='';var O=onglets(),vus=[];
 O.forEach(function(t){var pn=panneauDe(t);var b=item(nomOnglet(t),'bf-som-o',function(){choisir(t);setTimeout(function(){aller(pn||t,null);},60);});
  if(t.getAttribute('aria-selected')==='true')b.setAttribute('aria-current','true');
  if(pn)chapitres(pn).forEach(function(s){vus.push(s);item(texte(s),'bf-som-c',function(){choisir(t);setTimeout(function(){var d=s.parentElement;if(d&&d.tagName==='DETAILS')d.open=true;aller(s,s);},60);});});});
 /* les chapitres qui ne sont dans aucun onglet */
 chapitres(null).forEach(function(s){if(vus.indexOf(s)>=0)return;if(O.some(function(t){var p=panneauDe(t);return p&&p.contains(s);}))return;
  item(texte(s),O.length?'bf-som-c':'bf-som-o',function(){var d=s.parentElement;if(d&&d.tagName==='DETAILS')d.open=true;aller(s,s);});});
 if(!SL.children.length)item('↑ Haut de la page','bf-som-o',enHaut);}
/* aller à un endroit sans qu'il passe sous la barre du site ou sous la barre d'onglets collée */
function couvert(){var bas=0,N=NAV();if(N){var r=N.getBoundingClientRect();bas=Math.max(bas,r.bottom);[].forEach.call(N.querySelectorAll('.anc-poignee,.anc-lang'),function(x){if(x.offsetParent){bas=Math.max(bas,x.getBoundingClientRect().bottom);}});}
 [].forEach.call(document.querySelectorAll('[role="tablist"],nav,.doors,.dl-onglets'),function(e){if(!horsBouton(e))return;var cs=getComputedStyle(e);if(cs.position!=='sticky'&&cs.position!=='fixed')return;var r=e.getBoundingClientRect();if(r.height&&r.top<=bas+4&&r.bottom>0&&r.width>innerWidth*.4)bas=Math.max(bas,r.bottom);});
 return bas;}
function aller(el,focus){if(!el)return;try{el.scrollIntoView({block:'start'});}catch(x){}
 var cale=function(){var c=couvert(),t=el.getBoundingClientRect().top;if(t<c+8||t>c+40)window.scrollBy(0,t-c-12);};
 requestAnimationFrame(cale);setTimeout(cale,380);
 if(focus){try{focus.focus({preventScroll:true});}catch(x){}}}
function ouvrirSom(){fabriquer();S.hidden=false;B.classList.add('bf-ouvert');var f=S.querySelector('[aria-current="true"]')||S.querySelector('.bf-som-i');if(f)f.focus();}
function fermerSom(rendre){if(S.hidden)return;S.hidden=true;B.classList.toggle('bf-ouvert',!P.hidden);if(rendre)M.focus();}
P.addEventListener('click',function(e){var b=e.target.closest('.bf-b');if(!b)return;var k=b.getAttribute('data-bf');ouvrir(false);
 /* la commande de la page est actionnée après ce clic : sinon son « clic à côté ferme » la refermerait aussitôt */
 setTimeout(function(){agir(k);},0);});
/* V010 · 07/12/2026 · ◐ et 💧 : la barre aMi les pilote si elle est là (Aa), sinon les boutons du volume, sinon une bascule de secours. */
function bascule(k){var N=NAV(),o=N?N.querySelector('[data-anc-o='+(k==='contraste'?'contraste':'lecture')+']'):null;
 if(o){o.click();}
 else if(!cliquer(k==='contraste'?'#amiContraste':'#amiLecture,#sv-fluide')){var H=document.documentElement;
  if(k==='contraste')H.classList.toggle('anc-contraste');
  else{var on=!H.classList.contains('bf-fluide');H.classList.toggle('bf-fluide',on);try{document.dispatchEvent(new CustomEvent('ami:lecture',{detail:{actif:on}}));}catch(x){}
   if(on)[].forEach.call(document.querySelectorAll('details'),function(d){if(!B.contains(d))d.open=true;});}}
 setTimeout(etatBascule,90);setTimeout(etatBascule,600);}
function etatBascule(){[['contraste','#amiContraste','anc-contraste','contraste'],['fluide','#amiLecture,#sv-fluide','bf-fluide','lecture']].forEach(function(z){
 var b=P.querySelector('[data-bf='+z[0]+']');if(!b)return;var x=pageEl(z[1]),N=NAV(),o=N?N.querySelector('[data-anc-o='+z[3]+']'):null,H=document.documentElement;
 var on=(x&&x.getAttribute('aria-pressed')==='true')||(o&&o.getAttribute('aria-pressed')==='true')||H.classList.contains(z[2])||
  (z[0]==='contraste'&&(H.classList.contains('contraste')||!!document.querySelector('.ami-contraste')));
 b.setAttribute('aria-pressed',on?'true':'false');});}
function agir(k){
 if(k==='contraste'||k==='fluide'){bascule(k);try{M.focus({preventScroll:true});}catch(x){}return;}
 if(k==='haut'){if(!(D.bfHaut&&cliquer(D.bfHaut)))enHaut();try{M.focus({preventScroll:true});}catch(x){M.focus();}}
 else if(k==='sommaire'){if(!cliquer(D.bfSommaire))ouvrirSom();}
 else if(k==='recherche'){if(D.bfRecherche==='navbar')rechercheNavbar();else cliquer(D.bfRecherche);}}
/* V007 · la recherche de la barre commune : navbar V012 → son API (window.amiNav.ouvrirRecherche) ; le focus passe d'abord sur ⋮,
   pour que la fenêtre de recherche le lui rende en se fermant. API pas encore prête → on attend ami:navbar-pret (une fois).
   Barre plus ancienne (V010–V011, 🔍 dans le groupe Aa) → l'ancien chemin. */
function rechercheNavbar(){var api=window.amiNav;
 if(api&&typeof api.ouvrirRecherche==='function'){try{M.focus({preventScroll:true});}catch(x){}api.ouvrirRecherche();return;}
 var N=NAV();if(!N)return;var o=N.querySelector('[data-anc-o="chercher"]');
 if(o){N.classList.remove('anc-repliee');var aa=N.querySelector('#anc-b-aa');if(aa&&aa.getAttribute('aria-expanded')!=='true')aa.click();if(o.getAttribute('aria-pressed')!=='true')o.click();return;}
 var pret=function(){document.removeEventListener('ami:navbar-pret',pret);if(window.amiNav&&typeof amiNav.ouvrirRecherche==='function'){try{M.focus({preventScroll:true});}catch(x){}amiNav.ouvrirRecherche();}};
 document.addEventListener('ami:navbar-pret',pret);}
/* l'effacement : jamais sur le sceau ; discret pendant le défilement ; absent quand la page n'est plus à l'écran */
var att=false,tm=0;function croise(a,b){return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;}
function maj(){att=false;var cache=false;[].forEach.call(document.querySelectorAll(D.bfSceau||'.ap-v3 svg'),function(sc){var s=sc.getBoundingClientRect();if(!s.width||s.bottom<0||s.top>innerHeight)return;
 var q=M.getBoundingClientRect();if(croise({left:q.left-12,right:q.right+12,top:q.top-24,bottom:q.bottom+24},s))cache=true;});
 B.classList.toggle('bf-sceau',cache);if(cache&&!P.hidden&&document.activeElement&&!B.contains(document.activeElement))ouvrir(false);}
function pousse(){if(!att){att=true;requestAnimationFrame(maj);}B.classList.add('bf-defile');clearTimeout(tm);tm=setTimeout(function(){B.classList.remove('bf-defile');},700);}
addEventListener('scroll',pousse,{passive:true});addEventListener('resize',pousse);document.addEventListener('scroll',pousse,{passive:true,capture:true});
var hote=B.parentElement;if(hote&&hote!==document.body&&window.IntersectionObserver){try{new IntersectionObserver(function(e){B.classList.toggle('bf-hors-vue',!e[0].isIntersecting);},{threshold:0}).observe(hote);}catch(x){}}
ouvrir(false);maj();etatBascule();setTimeout(etatBascule,1500);document.addEventListener('click',function(){setTimeout(etatBascule,350);},true);document.addEventListener('ami:lecture',function(){setTimeout(etatBascule,120);});}
/* la page entière d'abord : les boutons qu'il remplace peuvent venir après lui */
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else setTimeout(go,0);})();
