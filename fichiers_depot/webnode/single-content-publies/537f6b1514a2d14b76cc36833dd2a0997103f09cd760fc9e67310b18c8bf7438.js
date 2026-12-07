try {

(function(){
 'use strict';
 var R = document.getElementById('ami-canon') || document.body;
 if(!R) return;

 /* ── 4 · LE SCEAU DU PIED · « en⚡️re » sur la ligne des deux puces ───
    On ne devine pas l'écart : on le MESURE. Deux émojis au-dessus, un
    seul en dessous — le mot tombait 7 px sous l'axe des puces. Mesuré
    au rendu, le décalage vaut sur n'importe quelle fonte d'émoji.     */
 /* ── 4 et 10 · LE SCEAU DU PIED ──────────────────────────────────────
    LEÇON PAYÉE : j'avais déplacé la COLONNE DE PICTOS pour amener le mot
    sur la ligne des deux puces. C'était l'inverse qu'il fallait faire :
    la colonne tombe DANS les boucles du « & » — l'éclair sur le
    croisement — et ce sont les PUCES qui reviennent à sa hauteur, comme
    la Charte l'écrit elle-même. On ne bouge donc plus les pictos, on
    mesure l'éclair et on y descend les points.                       */
 /* ── 13 · UNE SEULE LIGNE AU PIED ───────────────────────────────────
    Sa règle du 26/10 19h05, et elle est simple une fois dite : le filet
    de la fraction de gauche, la puce, « en⚡️re », la puce et le filet de
    droite sont sur LA MÊME ligne — et cette ligne est le milieu de
    l'encre du « & » (le trait bleu du relevé, juste sous le rouge).
    Deux essais pour l'entendre : j'avais d'abord descendu les puces vers
    le mot (V41), puis monté le mot sur le croisement des boucles (V42).
    Ce n'était ni l'un ni l'autre : tout se range sur une ligne.

    PIÈGE PAYÉ : écrire `transform` en ligne EFFACE le translateX que la
    feuille pose (--gly-dx : les 9,7 % qui font tomber les glyphes dans
    les boucles et non sur la panse). On le reporte toujours.         */
 function sceau(){
   var g  = R.querySelector('.ami-pied .f-sceau .amp-g');
   var sc = R.querySelector('.ami-pied .f-sceau');
   var te = R.querySelector('.ami-pied .f-sceau .f-entre');
   var pts = R.querySelectorAll('.ami-pied .f-amp .f-pt');
   var barre = R.querySelector('.ami-pied .f-eq .frac span + span');
   if(!g || !sc || !te) return;

   /* on repart de la place naturelle, en gardant le décalage horizontal */
   var dx = (getComputedStyle(g).getPropertyValue('--gly-dx') || '0px').trim() || '0px';
   g.style.transform = 'translateX(' + dx + ')';
   [].forEach.call(pts, function(pt){ pt.style.transform = ''; });

   var rs = sc.getBoundingClientRect();
   if(!rs.height) return;
   /* LA LIGNE. Le milieu de l'encre du « & » et le filet de la fraction
      sont à un pixel l'un de l'autre (mesuré). On prend le FILET comme
      référence, puisque c'est lui qu'on voit des deux côtés — et on ne
      déplace jamais le sceau pour l'y amener : il porte la ligne, il ne
      la suit pas. */
   var LIGNE = rs.top + rs.height / 2;
   if(barre){
     var rb0 = barre.getBoundingClientRect();
     if(rb0.height && Math.abs(rb0.top - LIGNE) < 12) LIGNE = rb0.top;
   }

   /* le mot y monte */
   var rt = te.getBoundingClientRect();
   if(rt.height){
     var dy = LIGNE - (rt.top + rt.height/2);
     if(Math.abs(dy) >= 0.4)
       g.style.transform = 'translate(' + dx + ',' + dy.toFixed(2) + 'px)';
   }

   /* les puces aussi — et les filets de fraction sont déjà là : on le
      VÉRIFIE au lieu de le supposer, et on les y amène sinon. */
   /* ── 15a · LE « & » DESCEND JUSTE ASSEZ ─────────────────────────────
      Sa règle du 19h28 : « le haut de ⚡️ doit toucher la boucle du & ».
      On ne baisse donc pas « un chouilla » au jugé : on relève dans le
      DESSIN du glyphe la bande de lignes SANS trou qui sépare les deux
      contre-formes — c'est là que les boucles se croisent — et on pose
      l'esperluette pour que le bas de sa boucle haute tombe sur le haut
      de l'éclair. Mesuré avant : 2,6 px de trop-haut.               */
   var fin = R.querySelector('.ami-pied .ap-fin');
   var ecl = R.querySelector('.ami-pied .f-entre .e');
   if (fin && ecl){
     if (BOUCLE === null) BOUCLE = basDeLaBoucleHaute();
     if (BOUCLE !== null){
       var re2 = ecl.getBoundingClientRect(), rs2 = sc.getBoundingClientRect();
       if (re2.height && rs2.height){
         /* PIÈGE : la boîte du sceau ne bouge pas avec --amp-dy, c'est
            l'ENCRE qui bouge. Une correction cumulée diverge donc à
            chaque passage (mesuré : -1 → 1,6 → 4,2 → 6,8 px). On pose
            une valeur ABSOLUE, pas un ajout. */
         var vise = re2.top - (rs2.top + BOUCLE * rs2.height);
         if (Math.abs(vise) < 24)
           fin.style.setProperty('--amp-dy', vise.toFixed(2) + 'px');
       }
     }
   }

   /* ── 15b · LES PUCES AU MILIEU DU CREUX ─────────────────────────────
      Entre le bord du bloc de formules et le bord du sceau. On mesure le
      creux au lieu de s'en remettre à l'écart du flex, qui colle la puce
      au « & » dès que la colonne est plus large que son texte.      */
   var cols = R.querySelectorAll('.ami-pied .f-col');
   var bordG = null, bordD = null;
   if (cols[0]) [].forEach.call(cols[0].children, function(e){
     var r = e.getBoundingClientRect(); if(!r.width) return;
     if (bordG === null || r.right > bordG) bordG = r.right; });
   if (cols[1]) [].forEach.call(cols[1].children, function(e){
     var r = e.getBoundingClientRect(); if(!r.width) return;
     if (bordD === null || r.left < bordD) bordD = r.left; });
   var rsc = sc.getBoundingClientRect();
   var creux = [ (bordG !== null ? (bordG + rsc.left)/2 : null),
                 (bordD !== null ? (rsc.right + bordD)/2 : null) ];

   [].forEach.call(pts, function(pt, i){
     var rp = pt.getBoundingClientRect();
     if(!rp.height) return;
     var dy2 = LIGNE - (rp.top + rp.height/2);
     var dx2 = 0;
     if (creux[i] !== null && isFinite(creux[i])){
       var cc = creux[i] - (rp.left + rp.width/2);
       if (Math.abs(cc) < 140) dx2 = cc;
     }
     if (Math.abs(dy2) < 0.4 && Math.abs(dx2) < 0.4) return;
     pt.style.transform = 'translate(' + dx2.toFixed(2) + 'px,' + dy2.toFixed(2) + 'px)';
   });

 }

 /* Le bas de la boucle haute du « & », relevé dans le dessin du glyphe
    servi. Rien n'est écrit en dur : une autre fonte, une autre valeur. */
 var BOUCLE = null;
 function basDeLaBoucleHaute(){
   var w = R.querySelector('.ami-pied .amp-w');
   if(!w) return null;
   try{
     var cs2 = getComputedStyle(w), T = 240;
     var cv = document.createElement('canvas'); cv.width = T; cv.height = T;
     var x = cv.getContext('2d', {willReadFrequently:true});
     if(!x) return null;
     x.fillStyle = '#000'; x.fillRect(0,0,T,T);
     x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
     x.font = (cs2.fontWeight || '700') + ' ' + Math.round(T*0.72) + 'px ' + cs2.fontFamily;
     x.fillText('&', T/2, T*0.82);
     var d = x.getImageData(0,0,T,T).data, li = [];
     for (var y=0; y<T; y++){
       var runs = 0, dans = false, vu = false;
       for (var i=0; i<T; i++){
         var v = d[(y*T+i)*4] > 90;
         if (v && !dans){ dans = true; runs++; vu = true; }
         if (!v && dans) dans = false;
       }
       if (vu) li.push({y:y, trous:runs-1});
     }
     if (li.length < 12) return null;
     var h0 = li[0].y, b0 = li[li.length-1].y, H = b0-h0+1, grd = H*0.08;
     var grp = [], cur = [];
     for (var k=1; k<li.length-1; k++){
       var L = li[k];
       if (L.trous === 0 && L.y > h0+grd && L.y < b0-grd){
         if (cur.length && L.y === cur[cur.length-1]+1) cur.push(L.y);
         else { if(cur.length) grp.push(cur); cur = [L.y]; }
       }
     }
     if (cur.length) grp.push(cur);
     if (!grp.length) return null;
     grp.sort(function(a,b){ return b.length - a.length; });
     var pct = (grp[0][0] - h0) / H;
     return (pct > 0.12 && pct < 0.88) ? pct : null;
   }catch(e){ return null; }
 }

 /* ── 19 · « POUR LE DÉSIR DE » ───────────────────────────────────────
    Deux réglages, tous deux mesurés au rendu :
    a) L'AXE. La ligne est bien centrée sur la page (640 px), mais la
       PAIRE « Se Découvrir · Se réUnir » ne l'est pas : la colonne de
       gauche est alignée à droite, celle de droite à gauche, et les deux
       mots n'ont pas la même longueur — leur milieu optique tombe à
       629,7, soit 10,3 px à gauche. L'œil lit l'écart. On recale donc la
       ligne sur la paire, pas sur la page.
    b) LA HAUTEUR. « Pour » et « Le Désir de » sont séparés de 2,3 px,
       mais « Le Désir de » et « Se Découvrir » de 15,7 : ça se lit comme
       un double saut de ligne. On ramène l'écart à 6 px.           */
 function pourLeDesir(){
   var haut = R.querySelector('.ami-pied .f-haut');
   var acts = R.querySelectorAll('.ami-pied .f-col .f-act');
   if(!haut || acts.length < 2 || !document.createRange) return;
   var rg = document.createRange();
   var enc = function(e){ rg.selectNodeContents(e); return rg.getBoundingClientRect(); };
   var a = enc(acts[0]), z = enc(acts[1]);
   if(!a.width || !z.width) return;

   haut.style.transform = '';
   var axe = (a.left + z.right) / 2;
   var b = haut.querySelector('b');
   if (b){
     var rb = enc(b).left, rd = rb;
     var mins = haut.querySelectorAll('.f-min');
     var der = mins.length > 1 ? enc(mins[mins.length-1]).right : enc(b).right;
     var centre = (enc(b).left + der) / 2;
     var dx = axe - centre;
     if (Math.abs(dx) >= 0.4 && Math.abs(dx) < 80)
       haut.style.transform = 'translateX(' + dx.toFixed(2) + 'px)';
   }

   haut.style.marginBottom = '';
   var basTexte = (b ? enc(b).bottom : haut.getBoundingClientRect().bottom);
   var hautAct = Math.min(a.top, z.top);
   var vide = hautAct - basTexte;
   var mb = parseFloat(getComputedStyle(haut).marginBottom) || 0;
   if (vide > 6.5 && vide < 60)
     haut.style.marginBottom = (mb - (vide - 6)).toFixed(2) + 'px';
 }

 /* ── 14 · LE BLANC SOUS LE PIED ──────────────────────────────────────
    Ouvert tout seul, le fichier laisse voir le blanc de la page sous le
    bloc (html et body sont transparents, et body garde sa marge de
    8 px). Dans Webnode le bloc est enfoui sous les enveloppes du site :
    il n'est JAMAIS enfant direct de body. C'est donc ce test-là, et pas
    une supposition, qui décide — et la couleur se lit sur le bloc.   */
 function fondDeLaPage(){
   if(!R || R.parentElement !== document.body) return;
   var fond = getComputedStyle(R).backgroundColor;
   if(!fond || fond === 'rgba(0, 0, 0, 0)' || fond === 'transparent') return;
   document.documentElement.style.background = fond;
   document.body.style.background = fond;
 }

 /* ── 10c · LES DEUX BLOCS À LA LARGEUR DU TEXTE DU DESSOUS ───────────
    On mesure l'ENCRE de « Tu es un Beau Cadeau… », pas sa boîte, qui
    fait toute la page. Une fonte plus large donnera une grille plus
    large : c'est voulu, les deux bougent ensemble.                   */
 function largeurDuPied(){
   var bas = R.querySelector('.ami-pied .f-bas');
   var fin = R.querySelector('.ami-pied .ap-fin');
   var amp = R.querySelector('.ami-pied .f-amp');
   if(!bas || !fin || !amp || !document.createRange) return;
   var rg = document.createRange();
   rg.selectNodeContents(bas);
   var vise = rg.getBoundingClientRect().width;      /* la largeur visée */
   if(!(vise > 40)) return;
   /* Un plancher qui ne se devine pas : la plus large ligne des deux
      colonnes, doublée, plus le sceau. En deçà, « Plaisir d'Offrir »
      viendrait toucher le « & ».                                    */
   var large = 0;
   [].forEach.call(R.querySelectorAll('.ami-pied .f-col > *'), function(e){
     var w = e.getBoundingClientRect().width;
     if(w > large) large = w;
   });
   var plancher = 2 * large + amp.getBoundingClientRect().width + 48;
   fin.style.setProperty('--f-largeur', Math.round(Math.max(vise, plancher)) + 'px');
 }

 /* ── 11 · LE HAUT DE PAGE ────────────────────────────────────────────
    La règle sort de son <main> — qui la rétrécissait à 1 080 px — et
    vient se poser juste après la une, en bandeau pleine largeur ; le
    bandeau d'esprit critique passe derrière elle, collé aux onglets. */
 function hautDePage(){
   var regle = R.querySelector('.regle');
   var bande = R.querySelector('.ami-bande-pli');
   var barre = R.querySelector('.bar');
   if(!regle || !bande || !barre) return;
   if(!bande.classList.contains('v45-collee')) bande.classList.add('v45-collee');
   if(!regle.classList.contains('v45-bandeau')) regle.classList.add('v45-bandeau');
   /* l'ordre voulu : la une · la règle · le bandeau · les onglets */
   if(regle.nextElementSibling !== bande){
     bande.parentNode.insertBefore(regle, bande);
   }
   if(bande.nextElementSibling !== barre){
     barre.parentNode.insertBefore(bande, barre);
   }
   var vide = R.querySelector('main:empty');
   if(vide) vide.style.display = 'none';
 }

 /* ── 9 · « ▾ TOUT DÉPLIER » SOUS LE TITRE DE LA PARTIE ───────────────
    La Charte le dit d'elle-même — « en pastille dorée, sous le titre de
    la partie » — mais son script le posait en tête du volet, donc
    AU-DESSUS du portail. On le repose juste après.                   */
 function boutonSousLePortail(){
   [].forEach.call(R.querySelectorAll('section.pan'), function(pan){
     var b = pan.querySelector(':scope > .ch-tout');
     var portail = pan.querySelector(':scope > .portail');
     if(!b || !portail) return;
     if(b.previousElementSibling === portail) return;
     portail.parentNode.insertBefore(b, portail.nextSibling);
   });
 }

 /* ── 7 · LE SOUS-ONGLET DANS LA LIGNE ────────────────────────────────
    Le nom se LIT sur l'onglet, il n'est jamais recopié en dur.       */
 /* ── 18a · LES ONGLETS SANS ARTICLE ──────────────────────────────────
    Sa règle du 19h52 : « retire les articles (la le les), comme ça on a
    un peu plus de place pour le texte, car c'est petit ». On ne retire
    que l'article de TÊTE, jamais un « du » ou un « de » à l'intérieur ;
    et le nom entier est gardé sur l'élément (data-plein + title), pour
    que rien ne disparaisse.                                          */
 var ARTICLE = /^(?:Les|Le|La)\s+|^L[\u2019']\s*/;
 function sansArticle(el){
   if(!el || el.dataset.v45 === '1') return;
   var plein = (el.textContent || '').trim();
   var court = plein.replace(ARTICLE, '');
   el.dataset.v45 = '1';
   if(court === plein || !court) return;
   el.dataset.plein = plein;
   el.textContent = court;
   var bt = el.closest('button, a');
   if(bt && !bt.getAttribute('title')) bt.setAttribute('title', plein);
 }
 function onglelsSansArticle(){
   [].forEach.call(R.querySelectorAll('.bar .ong .ot, .sbar .tb-lbl, .sbar .sous-btn .t'),
     sansArticle);
 }

 /* ── 18b · LE NOM DU SOUS-ONGLET, PAS SON COMPTEUR ───────────────────
    Le bouton « 🔤 Définitions<span class="n">210</span> » n'a pas de
    libellé à lui : mon repli prenait donc son PREMIER enfant, c'est-à-
    dire le compteur, et affichait « 210 » en gras dans la ligne. On lit
    maintenant le texte du bouton en ayant retiré compteurs et
    sous-titres, et on enlève l'émoji de tête : l'onglet primaire porte
    déjà le sien.                                                    */
 function nomDu(bouton){
   if(!bouton) return '';
   var n = bouton.querySelector('.tb-lbl, .t, .ot');
   var txt;
   if(n){ txt = n.textContent; }
   else {
     var c = bouton.cloneNode(true);
     [].forEach.call(c.querySelectorAll('.n, .tb-pol, .d, .os, .cpt'),
       function(e){ e.remove(); });
     txt = c.textContent;
   }
   txt = (txt || '').trim();
   try{ txt = txt.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, ''); }
   catch(e){ txt = txt.replace(/^[^\p{L}\p{N}]+/u, ''); }
   return txt.replace(ARTICLE, '').trim();
 }

 function ligne(){
   var bar = R.querySelector('.bar');
   if(!bar) return;
   var enroule = bar.classList.contains('enroulee');
   var sb = [].filter.call(R.querySelectorAll('.sbar'), function(s){
     return !s.hidden && s.getBoundingClientRect().height > 0 || (enroule && !s.hidden);
   })[0];
   var actif = bar.querySelector('.ong.on');
   var vieux = bar.querySelector('.v40-sous');

   [].forEach.call(R.querySelectorAll('.sbar'), function(s){
     s.classList.toggle('sous-dans-la-ligne', enroule);
   });

   if(!enroule || !sb || !actif){ if(vieux) vieux.remove(); return; }
   var nom = nomDu(sb.querySelector('[aria-selected="true"], .on'));
   if(!nom){ if(vieux) vieux.remove(); return; }
   var sp = vieux;
   if(!sp){
     sp = document.createElement('span');
     sp.className = 'v40-sous';
     sp.setAttribute('aria-hidden','true');
     sp.innerHTML = '<span class="v40-pt">·</span><span class="v40-n"></span>';
   }
   sp.querySelector('.v40-n').textContent = nom;
   if(actif.nextSibling !== sp) actif.parentNode.insertBefore(sp, actif.nextSibling);
 }

 /* ── 3 · LE REPLI AU DÉFILEMENT ──────────────────────────────────────
    La poignée ▴ existait, mais il fallait aller la chercher : la rangée
    ne s'enroulait jamais toute seule. Elle est présentée à l'arrivée,
    s'enroule dès qu'elle se colle, et se redéploie quand on remonte.  */
 var bar = R.querySelector('.bar');
 var mainPosee = 0;          /* un choix à la main vit quatre secondes */

 /* UNE RANGÉE COLLÉE MENT SUR SA PLACE : son offsetTop suit le collage.
    On pose donc un fantôme de hauteur nulle juste avant elle.         */
 var fantome = null;
 if(bar && bar.parentNode){
   fantome = document.createElement('div');
   fantome.setAttribute('aria-hidden','true');
   fantome.style.cssText = 'height:0;margin:0;padding:0;border:0';
   bar.parentNode.insertBefore(fantome, bar);
 }

 /* La poignée est fabriquée par la Charte APRÈS ce script : on ne peut pas
    s'y accrocher directement. On délègue, et surtout on SURVEILLE la classe
    de la rangée — ainsi la ligne suit, qui que ce soit qui la replie.    */
 if(bar){
   bar.addEventListener('click', function(e){
     if(e.target.closest && e.target.closest('.plier')) mainPosee = Date.now();
   }, true);
   if(window.MutationObserver){
     new MutationObserver(function(){ ligne(); })
       .observe(bar, {attributes:true, attributeFilter:['class']});
   }
 }

 /* UN DÉFILEMENT QU'ON PROVOQUE SOI-MÊME N'EST PAS UN DÉFILEMENT.
    Un clic d'onglet fait descendre la page jusqu'à la rangée : sans cette
    garde, la rangée s'enroulait à l'instant même où on vient de l'ouvrir,
    et on ne voyait jamais ses sous-onglets. On la PRÉSENTE, et elle ne
    s'enroule qu'au premier vrai mouvement — 120 px suffisent.          */
 var presentation = null;

 function presente(){
   presentation = window.scrollY;
   if(bar) bar.classList.remove('enroulee');
   ligne();
 }

 function lire(){
   if(Date.now() - mainPosee < 4000) return;
   if(!bar || !fantome) return;
   if(presentation !== null){
     if(Math.abs(window.scrollY - presentation) < 120) return;
     presentation = null;
   }
   var collee = (parseFloat(getComputedStyle(bar).top) || 0) + 2;
   var enroule = fantome.getBoundingClientRect().top <= collee;
   if(bar.classList.contains('enroulee') !== enroule){
     bar.classList.toggle('enroulee', enroule);
   }
   ligne();
 }

 /* UNE TRANSITION SE JUGE QUAND LE DÉFILEMENT EST REPOSÉ.              */
 var tempo = null;
 function auDefilement(){ clearTimeout(tempo); tempo = setTimeout(lire, 180); }

 window.addEventListener('scroll', auDefilement, {passive:true});
 window.addEventListener('resize', function(){ sceau(); largeurDuPied(); pourLeDesir(); boutonSousLePortail(); auDefilement(); });

 /* Un clic d'onglet change la sous-rangée : on la regarde à nouveau,
    après le silence que la Charte s'accorde déjà.                     */
 R.addEventListener('click', function(e){
   if(!e.target.closest) return;
   if(e.target.closest('.ong, .sog, .sous-btn, .tab-btn')){
     setTimeout(function(){ onglelsSansArticle(); presente(); sceau(); }, 720);
     setTimeout(ligne, 1400);
   }
 }, true);

 function depart(){ fondDeLaPage(); hautDePage(); largeurDuPied(); sceau(); pourLeDesir(); boutonSousLePortail(); onglelsSansArticle(); ligne(); }
 if(document.readyState === 'complete') setTimeout(depart, 260);
 else window.addEventListener('load', function(){ setTimeout(depart, 260); });
 setTimeout(depart, 1200); setTimeout(boutonSousLePortail, 2000);
 if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(function(){ largeurDuPied(); sceau(); pourLeDesir(); }, 140); });
})();

} catch(e) { console.error("Contrat · module 18", e); }