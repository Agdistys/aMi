/* Couleurs de Φ, φ et du Legs (convention du 9 novembre 2026) */
(function(){
/* Φ ambre : l'Indice · φ pierre de lune : le nombre d'or · Legs moldavite : ce qu'on fait pousser.
   Enveloppe les caractères Φ / φ et le mot « Legs » des nœuds texte (jamais code, pre, svg, MathML,
   script, style, champs de saisie ni attributs) ; sur fond clair, une teinte plus sombre de la même famille. */
function amiPhiPeindre(ROOT){
  if(!ROOT||ROOT.__amiPhi)return; ROOT.__amiPhi=1;
  var D=ROOT.ownerDocument||document, W=D.defaultView||window;
  var EX=/^(CODE|PRE|SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|NOSCRIPT|TITLE|KBD|SAMP|MATH|SVG|TEMPLATE|CANVAS|IFRAME)$/i;
  var RX=/Φ|φ|\bLegs\b/, SP=/(Φ|φ|\bLegs\b)/;
  var SVG='http://www.w3.org/2000/svg', MML='http://www.w3.org/1998/Math/MathML';
  /* un seul parcours : les zones exclues sont sautées d'un bloc ; on lit tout (fonds compris) avant d'écrire quoi que ce soit */
  function refuse(e){ return EX.test(e.nodeName)||e.namespaceURI===SVG||e.namespaceURI===MML||e.isContentEditable||!!(e.classList&&e.classList.contains('ami-phi')); }
  function exclu(n){
    for(var e=n.parentNode;e&&e!==ROOT.parentNode;e=e.parentNode){ if(e.nodeType===1&&refuse(e))return true; }
    return false;
  }
  var FILTRE={acceptNode:function(n){ return n.nodeType===1?(refuse(n)?2:3):(RX.test(n.nodeValue)?1:3); }};
  var cache=typeof WeakMap!=='undefined'?new WeakMap():null;
  function clair(el){
    for(var e=el;e;){
      if(e.nodeType===1){
        if(cache&&cache.has(e))return cache.get(e);
        var c=W.getComputedStyle(e).backgroundColor||'', m=c.match(/[\d.]+/g);
        if(m&&m.length>=3&&(m.length<4||+m[3]>0.5)){
          var f=function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};
          var lu=0.2126*f(+m[0])+0.7152*f(+m[1])+0.0722*f(+m[2]), r=lu>0.4;
          if(cache)cache.set(e,r); return r;
        }
      }
      var p=e.parentNode; if(!p&&e.host)p=e.host; if(!p&&e.nodeType===11&&e.host)p=e.host;
      if(p&&p.nodeType===11)p=p.host||null; e=p;
    }
    return false;
  }
  function poser(s,cl){ if(cl)s.classList.add('ami-phi-clair'); else s.classList.remove('ami-phi-clair'); }
  function recolte(base,L){
    if(!base)return;
    if(base.nodeType===3){ if(RX.test(base.nodeValue)&&!exclu(base))L.push(base); return; }
    if(base.nodeType!==1&&base.nodeType!==11)return;
    if(base.nodeType===1&&(EX.test(base.nodeName)||base.namespaceURI===SVG))return;
    if(base.nodeType===1&&refuse(base))return;
    if(exclu(base))return;
    var tw=D.createTreeWalker(base,5,FILTRE), n;
    while((n=tw.nextNode()))L.push(n);
  }
  function traiterTout(bases){
    var L=[], i;
    for(i=0;i<bases.length;i++)recolte(bases[i],L);
    /* 18/12/2026 · allègement : par tranches de 25 ms (lire la tranche, puis l'écrire), le téléphone reste libre entre deux tranches ; même résultat */
    var k=0;(function tranche(){var t0=Date.now();while(k<L.length&&Date.now()-t0<25){var j=Math.min(L.length,k+40),C=[];for(i=k;i<j;i++)C.push(L[i].parentNode?clair(L[i].parentNode):false);for(i=k;i<j;i++)envelopper(L[i],C[i-k]);k=j;}if(k<L.length)setTimeout(tranche,0);})();
  }
  function envelopper(t,cl){
    var parts=t.nodeValue.split(SP); if(parts.length<2)return;
    var fr=D.createDocumentFragment(), nouv=[];
    parts.forEach(function(p){
      if(!p)return;
      if(p==='Φ'||p==='φ'||p==='Legs'){
        var s=D.createElement('span'); s.className='ami-phi '+(p==='Φ'?'ami-phi-indice':p==='φ'?'ami-phi-or':'ami-phi-legs');
        s.textContent=p; fr.appendChild(s); nouv.push(s);
      } else fr.appendChild(D.createTextNode(p));
    });
    if(t.parentNode){ t.parentNode.replaceChild(fr,t); nouv.forEach(function(s){ poser(s,cl); }); }
  }
  traiterTout([ROOT]);
  var file=[], prevu=false;
  function vider(){ prevu=false; var f=file; file=[]; traiterTout(f); }
  try{
    var mo=new W.MutationObserver(function(ms){
      ms.forEach(function(m){
        if(m.type==='characterData'){ file.push(m.target); }
        else for(var i=0;i<m.addedNodes.length;i++)file.push(m.addedNodes[i]);
      });
      if(!prevu&&file.length){ prevu=true; (W.requestAnimationFrame||setTimeout)(vider,16); }
    });
    mo.observe(ROOT,{childList:true,subtree:true,characterData:true});
    /* le contraste (◐) change les fonds : on relit la teinte (toutes les lectures, puis toutes les écritures) */
    var mo2t=0,mo2=new W.MutationObserver(function(){ /* 18/12/2026 · allègement : relu 300 ms après le dernier changement, par tranches */ clearTimeout(mo2t); mo2t=setTimeout(function(){ if(cache)cache=new WeakMap(); var a=ROOT.querySelectorAll('.ami-phi'), k=0; (function tranche(){var t0=Date.now();while(k<a.length&&Date.now()-t0<25){var j=Math.min(a.length,k+60),v=[],i;for(i=k;i<j;i++)v.push(clair(a[i].parentNode));for(i=k;i<j;i++)poser(a[i],v[i-k]);k=j;}if(k<a.length)setTimeout(tranche,0);})(); },300); });
    [D.documentElement,D.body,ROOT].forEach(function(x){ if(x&&x.nodeType===1)mo2.observe(x,{attributes:true,attributeFilter:['class','data-theme','data-contraste']}); });
  }catch(e){}
}

var CSS=document.getElementById('ami-phi-couleurs');CSS=CSS?CSS.textContent:'';
var sc=document.currentScript, R=(sc&&sc.parentElement)||document.body;
function cadre(f){
  function go(){ try{ var d=f.contentDocument; if(!d||!d.body||d.body.__amiPhi)return;
    if(!d.getElementById('ami-phi-couleurs')){ var st=d.createElement('style'); st.id='ami-phi-couleurs'; st.textContent=CSS; (d.head||d.body).appendChild(st); }
    doc(d.body); }catch(e){} }
  if(!f.__amiPhiF){ f.__amiPhiF=1; f.addEventListener('load',go); }
  go();
}
function doc(B){
  amiPhiPeindre(B);
  var fs=B.querySelectorAll('iframe'); for(var i=0;i<fs.length;i++)cadre(fs[i]);
  try{ new (B.ownerDocument.defaultView.MutationObserver)(function(ms){ ms.forEach(function(m){ for(var i=0;i<m.addedNodes.length;i++){ var n=m.addedNodes[i]; if(n.nodeType!==1)continue; if(n.tagName==='IFRAME')cadre(n); else if(n.querySelectorAll){ var q=n.querySelectorAll('iframe'); for(var j=0;j<q.length;j++)cadre(q[j]); } } }); }).observe(B,{childList:true,subtree:true}); }catch(e){}
}
function lance(){ try{ doc(R); }catch(e){} }
/* 18/12/2026 · allègement : les couleurs se posent une fois la porte passée (ou 5 s après le chargement, pour qui reste devant) */function quand(fn){var g=document.getElementById('ami-human-gate'),fait=false;function go(){if(fait)return;fait=true;setTimeout(fn,400)}if(!g||g.hidden){go();return}try{new MutationObserver(function(){if(g.hidden)go()}).observe(g,{attributes:true,attributeFilter:['hidden']})}catch(e){}if(document.readyState==='complete')setTimeout(go,5000);else window.addEventListener('load',function(){setTimeout(go,5000)})}function lanceTard(){quand(function(){ /* comme avant : les définitions d'abord, les couleurs ensuite */ if(!window.__passeDefsTard||window.__passeDefsFini){lance();return} var fait=false;function go(){if(fait)return;fait=true;lance()} document.addEventListener('ami:defs-fini',go); setTimeout(go,60000); })}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',lanceTard); else lanceTard();
})();