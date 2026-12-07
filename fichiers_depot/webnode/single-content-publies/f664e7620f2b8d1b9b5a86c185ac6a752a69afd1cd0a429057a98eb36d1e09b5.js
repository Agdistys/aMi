window.AMI_PONT={SEL:'.ami-barre,.evo-subtabs,.q41-cbar',FIX:'.ami-coin,#evo-reading-status',HAUT:'#amiHaut',FAUX:'ami-faux-fs',PROG:false};
/* ══ LE PONT DU CADRE — 18 sept 2026 ═══════════════════════════════════════════════════════════
   La page vit dans un iframe srcdoc à la hauteur de son contenu (la seule forme que Webnode accepte, TEST S) :
   rien ne défile DEDANS, c'est la page du site qui défile. Tout ce qui comptait sur un défilement propre
   (barres collées, coins 🔍 ☰ ↑ fixés à l'écran, barre de progression, bouton ↑, scrollTo) est rebranché sur
   la fenêtre du parent — même origine, donc lisible. En plein écran, le cadre a sa propre fenêtre : le pont se tait. */
(function(){"use strict";
  var F = window.frameElement; if(!F) return;
  /* 18/09 18h30 — le pont se règle par page : window.AMI_PONT = {SEL: barres collées, FIX: éléments fixés, HAUT: le bouton ↑, FAUX: classe du repli} ; sans réglage, l'Initiation */
  var CFG = window.AMI_PONT || {};
  var CFG_SEL = CFG.SEL || '.ami-barre,#i-tl,.i-panneau .sbar,.i-panneau .pbar,.i-panneau #ami-consent .tabwrap,.i-panneau .rc-tabs,.i-panneau .x-vues';
  var CFG_FIX = CFG.FIX || '.ami-coin, .i-coin, .coin, #i-rech, #prog, #i-haut-b, #i-toc, .i-sommaire, .ami-boite, .life-topzone, [data-cadre-fixe]';
  var CFG_HAUT = CFG.HAUT || '#i-haut-b', CFG_FAUX = CFG.FAUX || 'i-faux-fs';
  /* 11/10 — PROG:false quand le volume tient DEJA sa barre de progression. Le pont mesure la page
     entiere ; un volume a onglets mesure le volet ouvert (« compter les huit mentirait a qui n'en
     lit qu'un »). A deux mains sur la meme barre, elle pulsait : mesure a defilement fige sur
     Justice, elle sautait entre 0 %, 47,84 % et 100 %, cinq fois par seconde. */
  var CFG_PROG = CFG.PROG !== false;
  var P; try { P = window.parent; if(!P || !P.document || !P.document.body) return; } catch(e){ return; }
  var R = document.documentElement, B = document.body;
  /* le cadre suit-il la hauteur du contenu ? sinon (cadre à hauteur d'écran, qui défile dedans) : rien à faire */
  /* 11/10 — la hauteur BRUTE du cadre, pour les besoins du pont lui-meme : plus bas on redonne
     a la page un innerHeight qui vaut la fenetre VISIBLE du site. */
  var _IH = Object.getOwnPropertyDescriptor(window.__proto__ || Window.prototype, 'innerHeight');
  function ihBrut(){ try { return (_IH && _IH.get) ? _IH.get.call(window) : F.offsetHeight; } catch(e){ return F.offsetHeight; } }
  function suit(){ return Math.abs(F.getBoundingClientRect().height - B.offsetHeight) < 40 || ihBrut() >= B.offsetHeight - 2; }
  R.classList.add('i-cadre-fil');window.__amiProgressFromHost=true;
  /* 18/09 18h40 — les scripts de la page lisent window.pageYOffset (la barre qui se replie, le ↑, les sommaires) : dans un cadre qui ne défile pas,
     ils liraient 0 pour toujours. On leur donne le haut de la fenêtre visible, en coordonnées du cadre. */
  try{
    var _pyo = Object.getOwnPropertyDescriptor(window,'pageYOffset'), _sy = Object.getOwnPropertyDescriptor(window,'scrollY');
    function yo(){ if(plein||faux||!suit()) return (_pyo&&_pyo.get)?_pyo.get.call(window):R.scrollTop; return vue().top; }
    Object.defineProperty(window,'pageYOffset',{configurable:true,get:yo}); Object.defineProperty(window,'scrollY',{configurable:true,get:yo});
  }catch(e){}
  /* 11/10 — et ils lisent innerHeight comme « la hauteur de la fenetre ». Dans un cadre qui suit
     la hauteur de son contenu, innerHeight VAUT TOUT LE DOCUMENT : la barre de progression de
     Justice calculait fin = bas - innerHeight, une valeur enormement negative, et retombait sur
     son cas degenere — 0 % ou 100 %, rien entre les deux. Mesure a defilement fige : elle sautait
     entre les deux cinq fois par seconde. On leur rend la fenetre visible du site. */
  try{
    var _ihv = function(){ if(plein||faux||!suit()) return ihBrut(); var h=vue().h; return h>0 ? h : ihBrut(); };
    Object.defineProperty(window,'innerHeight',{configurable:true,get:_ihv});
  }catch(e){}

  /* 19/09 13h30 — les scripts de la page lisent aussi getBoundingClientRect().top comme « distance au haut de la fenêtre » (sommaires, 🔍, pile qui se replie,
     renvois) : dans un cadre qui ne défile pas, top est une coordonnée de document → rect.top + pageYOffset comptait deux fois le défilement
     (les sauts du ☰ et du 🔍 tombaient 2 000 px trop bas). On leur rend la fenêtre visible : top/bottom mesurés depuis son haut. Le pont, lui, lit les rects bruts. */
  var _gbcr = Element.prototype.getBoundingClientRect, VT = 0;
  function raw(el){ return _gbcr.call(el); }
  try{ Element.prototype.getBoundingClientRect = function(){ var r=_gbcr.call(this); if(plein||faux||!VT||!suit()) return r;
      return {top:r.top-VT, bottom:r.bottom-VT, y:r.y-VT, left:r.left, right:r.right, x:r.x, width:r.width, height:r.height, toJSON:function(){ return {top:this.top,bottom:this.bottom,left:this.left,right:this.right,width:this.width,height:this.height,x:this.x,y:this.y}; }}; }; }catch(e){}
  function hote(){ var m=0, ls=P.document.querySelectorAll('header,nav,div'); for(var i=0;i<ls.length&&i<400;i++){ var el=ls[i]; if(el===F||el.contains(F)) continue; var s=P.getComputedStyle(el); if(s.position!=='fixed'&&s.position!=='sticky') continue; var r=raw(el); if(r.top<=1&&r.height>24&&r.height<320&&r.width>P.innerWidth*.6) m=Math.max(m,r.bottom); } return m; }
  /* la fenêtre visible, en coordonnées du document du cadre (qui ne défile pas : doc = viewport du cadre) */
  function vue(){ var ft=F.getBoundingClientRect().top; var h=hote(); var top=Math.max(0, h-ft); var bas=Math.min(F.offsetHeight, P.innerHeight-ft); return {top:top, bas:bas, h:Math.max(0, bas-top), ft:ft, hote:h}; }
  var plein = false, faux = false, memo = null;
  document.addEventListener('fullscreenchange', function(){ plein = !!document.fullscreenElement; if(plein){ tout_rendre(); F.setAttribute('scrolling','yes'); F.style.setProperty('overflow','auto','important'); R.style.overflowY='auto'; } else { F.setAttribute('scrolling','no'); F.style.setProperty('overflow','hidden','important'); R.style.overflowY=''; } tick(); });
  /* le faux plein écran (API refusée) : le CADRE prend tout l'écran du site, la page défile dedans, le pont se tait */
  function fauxPlein(on){
    if(on===faux) return; faux=on;
    try{
      if(on){ memo={f:F.getAttribute('style')||'', b:P.document.body.style.overflow||''}; tout_rendre();
        F.style.setProperty('position','fixed','important'); F.style.setProperty('inset','0','important'); F.style.setProperty('top','0','important'); F.style.setProperty('left','0','important');
        F.style.setProperty('width','100%','important'); F.style.setProperty('height','100%','important'); F.style.setProperty('z-index','2147483000','important'); F.style.setProperty('overflow','auto','important');
        F.setAttribute('scrolling','yes'); P.document.body.style.overflow='hidden'; R.style.overflowY='auto'; window.scrollTo(0,0); }
      else { F.setAttribute('style', memo?memo.f:''); F.setAttribute('scrolling','no'); P.document.body.style.overflow = memo?memo.b:''; R.style.overflowY=''; memo=null; tick(); }
    }catch(e){}
  }
  function estFaux(){ return B.classList.contains(CFG_FAUX) || !!document.querySelector('.'+CFG_FAUX); }
  new MutationObserver(function(){ fauxPlein(estFaux()); }).observe(B, {attributes:true, attributeFilter:['class'], subtree:true});
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && faux){ var b=document.getElementById('amiPlein'); if(b) b.click(); } });

  /* ── 1. ce qui était fixé à l'écran ── */
  var FIX = [];   /* {el, top, bottom, left, right, ph?} */
  function scanFixes(){
    var ls = document.querySelectorAll(CFG_FIX);
    for(var i=0;i<ls.length;i++){ var el=ls[i]; if(FIX.some(function(x){return x.el===el})) continue;
      var s=getComputedStyle(el); if(s.position!=='fixed') continue;
      /* ancré en bas ou en haut ? la feuille le dit (top:auto + bottom posé = ancré en bas) ; sinon sa place réelle */
      var bas, off, etire=false;
      if(s.top!=='auto' && s.bottom!=='auto' && s.display==='none'){ etire=true; bas=false; off=0; }
      else if(s.top==='auto' && s.bottom!=='auto'){ bas=true; off=parseFloat(s.bottom)||0; }
      else if(s.display==='none'){ bas=false; off=parseFloat(s.top)||0; }
      else { var r=raw(el), H=ihBrut(); var duBas=H-r.bottom, duHaut=r.top; bas = duBas<duHaut; off = Math.round(bas?duBas:duHaut); }
      FIX.push({el:el, bas:bas, off:off, etire:etire}); }
  }
  function poseFixe(x, v){
    var el=x.el, s=getComputedStyle(el); if(s.display==='none') return;
    var op = el.offsetParent || B; var oy = op===B ? 0 : raw(op).top;
    var h = el.offsetHeight; var y = x.bas ? (v.bas - h - x.off) : (v.top + x.off);
    /* 19/09 : data-ami-sous-pile — se pose juste sous les barres collées, quelle que soit leur hauteur du moment (la ligne « où je suis ») */
    if(el.hasAttribute('data-ami-sous-pile')) y = v.top + (parseFloat(getComputedStyle(R).getPropertyValue('--pile'))||0);
    y = Math.max(0, Math.min(y, F.offsetHeight - h));
    el.style.setProperty('position','absolute','important');
    if(x.etire){ el.style.setProperty('top', Math.round(v.top - oy)+'px','important'); el.style.setProperty('height', Math.round(v.h)+'px','important'); el.style.setProperty('bottom','auto','important'); return; }
    el.style.setProperty('top', (y - oy)+'px','important');
    el.style.setProperty('bottom','auto','important');
  }
  /* ── 2. les barres collées ── */
  var SEL = CFG_SEL;
  var E = new Map();
  function cont(el){ var C=document.getElementById('i-contenu')||B; if(el.id==='i-tl'||el.classList.contains('ami-barre')||el.matches('.pt-bar,.tab-bar-full,.tab-nav,.apk-mainbar')) return B; return el.closest('.svolet,#ami-respect,#ami-croisement,.i-panneau,.pt-pane,.tab-content,.tab-panel,.apk-pane')||C; }
  function defixe(el, st){ if(!st.fixe) return; ['position','top','left','width','z-index'].forEach(function(p){ el.style.removeProperty(p); }); el.classList.remove('i-colle-fixe'); if(st.ph&&st.ph.parentNode) st.ph.parentNode.removeChild(st.ph); st.fixe=false; }
  function colle(v){
    var top = v.top, z = 60, bars = [].slice.call(document.querySelectorAll(SEL));
    bars.forEach(function(el){
      var st=E.get(el); if(!st){ st={ph:null,fixe:false}; E.set(el,st); }
      var ref = st.fixe ? st.ph : el;
      /* 19/09 : une barre qui se déclare repliée (data-ami-decolle — la pile qui se replie) reprend sa place dans le flux */
      if(ref.offsetParent===null || el.hasAttribute('data-ami-decolle') || (!st.fixe && raw(el).height<8)){ defixe(el,st); return; }
      var r=raw(ref), cr=raw(cont(el)), hh=st.fixe?st.ph.offsetHeight:r.height;
      if(r.top<=top && cr.bottom>top+hh){
        if(!st.fixe){ st.ph=st.ph||document.createElement('div'); st.ph.className='i-colle-ph'; st.ph.style.height=r.height+'px'; el.parentNode.insertBefore(st.ph,el); st.fixe=true; el.classList.add('i-colle-fixe'); }
        st.ph.style.height=el.offsetHeight+"px"; var pr=raw(st.ph); var op=el.offsetParent||B; var opr = op===B ? {top:0,left:0} : raw(op);
        el.style.setProperty('position','absolute','important'); el.style.setProperty('top',Math.round(top-opr.top)+'px','important');
        el.style.setProperty('left',Math.round(pr.left-opr.left)+'px','important'); el.style.setProperty('width',pr.width+'px','important');
        el.style.setProperty('z-index',String(z--),'important');
        top += el.offsetHeight;
      } else defixe(el,st);
    });
    R.style.setProperty('--pile', top - v.top + 'px');
  }
  function tout_rendre(){ E.forEach(function(st,el){ defixe(el,st); }); FIX.forEach(function(x){ ['position','top','bottom','height','opacity','pointer-events'].forEach(function(p){ x.el.style.removeProperty(p); }); }); }
  /* ── 3. progression et ↑ ── */
  function progression(v){
    var prog=CFG_PROG ? document.getElementById('prog') : null; var total=document.body.offsetHeight - v.h; var p = total>0 ? v.top/total : 0;
    if(prog) prog.style.width = (Math.max(0,Math.min(1,p))*100).toFixed(2)+'%';
    var haut=document.querySelector(CFG_HAUT); if(haut){ var vu = v.top > 420; haut.classList.toggle('vu', vu); haut.classList.toggle('on', vu); if(haut.hidden!==undefined && haut.hasAttribute('hidden')===vu) { if(vu) haut.removeAttribute('hidden'); else haut.setAttribute('hidden',''); } haut.style.setProperty('opacity', vu?'1':'0', 'important'); haut.style.setProperty('pointer-events', vu?'auto':'none', 'important'); }
  }
  /* ── 4. scrollTo : vers la page du site ── */
  var _st = window.scrollTo.bind(window);
  window.scrollTo = function(a,b){ if(plein||faux||!suit()) return _st.apply(window, arguments); var y = (typeof a==='object' && a) ? (a.top||0) : (b||0); var ft = F.getBoundingClientRect().top + P.scrollY; P.scrollTo({top: ft + y - hote(), behavior: (a&&a.behavior)||'auto'}); };
  window.scrollBy = function(a,b){ var y=(typeof a==='object'&&a)?(a.top||0):(b||0); P.scrollBy(0,y); };
  R.scrollTo = window.scrollTo;
  /* ── la boucle ── */
  var attente=false;
  function tick(){ if(attente) return; attente=true; requestAnimationFrame(function(){ attente=false;
    if(plein || faux || !suit()){ window.__amiProgressFromHost=false;return; }window.__amiProgressFromHost=true;
    /* les scripts de la page écoutent « scroll » : on le leur redonne, puis on corrige ce qu'ils ne peuvent pas savoir */
    try { window.dispatchEvent(new Event('scroll')); } catch(e){}
    var v=vue(); VT=v.top; R.style.setProperty('--vue-top', v.top+'px'); R.style.setProperty('--vue-h', v.h+'px'); colle(v); scanFixes(); FIX.forEach(function(x){ poseFixe(x,v); }); progression(v);
  }); }
  /* ── 11/10 · LE REPLI : quand le contenu MAIGRIT, le cadre ne peut pas le voir ────────────────
     documentElement.scrollHeight ne descend jamais sous la hauteur de la fenetre, donc jamais sous
     celle du cadre : apres une lecture continue repliee, le cadre restait a 204 523 px (mesure du
     11/10) et la page du site gardait deux cent mille pixels de vide. Ce n est pas a l hote de le
     deviner en boucle — une mesure qui cherche a maigrir toute seule oscille. C est la page qui
     sait quand elle s est repliee : elle crie, et on remesure UNE fois, a vide. */
  function remesure(){try{window.parent.postMessage({type:'ami:content-size'},'*')}catch(e){}}
  document.addEventListener('ami:lecture', function(){ setTimeout(remesure, 120); setTimeout(remesure, 600); });
  document.addEventListener('ami:remesure', function(){ setTimeout(remesure, 60); });

  P.addEventListener('scroll', tick, {passive:true}); P.addEventListener('resize', tick);
  document.addEventListener('click', function(){ setTimeout(tick,60); setTimeout(tick,400); });
  setInterval(tick, 700); tick(); setTimeout(tick, 800); setTimeout(tick, 2500);
})();

