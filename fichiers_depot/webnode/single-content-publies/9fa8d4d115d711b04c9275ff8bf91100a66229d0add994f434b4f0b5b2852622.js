
(function(){
 'use strict';
 var R = document.body;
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
   var g  = R.querySelector('#evo-common-footer .f-sceau .amp-g');
   var sc = R.querySelector('#evo-common-footer .f-sceau');
   var te = R.querySelector('#evo-common-footer .f-sceau .f-entre');
   var pts = R.querySelectorAll('#evo-common-footer .f-amp .f-pt');
   var barre = R.querySelector('#evo-common-footer .f-eq .frac span + span');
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
   var fin = R.querySelector('#evo-common-footer .ap-fin');
   var ecl = R.querySelector('#evo-common-footer .f-entre .e');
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
   var cols = R.querySelectorAll('#evo-common-footer .f-col');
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
   var w = R.querySelector('#evo-common-footer .amp-w');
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
   var haut = R.querySelector('#evo-common-footer .f-haut');
   var acts = R.querySelectorAll('#evo-common-footer .f-col .f-act');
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
   var bas = R.querySelector('#evo-common-footer .f-bas');
   var fin = R.querySelector('#evo-common-footer .ap-fin');
   var amp = R.querySelector('#evo-common-footer .f-amp');
   if(!bas || !fin || !amp || !document.createRange) return;
   var rg = document.createRange();
   rg.selectNodeContents(bas);
   var vise = rg.getBoundingClientRect().width;      /* la largeur visée */
   if(!(vise > 40)) return;
   /* Un plancher qui ne se devine pas : la plus large ligne des deux
      colonnes, doublée, plus le sceau. En deçà, « Plaisir d'Offrir »
      viendrait toucher le « & ».                                    */
   var large = 0;
   [].forEach.call(R.querySelectorAll('#evo-common-footer .f-col > *'), function(e){
     var w = e.getBoundingClientRect().width;
     if(w > large) large = w;
   });
   var plancher = 2 * large + amp.getBoundingClientRect().width + 48;
   fin.style.setProperty('--f-largeur', Math.round(Math.max(vise, plancher)) + 'px');
 }


 function depart(){ largeurDuPied(); sceau(); pourLeDesir(); }
 if(document.fonts && document.fonts.ready) document.fonts.ready.then(depart);
 window.addEventListener('load',depart);
 var t;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(depart,180);});
 depart();
})();
