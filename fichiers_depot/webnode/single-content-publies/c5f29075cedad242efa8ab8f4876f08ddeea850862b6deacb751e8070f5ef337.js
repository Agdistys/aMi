

(function(){'use strict';if(window.__amiHalo)return;window.__amiHalo=1;
 var SEL='button,[role=button],a.btn,a.button,input[type=button],input[type=submit]';
 var HORS='nav,[role=tablist],[role=tab],summary,#amiBarre,#ami-nav-commune,#ami-bf,.ami-bf,.ami-barre,.ami-bande-pli,.ami-tuto-hote,[data-ami-sans-halo],.ami-bottomfold-row,.v2-haut,.close-chapter,.amim-close-fold,.ami-annex-close,.bottom-fold,[class*="sommaire"],[id*="sommaire"],[class*="som-"],[id*="som"],[class*="toc"],[id*="toc"],.ami-som,#ami-som';
 var ONGLET=/(^|[\s_-])(tab|tabs|onglet|onglets|nav|menu|coin|picto|pager|toggle-tab)([\s_-]|$)/i;
 var CHOIX=/(^|\s)(on|active|actif|sel|selected|choisi|is-active|is-selected|current|ici|pressed|checked)(\s|$)/;
 function texte(e){return (e.value||e.textContent||'').replace(/\s+/g,' ').trim()}
 function eligible(e){if(e.closest(HORS))return false;if(ONGLET.test(e.className&&e.className.baseVal!==undefined?e.className.baseVal:(e.className||'')))return false;
  var t=texte(e);if(t.length<2||!/[A-Za-z\u00C0-\u00FF]/.test(t))return false;var r=e.getBoundingClientRect();if(r.width&&r.width<40)return false;return true}
 function choisi(e){return e.getAttribute('aria-pressed')==='true'||e.getAttribute('aria-checked')==='true'||e.getAttribute('aria-selected')==='true'||CHOIX.test(' '+(e.className||'')+' ')}
 function poser(root){(root.querySelectorAll?root:document).querySelectorAll(SEL).forEach(function(e){if(!e.classList.contains('ami-halo')&&eligible(e))e.classList.add('ami-halo')});etat()}
 function etat(){var vus=new Set();document.querySelectorAll('.ami-halo').forEach(function(e){var p=e.parentElement;if(!p||vus.has(p))return;vus.add(p);
   var g=[].filter.call(p.children,function(x){return x.classList&&x.classList.contains('ami-halo')});if(g.length<2)return;
   var c=g.filter(choisi);g.forEach(function(x){var on=c.indexOf(x)>=0;x.classList.toggle('ami-halo-choisi',on);x.classList.toggle('ami-halo-eteint',c.length>0&&!on)})})}
 var t=0;function plus_tard(){clearTimeout(t);t=setTimeout(function(){poser(document)},120)}
 function go(){poser(document);new MutationObserver(function(m){for(var i=0;i<m.length;i++){if(m[i].type==='childList'&&m[i].addedNodes.length){plus_tard();return}if(m[i].type==='attributes'&&m[i].target.classList&&m[i].target.classList.contains('ami-halo')){clearTimeout(t);t=setTimeout(etat,60);return}}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-pressed','aria-checked','aria-selected']});
  document.addEventListener('click',function(){setTimeout(etat,80)},true)}
 if(document.readyState==='complete')setTimeout(go,600);else window.addEventListener('load',function(){setTimeout(go,600)})})();
