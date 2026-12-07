
/* ══════════════════════════════════════════════════════════════════
   LE COLLANT SOUS L'HABILLAGE — repris MOT POUR MOT de la Charte
   (scripts `ami-charte-pont-du-collant` et
   `ami-charte-decale-ce-qui-colle`, 26/09/2026), seule la racine est
   rendue générique : le bloc du volume, quel que soit son nom.

   Mesuré le 26/10 sur agdistys.fr/ami-leveil-de-lia, à 1 500 px de
   défilement : la navbar du volume était à −998 et la rangée d'onglets
   à 397 au lieu de 48 — deux ancêtres Webnode (DIV.b-c et
   DIV.wnd-page) portent overflow:hidden, ce qui fait d'eux la boîte de
   référence du collant. Et la barre de progression, elle, fonctionnait
   (fixed, 427 px de large sur 1 200) mais l'en-tête fixe de Webnode
   (80 px) était peint par-dessus.
   La Charte réglait les deux depuis septembre. Diane : « la charte est
   ok, t'as juste à faire pareil. »
   ══════════════════════════════════════════════════════════════════ */

/* ── LE PONT DU COLLANT (26/09/2026) ────────────────────────────────────────────────────────────────
   « position:sticky » cesse d'agir dès qu'un ANCÊTRE porte overflow hidden/auto/scroll : l'élément se
   colle alors à une boîte qui, elle, ne défile pas. Les habillages de site (Webnode entre autres) posent
   couramment overflow-x:hidden pour mater les débordements. On remplace, sur les seuls ancêtres du bloc,
   « hidden » par « clip » : ça coupe pareil, et ça ne crée pas de conteneur de défilement. ── */
(function(){'use strict';
 var R=document.getElementById('ami-vol-complementarite')||document.getElementById('ami-charte');
 if(!R) return;
 function libere(){
   var e=R.parentElement, n=0;
   while(e && e!==document.documentElement){
     var c=getComputedStyle(e);
     if(c.overflowX==='hidden'){ e.style.overflowX='clip'; n++; }
     if(c.overflowY==='hidden'){ e.style.overflowY='visible'; n++; }
     e=e.parentElement;
   }
   return n;
 }
 libere();
 /* l'habillage peut arriver après nous : on repasse une fois la page posée */
 window.addEventListener('load', libere);
 setTimeout(libere, 600); setTimeout(libere, 2000);
})();


/* ── CE QUI COLLE SE POSE SOUS CE QUE L'HÔTE OCCUPE (V11, 26/09/2026) ──────────
   Diane : « j'ai ma navbarre Webnode sticky, et la navbarre de la page passe en
   dessous. » La V10 visait une liste de noms et a raté nav.ami-barre. Ici on ne
   nomme plus rien : on prend tout ce qui colle en haut DANS le bloc, on retient
   la hauteur qu'il demandait, et on y ajoute celle de l'hôte. Écartés : les
   en-têtes de tableaux et tout ce qui colle à l'intérieur d'un rouleau — ceux-là
   ne collent pas à la fenêtre, les décaler les ferait sauter. */
