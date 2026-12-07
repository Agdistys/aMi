(function(){try{
var box=document.querySelector('#t8-plans .v057-tri'),ol=document.querySelector('#t8-plans .t8-cartes'),lg=document.querySelector('#t8-plans .t8-lg');if(!box||!ol)return;
var SEL={"secu":[".t8-f-secu",".t8-lg-secu"],"un":[".t8-c-un,.t8-pair-un",".t8-row-un,.t8-lg-un"],"cu":[".c7-c-cu,.t8-pair-cu",".t8-row-cu,.t8-lg-cu"],"qu":[".c7-c-qu,.t8-pair-qu",".t8-row-qu,.t8-lg-et"],"na":[".c7-c-na,.t8-pair-na",".t8-row-na,.t8-lg-na"],"cle":[".t8-f-cle,.t8-pair-cle",".t8-row-cle,.t8-lg-cl"],"courage":[".t8-f-courage,.t8-f-mm,.t8-pair-courage",".t8-row-courage,.t8-lg-courage"],"so":[".t8-f-sm,.t8-pair-so",".t8-row-so"],"seuil":[".t8-f-seuil",".t8-lg-se"],"br":[".t8-f-br",".t8-lg-br"],"pv":[".t8-f-pv",".t8-lg-pv"],"rp":[".t8-f-rp,.t8-f-dp,.t8-pair-rp",".t8-row-rp,.t8-lg-rp"],"mm":[".t8-f-mm",".t8-lg-mm"],"sm":[".t8-f-sm,.t8-pair-so",".t8-row-so,.t8-lg-sm"],"dp":[".t8-f-dp",".t8-row-rp,.t8-lg-dp"],"code":[".c7-c-cu,.t8-code",".t8-row-cu,.t8-lg-cu"]};
var on={};
function each(r,s,f){if(r&&s)[].forEach.call(r.querySelectorAll(s),f)}
function apply(){var ks=Object.keys(on).filter(function(k){return on[k]}),any=ks.length>0;
 ol.classList.toggle('v057-on',any);if(lg)lg.classList.toggle('v057-on',any);
 each(ol,'.v057-hi',function(e){e.classList.remove('v057-hi')});each(lg,'.v057-hi',function(e){e.classList.remove('v057-hi')});
 ks.forEach(function(k){each(ol,SEL[k][0],function(e){e.classList.add('v057-hi')});each(lg,SEL[k][1],function(e){e.classList.add('v057-hi')})});
 each(box,'.v057-tb',function(b){var f=b.getAttribute('data-f');b.setAttribute('aria-pressed',f==='tout'?String(!any):String(!!on[f]))})}
box.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.v057-tb');if(!b)return;var f=b.getAttribute('data-f');if(f==='tout')on={};else on[f]=!on[f];apply()});
}catch(e){console.error('8.1 · Faire ressortir',e)}})();