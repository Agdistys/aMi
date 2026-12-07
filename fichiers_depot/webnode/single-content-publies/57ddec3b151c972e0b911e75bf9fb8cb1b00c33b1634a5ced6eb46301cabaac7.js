(function(){'use strict';
/* La Table : les en-têtes DO … ∞ deviennent les boutons de lecture (les anciens boutons restent, cachés, et portent la logique) */
var tb=document.querySelector('#t8-chapitre table.t8-g');
if(tb){var B={};[].forEach.call(document.querySelectorAll('#t8-chapitre .t8-flb'),function(b){B[b.getAttribute('data-axe')+b.getAttribute('data-v')]=b});
 var TH=[];function sync(){TH.forEach(function(x){var b=B[x.ax+x.v];x.btn.setAttribute('aria-pressed',b&&b.getAttribute('aria-pressed')==='true'?'true':'false')})}
 [['thead th','c','la colonne'],['tbody th','r','la ligne']].forEach(function(q){[].forEach.call(tb.querySelectorAll(q[0]),function(th){var k=th.querySelector('b');if(!k)return;var val=k.textContent.trim();if(!B[q[1]+val])return;
  var btn=document.createElement('button');btn.type='button';btn.className='t8-thb';btn.setAttribute('aria-pressed','false');btn.title='Lire '+q[2]+' '+val;
  while(th.firstChild)btn.appendChild(th.firstChild);th.appendChild(btn);TH.push({btn:btn,ax:q[1],v:val});
  btn.addEventListener('click',function(){B[q[1]+val].click();sync()})})});
 Object.keys(B).forEach(function(k){B[k].addEventListener('click',function(){setTimeout(sync,0)})})}
/* carte SOL : la définition au toucher */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.t8-cartes .t8-tip');if(t&&e.target.closest('.t8-tipbox'))return;
 [].forEach.call(document.querySelectorAll('.t8-cartes .t8-tip.on'),function(x){if(x!==t)x.classList.remove('on')});if(t)t.classList.toggle('on')});
/* un chapitre ouvert se referme d’un clic sur sa bande de droite */
var BANDE=28,ACT='a,button,input,textarea,select,label,summary,[tabindex],.t8-tipbox,.t8u-tipbox';
function bande(e){if(!e.target.closest||e.target.closest(ACT))return null;var x=e.clientX,y=e.clientY;
 for(var d=e.target.closest('details.q49-pli[open]');d;d=d.parentElement&&d.parentElement.closest('details.q49-pli[open]')){
  var r=d.getBoundingClientRect(),s=d.querySelector(':scope>summary'),sb=s?s.getBoundingClientRect().bottom:r.top;
  if(x>=r.right-BANDE&&x<=r.right+1&&y>sb)return d}return null}
document.addEventListener('click',function(e){var d=bande(e);if(!d)return;e.preventDefault();d.classList.remove('v034-bande');d.open=false;
 var s=d.querySelector(':scope>summary');if(s){var b=s.getBoundingClientRect();if(b.top<0||b.bottom>innerHeight)s.scrollIntoView({block:'center'})}});
var cur=null,tm=0;document.addEventListener('mousemove',function(e){var n=Date.now();if(n-tm<60)return;tm=n;var d=bande(e);
 if(d!==cur){if(cur)cur.classList.remove('v034-bande');cur=d;if(d)d.classList.add('v034-bande')}});
})();