(function(){'use strict';
 var R = document.getElementById('ami-vol-complementarite') || document.getElementById('ami-charte');
 if (!R) return;
 var dernier = -1;

 function hautDeLHote(){
   if (document.fullscreenElement || document.webkitFullscreenElement || document.querySelector('.i-faux-fs')) return 0;   /* plein écran : l'en-tête du site n'est plus là */
   var bas = 0, x = Math.round(window.innerWidth / 2);
   [1, 3].forEach(function(y){
     var l = document.elementsFromPoint(x, y) || [];
     [].slice.call(l).forEach(function(e){
       if (!e || e === document.documentElement || e === document.body) return;
       if (R.contains(e) || e.contains(R)) return;          /* pas nous, ni notre parent */
       var c = getComputedStyle(e);
       if (c.position !== 'fixed' && c.position !== 'sticky') return;
       var r = e.getBoundingClientRect();
       if (r.height <= 0 || r.height > 260) return;         /* une barre, pas un décor */
       if (r.width < window.innerWidth * 0.6) return;       /* large, donc elle barre l'écran */
       if (r.top > 12) return;                              /* posée tout en haut */
       if (r.bottom > bas) bas = Math.round(r.bottom);
     });
   });
   return bas;
 }

 function dansUnRouleau(e){
   var p = e.parentElement;
   while (p && p !== R && p !== document.body) {
     var c = getComputedStyle(p);
     if (/auto|scroll/.test(c.overflowY) || /auto|scroll/.test(c.overflowX)) return true;
     p = p.parentElement;
   }
   return false;
 }

 function collants(){
   var out = [];
   /* 26/10 : dans la Charte, la barre d'architecture vit DANS #ami-charte ;
      dans l'Éveil elle est posée JUSTE AVANT #ami-leveil-de-lia, et la barre
      de progression est un <div id="prog"> frère lui aussi. Scanner la seule
      racine les laissait derrière — mesuré : les onglets passaient bien à
      128 px, la navbar et la barre de progression restaient à 0, sous
      l'en-tête de l'hôte.
      On scanne donc la BOÎTE DU BLOC — le parent de la racine. Chez Webnode
      c'est .b-c, qui ne contient que notre bloc ; l'en-tête du site vit
      ailleurs dans le document et n'est donc jamais touché. Sur une page
      autonome ce parent est <body>, et il n'y a pas d'hôte à heurter. */
   var PORTEE = (R.parentElement && R.parentElement !== document.documentElement)
                ? R.parentElement : R;
   /* 04/11 : on ne regarde que les éléments que les feuilles du bloc déclarent sticky ou fixed (et les styles en ligne) — le balayage complet coûtait des centaines de ms */
   var tous = (function(){ var sels = [], ok = true; try { [].forEach.call(document.styleSheets, function(sh){ var o = sh.ownerNode; if (!o || !PORTEE.contains(o)) return; (function walk(rs){ [].forEach.call(rs, function(r){ if (r.cssRules && !r.selectorText) walk(r.cssRules); else if (r.style && /sticky|fixed/.test(r.style.position || '')) sels.push(r.selectorText); }); })(sh.cssRules); }); } catch(e){ ok = false; }
     if (!ok) return [PORTEE].concat([].slice.call(PORTEE.querySelectorAll('*')));
     var vus = [PORTEE]; sels.forEach(function(sl){ try { [].forEach.call(PORTEE.querySelectorAll(sl), function(e){ if (vus.indexOf(e) < 0) vus.push(e); }); } catch(e){} });
     [].forEach.call(PORTEE.querySelectorAll('[style*="position"]'), function(e){ if (vus.indexOf(e) < 0) vus.push(e); });
     return vus; })();
   tous.forEach(function(e){
     var c = getComputedStyle(e);
     if (c.position !== 'sticky' && c.position !== 'fixed') return;
     if (/^(TH|THEAD|TR|TD|CAPTION)$/.test(e.tagName)) return;   /* en-tête de tableau */
     if (dansUnRouleau(e)) return;                               /* colle dans son rouleau */
     out.push(e);
   });
   return out;
 }

 /* On ne retient AUCUNE hauteur : celle que la feuille de style demande peut
    changer d'un instant à l'autre (min(var(--nav-h),9rem) suit la barre qui se
    replie). À chaque passe on lui rend la parole, on écoute, puis on ajoute. */
 function pose(){
   var hote = hautDeLHote();
   var neuf = (pose.hote !== hote);   /* 04/11 : n'écrire sur la racine que si la hauteur change — chaque écriture recalculait toute la page */
   if (neuf) document.documentElement.style.setProperty('--top-site', hote + 'px');
   var barres = (pose.liste && !pose.sale) ? pose.liste : (pose.liste = collants());
   pose.sale = false;
   (pose.faits || []).forEach(function(e){ if (barres.indexOf(e) < 0) e.style.removeProperty('top'); });
   pose.faits = barres;
   barres.forEach(function(e){ e.style.removeProperty('top'); });
   var dits = barres.map(function(e){ return parseFloat(getComputedStyle(e).top); });
   barres.forEach(function(e, i){
     var t = dits[i];
     if (!isFinite(t) || t > 260) return;   /* top:auto, ou posé bas : pas notre affaire */
     e.style.setProperty('top', Math.round(t + hote) + 'px', 'important');
   });
   if (neuf) {
     R.style.setProperty('scroll-padding-top', (hote + 96) + 'px');
     pose.hote = hote;
   }
   dernier = hote;
 }

 function refais(){ pose.sale = true; pose(); }
 refais();
 window.addEventListener('load', refais);
 window.addEventListener('resize', function(){ pose.sale = true; });
 (function(){ if (!window.MutationObserver) return; var dern = 0, prevu = null; new MutationObserver(function(){ if (prevu) return; var att = Math.max(0, 2000 - (Date.now() - dern)); prevu = setTimeout(function(){ prevu = null; dern = Date.now(); pose.sale = true; }, att); }).observe(R, {childList:true, subtree:true}); })();
 document.addEventListener('fullscreenchange', function(){ setTimeout(refais, 60); });
 document.addEventListener('webkitfullscreenchange', function(){ setTimeout(refais, 60); });
 (function(){ if (!window.MutationObserver) return; var f = null; function etat(){ return !!document.querySelector('.i-faux-fs'); } var o = new MutationObserver(function(){ var n = etat(); if (n !== f) { f = n; setTimeout(refais, 60); } }); [document.documentElement, document.body, document.getElementById('evo')].forEach(function(e){ if (e) o.observe(e, {attributes:true, attributeFilter:['class']}); }); })();
 window.addEventListener('resize', pose);
 var t = null;
 /* la barre se replie EN DÉFILANT : il faut repasser pendant le défilement,
    sinon les onglets restent posés à la hauteur de la barre dépliée. */
 window.addEventListener('scroll', function(){
   if (t) return;
   t = setTimeout(function(){ t = null; pose(); }, 120);
 }, {passive:true});
 /* le bloc se déplie encore un moment après l'arrivée : on repasse */
 [400, 1200, 2500, 5000].forEach(function(ms){ setTimeout(refais, ms); });
})();
