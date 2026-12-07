(function(){'use strict';
function monte(h){if(h.__ami)return;h.__ami=1;var tpl=h.nextElementSibling;if(!tpl||tpl.tagName!=='TEMPLATE')return;
 var S=h.attachShadow({mode:'open'});S.innerHTML='<style>:host{all:initial;display:block}</style>'+tpl.innerHTML;
 try{
(function(){'use strict';if(S.__amiDate)return;S.__amiDate=1;var cur=null,pin=false,tm=null;
function pop(b){return S.getElementById(b.getAttribute('aria-controls'));}
function close(){clearTimeout(tm);if(!cur)return;var p=pop(cur);if(p)p.hidden=true;cur.setAttribute('aria-expanded','false');cur=null;pin=false;}
function place(b,p){var r=b.getBoundingClientRect();p.hidden=false;p.style.left='16px';p.style.top='16px';var q=p.getBoundingClientRect(),w=document.documentElement.clientWidth||window.innerWidth,h=window.innerHeight;var x=Math.max(12,Math.min(r.left,w-q.width-12)),y=r.bottom+8;if(y+q.height>h-12)y=Math.max(12,r.top-q.height-8);p.style.left=x+'px';p.style.top=y+'px';}
function open(b,epingle){if(cur!==b){close();var p=pop(b);if(!p)return;cur=b;b.setAttribute('aria-expanded','true');place(b,p);}pin=pin||!!epingle;}
function dans(n){return n&&n.closest&&n.closest('button.ami-date-note,.ami-date-pop');}
S.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button.ami-date-note');if(b){e.preventDefault();e.stopPropagation();if(cur===b&&pin){close();}else{open(b,true);}return;}if(cur&&!(e.target.closest&&e.target.closest('.ami-date-pop')))close();},true);
if(window.matchMedia&&window.matchMedia('(hover: hover)').matches){
S.addEventListener('mouseover',function(e){var b=e.target.closest&&e.target.closest('button.ami-date-note');if(b){clearTimeout(tm);if(!pin||cur===b)open(b,false);return;}if(e.target.closest&&e.target.closest('.ami-date-pop'))clearTimeout(tm);});
S.addEventListener('mouseout',function(e){if(!cur||pin)return;if(dans(e.target)&&!dans(e.relatedTarget)){clearTimeout(tm);tm=setTimeout(function(){if(!pin)close();},250);}});}
document.addEventListener('click',function(e){if(!cur)return;var path=e.composedPath?e.composedPath():[];for(var i=0;i<path.length;i++){var n=path[i];if(n&&n.classList&&(n.classList.contains('ami-date-pop')||n.classList.contains('ami-date-note')))return;}close();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur){var b=cur;close();b.focus();}});
window.addEventListener('resize',close,{passive:true});document.addEventListener('scroll',close,{passive:true,capture:true});
})();
(function(){
(()=>{'use strict';if(S.__amiComprendreV49)return;S.__amiComprendreV49=true;S.addEventListener('click',async e=>{const b=e.target.closest('[data-ami-copy-invocation]');if(!b)return;const box=b.closest('#ami-comprendre-integration-v49,#ami-invocation-hors'),t=S.getElementById(b.dataset.amiCopyInvocation),out=box?.querySelector('.br-copy-state');if(!t||!box)return;try{if(!navigator.clipboard?.writeText)throw new Error('clipboard unavailable');await navigator.clipboard.writeText(t.value);if(out)out.textContent='Invocation copiée.'}catch{t.focus({preventScroll:true});t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}if(out)out.textContent=ok?'Invocation copiée.':'Texte sélectionné : copier avec le clavier ou le menu.'}})})();

})();
(function(){
(function(){'use strict';
var R=S.getElementById('ami-tuto-ec');if(!R)return;
/* page ouverte seule : le corps prend le sol du bloc ; collé dans Webnode, rien ne sort du bloc */
if(R.parentElement===document.body){var b=document.body,h=document.documentElement;b.style.margin='0';b.style.background='#09090e';h.style.background='#09090e';h.style.colorScheme='dark';}
/* impression : les parties s'ouvrent, puis tout revient comme avant */
var avant=null;
function ouvre(){avant=[].map.call(R.querySelectorAll('details'),function(d){return [d,d.open];}).concat([].map.call(R.querySelectorAll('input[type=checkbox]'),function(c){return [c,c.checked];}));
 R.querySelectorAll('details').forEach(function(d){d.open=true;});R.querySelectorAll('input[type=checkbox]').forEach(function(c){c.checked=true;});}
function rend(){if(!avant)return;avant.forEach(function(x){if(x[0].tagName==='DETAILS')x[0].open=x[1];else x[0].checked=x[1];});avant=null;}
window.addEventListener('beforeprint',ouvre);window.addEventListener('afterprint',rend);
})();

})();
(function(){
(function(){'use strict';
var R=S.getElementById('ami-tuto-ec');if(!R||R.__brClic)return;R.__brClic=true;
R.addEventListener('click',function(e){
 if(e.target.closest('a,label,input,summary,button,details>*:not(summary) a'))return;
 var zone=e.target.closest('.br-tete,.br-r');if(!zone)return;
 var g=zone.parentElement;if(!g||!g.classList.contains('br-grp'))return;
 var c=g.querySelector(':scope>.br-g-chk');if(!c)return;
 c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}));
});
var tout=R.querySelector('.br-tout-chk');
if(tout)tout.addEventListener('change',function(){R.querySelectorAll('details.br-plus').forEach(function(d){d.open=tout.checked;});});
})();

})();
(function(){
(function(){'use strict';
var R=S.getElementById('ami-tuto-ec');if(!R||R.__brFin)return;R.__brFin=true;
function bouton(){var b=document.createElement('button');b.type='button';b.className='br-fin';b.setAttribute('aria-label','Refermer cet encart');b.title='Refermer';b.textContent='\u25B2';return b;}
R.querySelectorAll('details').forEach(function(d){if(d.parentElement.classList.contains('ami-bande-pli'))return;var b=bouton();b.__cible=d;d.appendChild(b);});
R.querySelectorAll('.br-grp').forEach(function(g){var c=g.querySelector(':scope>.br-g-chk');if(!c)return;var zs=g.querySelectorAll(':scope>.br-nu-c,:scope>.br-rg-c');var z=zs[zs.length-1];if(!z)return;if(z.children.length===1&&z.firstElementChild.tagName==='DETAILS')return;var b=bouton();b.__cible=g;z.appendChild(b);});
R.addEventListener('click',function(e){var b=e.target.closest('.br-fin');if(!b||!R.contains(b))return;e.preventDefault();e.stopPropagation();var t=b.__cible;if(!t)return;
 if(t.tagName==='DETAILS'){t.open=false;var s=t.querySelector(':scope>summary');if(s&&s.getBoundingClientRect().top<0)s.scrollIntoView({block:'start',behavior:'smooth'});}
 else{var c=t.querySelector(':scope>.br-g-chk');if(c){c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}));}if(t.getBoundingClientRect().top<0)t.scrollIntoView({block:'start',behavior:'smooth'});}
},true);
var zoomOK=('zoom' in document.documentElement.style);
function ajuste(){R.querySelectorAll('.br-cinq-w').forEach(function(w){var t=w.querySelector('table.br-cinq');if(!t)return;t.style.zoom='';if(!zoomOK||!w.clientWidth)return;var tw=t.offsetWidth;if(tw>w.clientWidth+1){t.style.zoom=String(Math.floor(w.clientWidth/tw*1000)/1000);}});}
R.addEventListener('toggle',function(){requestAnimationFrame(ajuste);},true);
R.addEventListener('change',function(){requestAnimationFrame(ajuste);});
window.addEventListener('resize',ajuste);ajuste();
})();

})();
(function(){/* Couleurs de Φ, φ et du Legs dans le bandeau */
(function(){
/* Φ ambre : l'Indice · φ pierre de lune : le nombre d'or · Legs moldavite : ce qu'on fait pousser.
   Enveloppe les caractères Φ / φ et le mot « Legs » des nœuds texte (jamais code, pre, svg, MathML,
   script, style, champs de saisie ni attributs) ; sur fond clair, une teinte plus sombre de la même famille. */
function amiPhiPeindre(ROOT){
  if(!ROOT||ROOT.__amiPhi)return; ROOT.__amiPhi=1;
  var D=ROOT.ownerDocument||document, W=D.defaultView||window;
  var EX=/^(CODE|PRE|SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|NOSCRIPT|TITLE|KBD|SAMP|MATH|SVG|TEMPLATE|CANVAS|IFRAME)$/i;
  var RX=/Φ|φ/, SP=/(Φ|φ)/;
  var SVG='http://www.w3.org/2000/svg', MML='http://www.w3.org/1998/Math/MathML';
  function exclu(n){
    for(var e=n.parentNode;e&&e!==ROOT.parentNode;e=e.parentNode){
      if(e.nodeType!==1)continue;
      if(EX.test(e.nodeName)||e.namespaceURI===SVG||e.namespaceURI===MML||e.isContentEditable)return true;
      if(e.classList&&e.classList.contains('ami-phi'))return true;
    }
    return false;
  }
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
  function teinte(s){ if(clair(s.parentNode))s.classList.add('ami-phi-clair'); else s.classList.remove('ami-phi-clair'); }
  function traiter(base){
    if(!base)return;
    if(base.nodeType===3){ if(RX.test(base.nodeValue)&&!exclu(base))envelopper(base); return; }
    if(base.nodeType!==1&&base.nodeType!==11)return;
    if(base.nodeType===1&&(EX.test(base.nodeName)||base.namespaceURI===SVG))return;
    var tw=D.createTreeWalker(base,4,null), n, L=[];
    while((n=tw.nextNode())){ if(RX.test(n.nodeValue))L.push(n); }
    L.forEach(function(t){ if(!exclu(t))envelopper(t); });
  }
  function envelopper(t){
    var parts=t.nodeValue.split(SP); if(parts.length<2)return;
    var fr=D.createDocumentFragment(), nouv=[];
    parts.forEach(function(p,ix){
      if(!p)return;
      var av=parts.slice(0,ix).join(''), ap=parts.slice(ix+1).join('');
      if(p==='Legs'&&!(/^\s*[=×]/.test(ap)||/[=×]\s*$/.test(av))){ fr.appendChild(D.createTextNode(p)); return; }
      if(p==='Φ'||p==='φ'||p==='Legs'){
        var s=D.createElement('span'); s.className='ami-phi '+(p==='Φ'?'ami-phi-indice':p==='φ'?'ami-phi-or':'ami-phi-legs');
        s.textContent=p; fr.appendChild(s); nouv.push(s);
      } else fr.appendChild(D.createTextNode(p));
    });
    if(t.parentNode){ t.parentNode.replaceChild(fr,t); nouv.forEach(teinte); }
  }
  traiter(ROOT);
  var file=[], prevu=false;
  function vider(){ prevu=false; var f=file; file=[]; f.forEach(traiter); }
  try{
    var mo=new W.MutationObserver(function(ms){
      ms.forEach(function(m){
        if(m.type==='characterData'){ file.push(m.target); }
        else for(var i=0;i<m.addedNodes.length;i++)file.push(m.addedNodes[i]);
      });
      if(!prevu&&file.length){ prevu=true; (W.requestAnimationFrame||setTimeout)(vider,16); }
    });
    mo.observe(ROOT,{childList:true,subtree:true,characterData:true});
    /* le contraste (◐) change les fonds : on relit la teinte */
    var mo2=new W.MutationObserver(function(){ if(cache)cache=new WeakMap(); var a=ROOT.querySelectorAll('.ami-phi'); for(var i=0;i<a.length;i++)teinte(a[i]); });
    [D.documentElement,D.body,ROOT].forEach(function(x){ if(x&&x.nodeType===1)mo2.observe(x,{attributes:true,attributeFilter:['class','data-theme','data-contraste']}); });
  }catch(e){}
}

try{amiPhiPeindre(S.getElementById('ami-tuto-ec'));}catch(e){}
})();
})();
(function(){
(function(){'use strict';
var R=S.getElementById('ami-tuto-ec');if(!R||R.__brCentre)return;R.__brCentre=true;
function centre(){R.querySelectorAll('.ami-bande-pli .br-grp').forEach(function(g){
 var lab=g.querySelector(':scope>.br-g-lab'),te=g.querySelector(':scope>.br-tete');if(!lab||!te||!g.offsetParent)return;
 var r=g.querySelector(':scope>.br-r'),gb=g.getBoundingClientRect(),a=te.getBoundingClientRect(),b=a;
 if(r&&r.offsetParent){var rb=r.getBoundingClientRect();if(rb.height)b=rb;}
 var mid=(a.top+b.bottom)/2-gb.top,h=lab.offsetHeight||25;lab.style.top=Math.max(0,Math.round(mid-h/2))+'px';});}
var p=false;function plan(){if(p)return;p=true;requestAnimationFrame(function(){p=false;centre();});}
R.addEventListener('toggle',plan,true);R.addEventListener('change',plan,true);window.addEventListener('resize',plan);
if(window.ResizeObserver){try{new ResizeObserver(plan).observe(R);}catch(e){}}
plan();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(plan);
})();

})();
(function(){
(function(){'use strict';
var R=S.getElementById('ami-tuto-ec');if(!R||R.__brLien)return;R.__brLien=true;
R.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||!R.contains(a))return;
 var id=a.getAttribute('href').slice(1);if(!id)return;var c=S.getElementById(id);if(!c||!R.contains(c))return;
 e.preventDefault();
 for(var x=c;x&&x!==R;x=x.parentElement){
  if(x.tagName==='DETAILS')x.open=true;
  if(x.classList&&x.classList.contains('br-grp')){var k=x.querySelector(':scope>.br-g-chk');if(k&&!k.checked){k.checked=true;k.dispatchEvent(new Event('change',{bubbles:true}));}}}
 requestAnimationFrame(function(){var s=c.querySelector(':scope>summary')||c;s.scrollIntoView({block:'start',behavior:'smooth'});try{s.focus({preventScroll:true});}catch(_){}});
});
})();

})();
 }catch(e){console.error('Bandeau aMi',e)}
if(h.hasAttribute('data-tete')){
 function doublon(){var t=null;try{t=window.top.document.querySelector('.ami-bandeau-article')}catch(e){}if(t||document.querySelector('.ami-bandeau-article'))h.style.display='none';}
 doublon();try{var mo=new MutationObserver(doublon);mo.observe(document.body,{childList:true,subtree:true});try{if(window.top!==window)mo.observe(window.top.document.body,{childList:true,subtree:true});}catch(e){}setTimeout(function(){mo.disconnect()},20000);}catch(e){}}
}
function tout(){[].forEach.call(document.querySelectorAll('.ami-tuto-hote'),monte);}
tout();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tout);
})();