(function(){'use strict';
var A;try{A=JSON.parse(document.getElementById('v037-arts').textContent)}catch(e){return}
var box=null,cur=null,tm=0,touch=false;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lien(t){var a=t&&t.closest&&t.closest('a[href*="ami-justice#art"]');if(!a||(box&&box.contains(a)))return null;var m=/ami-justice#art(\d+)$/.exec(a.getAttribute('href')||'');return m&&A[m[1]]?[a,A[m[1]]]:null}
function cache(){clearTimeout(tm);if(box){box.remove();box=null}if(cur){cur.removeAttribute('aria-describedby');cur=null}}
function montre(a,d){cache();var p=a.closest('p,li,dd,td,div')||a.parentElement;p.classList.add('v037-rel');box=document.createElement('span');box.className='v037-artbox';box.id='v037-artbox';box.setAttribute('role','tooltip');
 box.innerHTML='<b>⚖️ '+esc(d.n)+' · '+esc(d.e)+' '+esc(d.t)+'</b>'+esc(d.b)+'<a href="'+esc(a.href)+'" target="_blank" rel="noopener">→ Lire l’article dans ⚖️ Justice</a>';
 p.appendChild(box);var pr=p.getBoundingClientRect(),ar=a.getBoundingClientRect();box.style.top=(ar.bottom-pr.top+4)+'px';a.setAttribute('aria-describedby','v037-artbox');cur=a;
 box.addEventListener('mouseenter',function(){clearTimeout(tm)});box.addEventListener('mouseleave',function(){tm=setTimeout(cache,250)})}
document.addEventListener('pointerdown',function(e){touch=e.pointerType==='touch'},true);
document.addEventListener('mouseover',function(e){if(touch)return;var r=lien(e.target);if(r&&r[0]!==cur)montre(r[0],r[1]);else if(r)clearTimeout(tm)});
document.addEventListener('mouseout',function(e){var r=lien(e.target);if(r&&r[0]===cur)tm=setTimeout(cache,300)});
document.addEventListener('focusin',function(e){var r=lien(e.target);if(r)montre(r[0],r[1])});
document.addEventListener('click',function(e){var r=lien(e.target);if(r){if(touch&&r[0]!==cur){e.preventDefault();montre(r[0],r[1])}return}if(box&&!box.contains(e.target))cache()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')cache()});
})();