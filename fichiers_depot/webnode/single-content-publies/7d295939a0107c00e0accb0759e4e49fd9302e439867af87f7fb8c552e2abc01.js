(function(){'use strict';
/* « Refermer » en bas de chaque chapitre long : plus besoin de remonter jusqu’au titre */
function nom(d){var s=d.querySelector(':scope>summary');if(!s)return'';var t=s.textContent.replace(/\s+/g,' ').trim();return t.length>48?t.slice(0,46)+'…':t}
function pose(d){var c=d.querySelector(':scope>.q49-corps');if(!c||c.querySelector(':scope>.v042-fin'))return;var p=document.createElement('p');p.className='v042-fin';
 var b=document.createElement('button');b.type='button';b.textContent='▲';b.title='Refermer · '+nom(d);b.style.cssText='border:0;background:transparent;border-radius:0;padding:0 .5rem;min-width:44px;min-height:44px;font-size:1.05rem;line-height:1;color:#ffc545;box-shadow:none';b.setAttribute('aria-label','Refermer le chapitre '+nom(d));p.appendChild(b);c.appendChild(p);
 b.addEventListener('click',function(){d.open=false;d.classList.remove('v042-long');var s=d.querySelector(':scope>summary');if(s){var r=s.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)s.scrollIntoView({block:'center'});try{s.focus({preventScroll:true})}catch(e){}}})}
function mesure(d){if(!d.open){d.classList.remove('v042-long');return}var c=d.querySelector(':scope>.q49-corps');if(!c)return;pose(d);d.classList.toggle('v042-long',c.offsetHeight>Math.min(innerHeight*0.9,700))}
function tout(x){for(var d=x;d;d=d.parentElement){if(d.matches&&d.matches('details.q49-pli'))mesure(d)}}
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.tagName==='DETAILS')requestAnimationFrame(function(){tout(d)})},true);
addEventListener('resize',function(){[].forEach.call(document.querySelectorAll('details.q49-pli[open]'),mesure)});
[].forEach.call(document.querySelectorAll('details.q49-pli[open]'),function(d){mesure(d)});
})();