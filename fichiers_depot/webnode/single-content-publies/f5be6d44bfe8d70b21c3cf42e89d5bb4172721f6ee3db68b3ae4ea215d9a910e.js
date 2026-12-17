
/* aMi halo V002 - 17/12/2026 - (1) chaque bouton n'est examine qu'une fois, lectures puis ecritures groupees : la V001 relisait la mise en page a chaque bouton (17 s sur l'Initiation) ; (2) le halo garde la couleur propre du bouton (element, onglet choisi) au lieu de tout passer a l'or */
(function(){'use strict';if(window.__amiHalo)return;window.__amiHalo=2;
 var SEL='button,[role=button],a.btn,a.button,input[type=button],input[type=submit]';
 var HORS='nav,[role=tablist],[role=tab],summary,#amiBarre,#ami-nav-commune,#ami-bf,.ami-bf,.ami-barre,.ami-bande-pli,.ami-tuto-hote,[data-ami-sans-halo],.ami-bottomfold-row,.v2-haut,.close-chapter,.amim-close-fold,.ami-annex-close,.bottom-fold,[class*="sommaire"],[id*="sommaire"],[class*="som-"],[id*="som"],[class*="toc"],[id*="toc"],.ami-som,#ami-som';
 var ONGLET=/(^|[\s_-])(tab|tabs|onglet|onglets|nav|menu|coin|picto|pager|toggle-tab)([\s_-]|$)/i;
 var CHOIX=/(^|\s)(on|active|actif|sel|selected|choisi|is-active|is-selected|current|ici|pressed|checked)(\s|$)/;
 var LETTRE=/[A-Za-z\u00C0-\u00FF]/,RGB=/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s\/]+([\d.]+))?/,vus=new WeakSet();
 function cls(e){var c=e.className;return c&&c.baseVal!==undefined?c.baseVal:(c||'')}
 function texte(e){return (e.value||e.textContent||'').replace(/\s+/g,' ').trim()}
 function tri(e){if(e.closest(HORS)||ONGLET.test(cls(e)))return 0;var t=texte(e);if(t.length<2)return 1;return LETTRE.test(t)?2:0}
 function choisi(e){return e.getAttribute('aria-pressed')==='true'||e.getAttribute('aria-checked')==='true'||e.getAttribute('aria-selected')==='true'||CHOIX.test(' '+cls(e)+' ')}
 function lit(s){var m=RGB.exec(s||'');if(!m)return null;var a=m[4]===undefined?1:+m[4];if(a<.3)return null;var r=+m[1],g=+m[2],b=+m[3];return{r:r,g:g,b:b,sat:Math.max(r,g,b)-Math.min(r,g,b),lum:(.2126*r+.7152*g+.0722*b)/255}}
 /* la couleur propre : la plus saturee du fond, du bord et du texte ; le texte garde sa couleur s'il se lit sur fond sombre (clair, ou colore) */
 function propre(cs){var c=[lit(cs.backgroundColor),lit(cs.borderTopColor),lit(cs.color)].filter(function(x){return x&&x.sat>=45});c.sort(function(a,b){return b.sat-a.sat});var t=lit(cs.color);
  return{ah:c.length?c[0].r+','+c[0].g+','+c[0].b:'',ahc:t&&(t.lum>=.3||(t.sat>=60&&t.lum>=.2))?t.r+','+t.g+','+t.b:''}}
 function pose(e,p){if(p.ah)e.style.setProperty('--ami-ah',p.ah);else e.style.removeProperty('--ami-ah');if(p.ahc)e.style.setProperty('--ami-ahc',p.ahc);else e.style.removeProperty('--ami-ahc')}
 function poser(){var cand=[];document.querySelectorAll(SEL).forEach(function(e){if(vus.has(e))return;var k=tri(e);if(k===1)return;vus.add(e);if(k===2)cand.push(e)});
  if(!cand.length)return;var w=[],p=[],rond=[];cand.forEach(function(e){var r=e.getBoundingClientRect(),cs=getComputedStyle(e);w.push(r.width);p.push(propre(cs));
   /* un noeud de schema (bouton rond, aussi haut que large) est un picto : on n'y touche pas */
   var rad=cs.borderTopLeftRadius||'';rond.push(/%$/.test(rad)?parseFloat(rad)>=40:(r.width>0&&Math.abs(r.width-r.height)<r.width*.15&&parseFloat(rad)>=Math.min(r.width,r.height)*.4))});
  cand.forEach(function(e,i){if(w[i]&&w[i]<40||rond[i])return;e.__amiBase=p[i];pose(e,p[i]);e.classList.add('ami-halo')});etat()}
 function etat(){var vu=new Set(),lire=[];document.querySelectorAll('.ami-halo').forEach(function(e){var pa=e.parentElement;if(!pa||vu.has(pa))return;vu.add(pa);
   var g=[].filter.call(pa.children,function(x){return x.classList&&x.classList.contains('ami-halo')});if(g.length<2)return;
   var c=g.filter(choisi);g.forEach(function(x){var on=c.indexOf(x)>=0,ei=c.length>0&&!on;if(x.classList.contains('ami-halo-choisi')!==on)x.classList.toggle('ami-halo-choisi',on);if(x.classList.contains('ami-halo-eteint')!==ei)x.classList.toggle('ami-halo-eteint',ei);
    if(on&&!x.__amiLu)lire.push(x);if(!on&&x.__amiLu){x.__amiLu=0;if(x.__amiBase)pose(x,x.__amiBase)}})});
  /* la couleur d'un bouton choisi se lit sans le halo, en un seul passage */
  if(lire.length){lire.forEach(function(x){x.classList.remove('ami-halo')});var q=lire.map(function(x){return propre(getComputedStyle(x))});lire.forEach(function(x,i){x.__amiLu=1;pose(x,q[i].ah?q[i]:(x.__amiBase||q[i]));x.classList.add('ami-halo')})}}
 var t=0,u=0;function plus_tard(){clearTimeout(t);t=setTimeout(poser,250)}
 function go(){poser();new MutationObserver(function(m){for(var i=0;i<m.length;i++){if(m[i].type==='childList'&&m[i].addedNodes.length){plus_tard();return}if(m[i].type==='attributes'&&m[i].target.classList&&m[i].target.classList.contains('ami-halo')&&m[i].attributeName!=='style'){clearTimeout(u);u=setTimeout(etat,60);return}}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-checked','aria-selected','class']});
  document.addEventListener('click',function(){setTimeout(etat,80)},true)}
 var lance=function(){(window.requestIdleCallback||function(f){setTimeout(f,1)})(go,{timeout:2500})};
 if(document.readyState==='complete')setTimeout(lance,600);else window.addEventListener('load',function(){setTimeout(lance,600)})})();
