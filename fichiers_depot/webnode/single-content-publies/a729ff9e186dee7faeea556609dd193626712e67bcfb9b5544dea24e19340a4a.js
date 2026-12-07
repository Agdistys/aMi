(function(){'use strict';
var R=document.getElementById('evo');if(!R)return;
function couvre(){var m=0,L=[].filter.call(document.querySelectorAll('[class*="i-colle"]'),function(e){return !/i-colle-ph/.test(e.className)}).map(function(e){return e.getBoundingClientRect()}).filter(function(r){return r.height>0&&r.height<320&&r.bottom>0}),k=1;
 while(k){k=0;L.forEach(function(r){if(r.top<=m+24&&r.bottom>m){m=r.bottom;k=1}})}return m}
function pose(){var tabs=[].slice.call(R.querySelectorAll('.evo-subtabs [role=tab][aria-controls^="evo-81-"]'));if(tabs.length<2)return;
 tabs.forEach(function(t,i){var v=document.getElementById(t.getAttribute('aria-controls'));if(!v||v.querySelector(':scope>.nav-pp'))return;
  var nav=document.createElement('nav');nav.className='nav-pp';nav.setAttribute('aria-label','Aller à la partie précédente ou suivante');
  [[-1,'pp-prec','← partie précédente'],[1,'pp-suiv','partie suivante →']].forEach(function(d){var o=tabs[i+d[0]],b=document.createElement('button');b.type='button';b.className=d[1];
   if(!o){b.disabled=true;b.innerHTML='<span class="pp-s">'+d[2]+'</span>'}
   else{b.innerHTML='<span class="pp-s">'+d[2]+'</span><span class="pp-n"></span>';b.lastChild.textContent=o.textContent.trim();
    b.addEventListener('click',function(){o.click();function va(){var w=document.getElementById(o.getAttribute('aria-controls'));if(!w)return;w.style.scrollMarginTop=(couvre()+12)+'px';try{w.scrollIntoView({block:'start',behavior:'instant'})}catch(e){w.scrollIntoView(true)}}[60,250,600].forEach(function(ms){setTimeout(va,ms)})})}
   nav.appendChild(b)});v.appendChild(nav)})}
pose();[900,2600].forEach(function(ms){setTimeout(pose,ms)});
})();