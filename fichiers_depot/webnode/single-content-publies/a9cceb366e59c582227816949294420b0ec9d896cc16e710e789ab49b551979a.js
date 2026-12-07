(function(){try{
var w=document.querySelector('#t8-tore .tr81');if(!w)return;
var NOMS={};[].forEach.call(w.querySelectorAll('table.tr81-t tbody tr'),function(r){NOMS[r.getAttribute('data-p')]=r.querySelector('th').firstChild.textContent.trim()});
var rows=[].slice.call(w.querySelectorAll('table.tr81-t tbody tr')),cells=[].slice.call(w.querySelectorAll('table.tr81-t td[data-s]')),
 lis=[].slice.call(w.querySelectorAll('ol.tr81-etapes li')),nodes=[].slice.call(w.querySelectorAll('.tr81-n')),
 nav=w.querySelector('.tr81-nav'),num=w.querySelector('.tr81-num'),tous=w.querySelector('.tr81-tous'),mode=w.querySelector('.tr81-mode'),
 vue='tout',plan=null,etape=1,TIT=lis.map(function(l){return l.querySelector('b').textContent.replace(/\s\d+\.\s/,' ')});
function show(){w.setAttribute('data-v',vue);
 [].forEach.call(w.querySelectorAll('.tr81-vues .tr81-b'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-v')===vue))});
 var filtre=(vue==='plan'||vue==='etape')&&plan;
 rows.forEach(function(r){r.classList.toggle('tr81-off',!!filtre&&r.getAttribute('data-p')!==plan)});
 cells.forEach(function(c){c.classList.toggle('tr81-off',vue==='etape'&&c.getAttribute('data-s')!==String(etape))});
 lis.forEach(function(l){l.classList.toggle('tr81-cur',vue==='etape'&&l.getAttribute('data-s')===String(etape))});
 nodes.forEach(function(n){var on=!!filtre&&n.getAttribute('data-p')===plan;n.classList.toggle('tr81-on',on);n.classList.toggle('tr81-dim',!!filtre&&!on);n.setAttribute('aria-pressed',String(on))});
 nav.hidden=vue!=='etape';tous.hidden=!(vue==='etape'&&plan);
 num.textContent='Étape '+etape+' / 8 · '+TIT[etape-1]+(vue==='etape'&&plan?' · '+NOMS[plan].split(' · ')[0]:'');
 mode.textContent=vue==='tout'?'Touche une note du Tore pour lire son Plan.':vue==='plan'?'Un Plan : touche une autre note pour changer de Plan.':(plan?'Le Tore suit l’étape : la note reste allumée quand tu avances ; touche une autre note pour changer de Plan.':'Toutes les notes à cette étape ; touche une note pour la suivre d’étape en étape.')}
w.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.tr81-b,.tr81-n');if(!t)return;
 if(t.classList.contains('tr81-n')){var p=t.getAttribute('data-p');if(vue==='etape'){plan=(plan===p?null:p)}else{plan=p;vue='plan'}}
 else if(t.hasAttribute('data-v')){vue=t.getAttribute('data-v');if(vue==='plan'&&!plan)plan='do';if(vue==='tout')plan=null}
 else if(t.hasAttribute('data-tous')){plan=null}
 else if(t.hasAttribute('data-nav')){etape=(etape-1+Number(t.getAttribute('data-nav'))+8)%8+1}
 show()});
w.addEventListener('keydown',function(e){var t=e.target;if(t.classList&&t.classList.contains('tr81-n')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
show();
}catch(e){console.error('8.1 · Le Tore',e)}})();