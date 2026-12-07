(function(){
/* ◐ : la classe de contraste posée sur <html> s'applique aussi à la racine du volume (ses règles y sont écrites) */
var N=document.getElementById('amiBarre'); if(!N) return;
var RAC=null;
if(RAC){ var sync=function(){ RAC.classList.toggle('ami-contraste',document.documentElement.classList.contains('contraste')); };
  sync(); new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']}); }
/* zoom du plein écran : les commandes du coin gardent leur taille (sinon « − » passe sur ❤️‍🔥) */
function z(){ var p=1; for(var e=N.parentElement;e;e=e.parentElement){ var v=parseFloat(getComputedStyle(e).zoom); if(v&&isFinite(v)) p*=v; } return p; }
function pose(){ var k=z(), inv=(Math.abs(k-1)<1e-3)?'':String(1/k);
  [].forEach.call(N.querySelectorAll(':scope > .coin, .coin-zoom'),function(e){ e.style.zoom=inv; });
  var c=document.getElementById('amiCoeur'); if(c) c.style.zoom=N.classList.contains('replie')?inv:''; }
['click','fullscreenchange','webkitfullscreenchange','resize'].forEach(function(ev){ (ev==='resize'?window:document).addEventListener(ev,function(){ setTimeout(pose,0); setTimeout(pose,120); },true); });
new MutationObserver(function(){ setTimeout(pose,0); }).observe(N,{attributes:true,attributeFilter:['class']});
setTimeout(pose,0);
})();