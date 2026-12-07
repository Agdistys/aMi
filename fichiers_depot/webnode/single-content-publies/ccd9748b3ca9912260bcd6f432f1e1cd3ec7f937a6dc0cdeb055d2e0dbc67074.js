(function(){
  /* ══ LA MESURE DU SCEAU ═════════════════════════════════════════════
     Trois inconnues, une seule source : l'encre réelle du « & » dans la
     police réellement servie. On ne la devine pas — on la mesure, à
     chaque chargement et à chaque redimensionnement.
       · la boîte épouse l'encre  → les deux points sont équidistants ;
       · le signe se recale dedans → son dessin, pas sa gouttière ;
       · les glyphes glissent de 9,7 % → ils tombent dans les boucles.
     Si les métriques manquent, on ne touche à rien : le CSS de repli
     vaut mieux qu'un calcul faux.                                    */
  var fin = document.querySelector('#evo-common-footer .ap-fin'); if(!fin) return;
  var amp = fin.querySelector('.amp-w'), boite = fin.querySelector('.f-sceau');
  if(!amp || !boite) return;
  var ctx = document.createElement('canvas').getContext('2d');
  var RATIO = -0.097;      /* relevé au pixel sur la planche du modèle */

  function mesure(){
    var cs = getComputedStyle(amp), F = parseFloat(cs.fontSize);
    if(!(F > 0)) return;
    ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + F + 'px ' + cs.fontFamily;
    var m = ctx.measureText('&');
    var g = -m.actualBoundingBoxLeft, d = m.actualBoundingBoxRight;
    var h = m.actualBoundingBoxAscent, b = m.actualBoundingBoxDescent;
    var largeur = d - g, hauteur = h + b;
    if(!(largeur > 4 && hauteur > 4)) return;         /* métriques absentes */

    /* l'encre est-elle centrée dans la chasse ? sinon on rattrape */
    var dx = m.width / 2 - (g + d) / 2;
    /* la boîte centre la LIGNE, pas l'encre : on corrige la verticale */
    var dy = 0, fa = m.fontBoundingBoxAscent, fd = m.fontBoundingBoxDescent;
    if(typeof fa === 'number' && typeof fd === 'number')
      dy = -((fa - fd) / 2 + (b - h) / 2);

    /* On mesure un rendu DÉJÀ mis à l'échelle : les valeurs sortent en
       pixels finaux, et --sc ne doit surtout pas s'appliquer une
       seconde fois. Les replis du CSS, eux, la portent — d'où le calc()
       dans leur déclaration et le var() nu ici. */
    fin.style.setProperty('--enc-l', largeur.toFixed(2) + 'px');
    fin.style.setProperty('--enc-h', hauteur.toFixed(2) + 'px');
    fin.style.setProperty('--amp-dx', dx.toFixed(2) + 'px');
    fin.style.setProperty('--amp-dy', dy.toFixed(2) + 'px');
    fin.style.setProperty('--gly-dx', (RATIO * largeur).toFixed(2) + 'px');
  }

  if(document.fonts && document.fonts.ready) document.fonts.ready.then(mesure);
  else addEventListener('load', mesure);
  mesure();
  var t; addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(mesure, 140); });
})();
