(function(){
  var N=document.getElementById('amiBarre'); if(!N) return;
  var COEUR=document.getElementById('amiCoeur');
  var PORTES=[].slice.call(N.querySelectorAll('.porte[data-c]'));

  /* ── ouvrir · fermer un tiroir ─────────────────────────────────────
     Multi-ouverture : aucune porte n'en referme une autre. On peut
     tout lire d'un coup si on veut. */
  function pose(p,ouvrir){
    var t=N.querySelector('.tiroir[data-c="'+p.dataset.c+'"]');
    p.setAttribute('aria-expanded',ouvrir?'true':'false');
    if(t) t.classList.toggle('on',ouvrir);
  }
  function fermeTout(){ PORTES.forEach(function(p){ pose(p,false); }); }
  PORTES.forEach(function(p){
    p.addEventListener('click',function(){
      var t=N.querySelector('.tiroir[data-c="'+p.dataset.c+'"]');
      pose(p, !(t && t.classList.contains('on')));
    });
  });

  /* ── LE CŒUR · il appelle les trois pôles, ou les renvoie ──────────
     Replié, la barre n'est que le nom et le cœur — c'est l'état 1 de
     la maquette. Replier referme aussi les tiroirs : on ne laisse pas
     un contenu ouvert sous une porte qui n'est plus là. */
  var minuterie=null;
  function deplie(on,anime){
    var etait=!N.classList.contains('replie');
    N.classList.toggle('replie',!on);
    if(!on) fermeTout();
    if(COEUR){
      COEUR.setAttribute('aria-expanded',on?'true':'false');
      COEUR.title = on ? '❤️‍🔥 Refermer — ne laisser que le cœur'
                       : '❤️‍🔥 Éclore — le nom, Le Temple, La Forêt, L’Atelier';
    }
    /* 𑁍 l'éclosion ne joue qu'au passage fermé → ouvert, jamais au
       chargement ni deux fois de suite : une fleur ne s'ouvre qu'une fois */
    if(on && anime && !etait){
      N.classList.remove('fleurit'); void N.offsetWidth;   /* relance l'animation */
      N.classList.add('fleurit');
      clearTimeout(minuterie);
      minuterie=setTimeout(function(){ N.classList.remove('fleurit'); },700);
    }
  }
  function estDeplie(){ return !N.classList.contains('replie'); }
  if(COEUR) COEUR.addEventListener('click',function(){ deplie(!estDeplie(),true); });

  /* ── les Tomes ouvrent leurs Volumes — sans refermer les voisins ──── */
  N.querySelectorAll('button.m[data-p]').forEach(function(b){
    b.addEventListener('click',function(){
      var ouvrir=!b.classList.contains('on');
      var v=N.querySelector('.vols[data-p="'+b.dataset.p+'"]');
      b.classList.toggle('on',ouvrir);
      if(v) v.classList.toggle('on',ouvrir);
    });
  });

  /* ══ LE SOUFFLE DE LA BARRE ════════════════════════════════════════
     Déployée à l'arrivée · repliée au premier défilement · redéployée
     Depuis le 16/10 elle ne revient plus d'elle-même : déplier est un geste.
     Deux seuils, pas un :
     sans hystérésis la barre clignote au moindre tremblement de
     molette. Et on n'agit qu'au FRANCHISSEMENT, jamais à chaque tick —
     sinon un dépli volontaire serait effacé au défilement suivant. */
  var HAUT=14, BAS=64, enHaut=true, autoOk=true;
  deplie(false,false);

  function souffle(){
    var y=window.pageYOffset||document.documentElement.scrollTop||0;
    if(enHaut && y>BAS){ enHaut=false; if(autoOk) deplie(false,false); }
    else if(!enHaut && y<=HAUT){ enHaut=true; }   /* 16/10 : on ne deplie plus tout seul */
  }
  N.addEventListener('click',function(e){
    if(e.target.closest('#amiCoeur')) autoOk = ((window.pageYOffset||0)<=HAUT);
  },true);
  addEventListener('scroll',function(){
    if((window.pageYOffset||0)<=HAUT) autoOk=true;   /* en haut : l'automate reprend */
    souffle();
  },{passive:true});
  souffle();

  /* ── la page courante s'annonce : data-ici="ami-miroir" ──────────── */
  var ici=N.getAttribute('data-ici');
  if(ici){
    var a=N.querySelector('.v[data-v="'+ici+'"]');
    if(a){ a.classList.add('ici');
      /* 16/10 : on marque la page courante, on n ouvre plus la barre pour la montrer.
         Le lecteur la trouvera marquee le jour ou il depliera. */
      var t=a.closest('.vols'), c=t&&N.querySelector('button.m[data-p="'+t.dataset.p+'"]');
      if(c){ c.classList.add('on'); t.classList.add('on'); }
    }
  }
})();
