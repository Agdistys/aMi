try {
(function(){var AF=document.getElementById("ami-factu");if(!AF)return;

var Q = [
  {t:"Y avait-il un péril ?", h:"Un danger réel pour une personne : santé, intégrité, vie, sécurité.", crit:"péril"},
  {t:"Ce péril était-il grave et imminent ?", h:"Menace sérieuse, actuelle ou sur le point de survenir — pas un risque vague ou lointain.", crit:"gravité"},
  {t:"La personne (le témoin) avait-elle connaissance du danger ?", h:"Elle savait, ou ne pouvait raisonnablement l'ignorer.", crit:"connaissance"},
  {t:"Pouvait-elle agir ou alerter sans risque pour elle ou pour autrui ?", h:"Par son action directe OU simplement en appelant les secours (15, 17, 18, 112).", crit:"capacité"},
  {t:"S'est-elle abstenue volontairement d'agir ou d'alerter ?", h:"Elle a choisi de ne rien faire, alors qu'elle le pouvait.", crit:"abstention"}
];
var ans={}, notes={};
function build(){
  var html='';
  Q.forEach(function(q,i){
    html+='<div class="q"><div class="q-txt"><span class="q-num">'+(i+1)+'.</span>'+q.t+'</div>'+
      '<div class="q-help">'+q.h+'</div><div class="opts">'+
      '<button type="button" class="opt oui" data-i="'+i+'" data-v="oui">Oui</button>'+
      '<button type="button" class="opt non" data-i="'+i+'" data-v="non">Non</button>'+
      '<button type="button" class="opt ns" data-i="'+i+'" data-v="ns">Je ne sais pas</button>'+
      '</div><textarea class="note" placeholder="Note libre : ce que tu as constaté, date, lieu, témoins…" data-n="'+i+'"></textarea></div>';
  });
  document.getElementById('af-quiz').innerHTML=html;
}
function pick(i,v,btn){
  ans[i]=v;
  btn.parentNode.querySelectorAll('.opt').forEach(function(o){o.classList.remove('sel');});
  btn.classList.add('sel');
}
function voir(){
  var r=document.getElementById('af-result');
  if(Object.keys(ans).length < 5){ r.className='result show r-partiel'; r.innerHTML='<p class="af-h2">Il manque des réponses</p><p>Réponds aux 5 critères (même « je ne sais pas ») pour poser le constat.</p>'; r.scrollIntoView({behavior:"smooth"}); return; }
  var oui=0,non=0,ns=0;
  for(var i=0;i<Q.length;i++){ var a=ans[i]; if(a==='oui')oui++; else if(a==='non')non++; else if(a==='ns')ns++; }
  var cls,titre,txt;
  if(oui===5){ cls='r-oui'; titre='⚖️ Les 5 critères sont réunis';
    txt='D\'après ce que tu as posé, <strong>les faits correspondent à la définition de la non-assistance à personne en danger</strong> (art. 223-6). Ce n\'est pas un verdict — c\'est un constat factuel qui mérite d\'être <strong>documenté et porté aux autorités compétentes</strong>.'; }
  else if(non>0 && ns===0){ cls='r-non'; titre='◈ Un critère au moins manque';
    txt='Sur ce que tu as posé, au moins un critère de l\'infraction n\'est pas rempli. Cela ne minimise ni la souffrance ni la gravité de ce qui s\'est passé — cela veut dire que <em>cette qualification précise</em> ne colle pas entièrement. D\'autres qualifications peuvent exister (maltraitance, mise en danger, etc.).'; }
  else { cls='r-partiel'; titre='◈ Des zones à établir';
    txt='Certains éléments restent « à établir » (les « je ne sais pas »). C\'est précieux à noter : ce sont exactement les points sur lesquels rassembler des preuves, des témoignages, des dates. La factualisation, c\'est aussi savoir ce qu\'on ne sait pas encore.'; }
  var recap='<div style="font-size:.82rem;margin:.6rem 0 0">🔴 Réunis : <b>'+oui+'</b> · 🟢 Non remplis : <b>'+non+'</b> · 🟡 À établir : <b>'+ns+'</b></div>';
  var recours='<div class="recours"><b>🛟 Les recours réels :</b><br>'+
    '• <b>Urgence en cours</b> : 15 (SAMU) · 17 (police) · 18 (pompiers) · 112 (Europe).<br>'+
    '• <b>Aide aux victimes</b> : <b>France Victimes — 116 006</b> (gratuit, anonyme), écoute et orientation.<br>'+
    '• <b>Faire valoir ses droits</b> : dépôt de plainte (commissariat/gendarmerie), avocat·e, ou courrier au procureur de la République.<br>'+
    '• <b>Enfance en danger</b> : <b>119</b>.<br>'+
    '<span style="color:var(--text-dim);font-size:.78rem">Garde une trace écrite et datée de ce que tu as constaté — c\'est ce qui transforme un ressenti en fait opposable.</span></div>';
  r.className='result show '+cls;
  r.innerHTML='<p class="af-h2">'+titre+'</p><p>'+txt+'</p>'+recap+recours+
    '<p style="font-size:.78rem;color:var(--text-dim);font-style:italic;margin-top:.9rem">Rappel : cet outil pose des <em>faits</em> au regard d\'un <em>critère légal</em>. La culpabilité relève du juge — jamais de nous. C\'est ça, la Loi du Vrai sans la Violence du raccourci.</p>';
  r.scrollIntoView({behavior:"smooth"});
}
function reset(){ ans={}; notes={}; build();
  var r=document.getElementById('af-result'); r.className='result'; r.innerHTML='';
  document.getElementById('ami-factu').scrollIntoView({behavior:"smooth"});
}
build();

AF.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button");if(!b||!AF.contains(b))return;if(b.dataset.af==="voir")voir();else if(b.dataset.af==="reset")reset();else if(b.dataset.i!==undefined)pick(+b.dataset.i,b.dataset.v,b)});AF.addEventListener("input",function(e){var t=e.target;if(t.dataset&&t.dataset.n!==undefined)notes[+t.dataset.n]=t.value});
})();
} catch(e) { console.error("Contrat · module 4", e); }