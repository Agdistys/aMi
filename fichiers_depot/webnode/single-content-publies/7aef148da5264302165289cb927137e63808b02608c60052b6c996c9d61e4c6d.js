try {
(function(){var R=document.getElementById("ami-canon");if(!R)return;var CASES=[{"n": 1, "v": "mensonge", "p": "superflu", "a": "personne"}, {"n": 2, "v": "mensonge", "p": "superflu", "a": "amont"}, {"n": 3, "v": "mensonge", "p": "superflu", "a": "demandeur"}, {"n": 4, "v": "mensonge", "p": "necessaire", "a": "personne"}, {"n": 5, "v": "mensonge", "p": "necessaire", "a": "amont"}, {"n": 6, "v": "mensonge", "p": "necessaire", "a": "demandeur"}, {"n": 7, "v": "mensonge", "p": "vital", "a": "personne"}, {"n": 8, "v": "mensonge", "p": "vital", "a": "amont"}, {"n": 9, "v": "mensonge", "p": "vital", "a": "demandeur"}, {"n": 10, "v": "verite", "p": "superflu", "a": "personne"}, {"n": 11, "v": "verite", "p": "superflu", "a": "amont"}, {"n": 12, "v": "verite", "p": "superflu", "a": "demandeur"}, {"n": 13, "v": "verite", "p": "necessaire", "a": "personne"}, {"n": 14, "v": "verite", "p": "necessaire", "a": "amont"}, {"n": 15, "v": "verite", "p": "necessaire", "a": "demandeur"}, {"n": 16, "v": "verite", "p": "vital", "a": "personne"}, {"n": 17, "v": "verite", "p": "vital", "a": "amont"}, {"n": 18, "v": "verite", "p": "vital", "a": "demandeur"}];var S=document.getElementById("c24-sim");if(!S)return;var E=document.getElementById("c24-res"),C={};
function has(q,v){return !!(C[q]&&C[q][v])}function any(q){var o=C[q]||{};for(var k in o)if(o[k])return true;return false}
function vals(q){var o=C[q]||{},r=[];for(var k in o)if(o[k])r.push(k);return r}
function bloc(cl,t,h){return '<div class="c26-b '+cl+'"><p class="c26-b-t">'+t+'</p>'+h+'</div>'}
function L(h){return '<p>'+h+'</p>'}
var ROW={sit:{non:"r0",corps:"r1",argent:"r1",distance:"r1",dependance:"r1",isolement:"r1",ascendant:"r1"},etat:{oui:"r0",fatigue:"r1",sidere:"r2",emprise:"r2"},res:{superflu:"r0",necessaire:"r1",vital:"r2"},
 faits:{loyal:"r0",incomplet:"r1",menti:"r2",omis:"r2"},acte:{demande:"r0",insiste:"r1",presse:"r2",exploite:"r2"},auteur:{personne:"r0",amont:"r1",demandeur:"r2",moi:"r2"},compl:{non:"r0",ignorants:"r1",temoins:"r2",groupe:"r2",profite:"r2"},
 dom:{aucun:"r0",leger:"r1",notable:"r1",grave:"r2",vital:"r2"},temps:{once:"r0",recent:"r1",repete:"r2",long:"r2"}};
var COL=["sit","etat","res","faits","auteur","compl","dom","temps","acte"],J={auteur:0,acte:1,res:2,faits:3,etat:3,sit:4,compl:5,dom:6,temps:7};
function lire(){var h="",cases=[],V=[],P=vals("res").filter(function(x){return x!=="moi"&&x!=="nsp"}),A=vals("auteur").filter(function(x){return x==="personne"||x==="amont"||x==="demandeur"});
 var ment=has("faits","menti")||has("faits","omis"),press=has("acte","presse")||has("acte","exploite"),loyal=(has("faits","loyal")||has("faits","incomplet"))&&!ment,soi=has("res","moi")||has("auteur","moi"),struct=has("etat","emprise");
 var expl=has("acte","exploite")||(ment&&has("sit","isolement"))||has("compl","profite");
 if(press&&A.indexOf("demandeur")<0)A.push("demandeur");
 if(ment)V.push("mensonge");else if(loyal)V.push("verite");
 V.forEach(function(v){P.forEach(function(p){A.forEach(function(a){CASES.forEach(function(c){if(c.v===v&&c.p===p&&c.a===a)cases.push(c.n)})})})});
 if(soi){if(has("auteur","demandeur")||has("auteur","amont")||press||ment||has("compl","groupe")||has("compl","profite"))cases.push(19,21);else cases.push(20,22)}
 var vh="";
 if(struct)vh+=L("🆘 <b>Non-consentement Structurel</b> : sous emprise, en dissociation ou en incapacité, un Oui ne vaut pas Consentement. L’incapacité structurelle l’emporte sur tout le reste : on n’additionne pas ce qui ne s’additionne pas.");
 if(soi)vh+=struct?L("🌀 <b>Survie, pas Consentement</b> : avec quoi je paie — moi, sous emprise. <a class=\"c24-lien\" href=\"#c27-soi-pli\">Voir L’Emprise Retournée contre Soi</a>."):L("🌀 <b>Avec quoi je paie — moi.</b> Si une atteinte sur toi-même est établie par les faits, c’est la Survie, pas le Consentement — avec la Dette en amont, chez le milieu qui n’accueille pas, et le Devoir de Soin, sans Enfermement : les trois ensemble. Écartée : ◐ <b>réel, sous contrainte</b>. Indéterminée : à instruire, jamais présumée. Ce n’est pas ce qu’on en dit qui décide, c’est ce qui est. <a class=\"c24-lien\" href=\"#c27-soi-pli\">Voir L’Emprise Retournée contre Soi</a>.");
 if(ment)vh+=L("🔒 <b>VIOLENCE — le mensonge suffit</b> : mentir déplace le coût perçu, c’est déjà agir dessus. Mentir pour Obtenir c’est Trahir.");
 if(press)vh+=L("🔒 <b>Emprise — La Cage</b> : le coût du Non a été posé, exploité ou maintenu pour obtenir l’accord. Un Oui donné ainsi ne vaut pas Consentement.");
 if(!vh){if(loyal&&P.indexOf("vital")>=0&&A.length&&A.indexOf("demandeur")<0)vh+=L("🔒 <b>La Cage de la Nécessité</b> : refuser coûterait du vital. Personne ne l’a forcément posée — mais le Non n’est pas libre.");
  else if(loyal&&P.length&&A.length&&A.indexOf("demandeur")<0)vh+=L("Information loyale, et le coût n’a pas été posé par celui qui demandait : le Consentement peut exister — "+(P.indexOf("superflu")>=0&&P.length===1?"entier.":"sous contrainte, par degrés : ce qui rend le Non difficile est à Réorganiser."));
  else vh+=L("⏳ <b>Consentement Non établi</b> : UNKNOWN ≠ 0 — "+(!any("faits")||has("faits","nsp")?"les faits (FA) ":"")+(!P.length?"· les ressources (MI) ":"")+(!any("auteur")||has("auteur","nsp")?"· l’auteur (DO) ":"")+"restent à établir. Sans présumer l’accord.")}
 cases.sort(function(x,y){return x-y});if(cases.length)vh+=L('<span class="c26-cases">'+(cases.length>1?"Cases ":"Case ")+cases.join(" · ")+" de la Table de Vérité</span>");
 h+=bloc(struct||ment||press||(loyal&&P.indexOf("vital")>=0)?"n":(loyal?"v":"flou"),"🔎 Le Consentement",vh);
 var dif=["corps","argent","distance","dependance","isolement","ascendant"].filter(function(x){return has("sit",x)}),sh="";
 if(dif.length)sh+=expl?L("<b>Ta Précarité n’est pas ton Consentement</b> : celui qui s’en sert l’exploite. Plus on est Discriminé·e, plus le Coût du Non est élevé — et plus celui qui le fait monter est responsable."):L("Une difficulté existait déjà : elle demande une <b>Réorganisation, pas une Punition</b>.");
 if(has("auteur","personne"))sh+=L("<b>Personne</b> ne l’a posé : ce qui resterait même dans une société saine se Réorganise, ça ne se Punit pas.");
 if(has("auteur","amont")&&(has("sit","corps")||has("sit","dependance")))sh+=L("Une société saine compenserait une grande part de cette difficulté : ce qu’elle ne compense pas, elle le maintient.");
 if(sh)h+=bloc(expl?"n":"i","🩸 Ma Situation",sh);
 var d="";
 if(has("auteur","demandeur")||ment||press)d+=L("<b>Celui qui demandait</b> — "+[ment?"il a menti":"",press?"il a pressé ou exploité ta difficulté":"",has("auteur","demandeur")&&!ment&&!press?"il a posé le coût du Non":""].filter(Boolean).join(", ")+" : sa Responsabilité est entière.");
 if(has("auteur","amont"))d+=L("<b>L’Amont</b> (société, famille, couple, institution) — il a fabriqué ou maintenu la difficulté que d’autres exploitent : la double peine (case 17). Le consentement d’ici ne l’efface pas.");
 if(has("compl","temoins"))d+=L("<b>Les Témoins</b> — ils savaient : s’il y avait un péril, s’ils pouvaient agir ou alerter sans risque, et s’ils se sont abstenus, c’est la non-assistance (art. 223-6 du Code pénal). <a class=\"c24-lien\" href=\"#c27-factu\">La Grille de Factualisation</a>.");
 if(has("compl","groupe"))d+=L("<b>Le Groupe qui couvre</b> — la Dette ne s’évapore jamais dans le système : elle se répartit sur chaque main qui a refusé de penser. Et répartir n’est pas diviser : chaque main porte la sienne entière.");
 if(has("compl","profite"))d+=L("<b>Celui qui profite</b> d’un isolement préparé par d’autres — il n’a pas posé la cage, il s’en sert : il exploite.");
 if(has("compl","ignorants"))d+=L("<b>Les Témoins qui ne savaient pas</b> — ils ne sont pas Complices ; ils le deviennent s’ils apprennent et se taisent. <a class=\"c24-lien\" href=\"#c27-temoin\">Témoin ou Complice ?</a>");
 if(has("auteur","moi"))d+=L("<b>L’Agresseur de Soi</b> — s’il y a une main derrière, la Responsabilité est à elle ; sans main derrière, l’Obligation change de tête : les autres ont le Devoir d’Assister.");
 if(d)h+=bloc("i","🧾 Les Coupables — Chacun Porte sa Responsabilité",d);
 var dm=vals("dom").filter(function(x){return x!=="nsp"&&x!=="aucun"});
 if(dm.length){var g=dm.indexOf("vital")>=0?"vitale":dm.indexOf("grave")>=0?"grave":dm.indexOf("notable")>=0?"notable":"légère";
  h+=bloc(g==="vitale"||g==="grave"?"n":"i","⚖️ Mes Dommages",L("Ampleur <b>"+g+"</b>. La Dette est proportionnelle aux Dégâts infligés : le Déni la Gèle, la ConScience restaurée la Révèle, et seule la Réparation la Solde."))}
 var t="";if(has("temps","long")||has("temps","repete"))t+=L("La répétition fait <b>système</b> : ce n’est plus un incident, c’est une structure.");
 if(has("temps","once")||has("temps","recent"))t+=L("Garde une trace écrite et datée : c’est ce qui transforme un ressenti en fait opposable.");
 if(t)h+=bloc("i","⏳ Le Temps",t);
 var pv="";if(has("pivot","pire"))pv+=L("<b>Ça s’empire</b> : la priorité devient la sécurité et le soutien extérieur — ne reste pas seule.");
 if(has("pivot","mieux"))pv+=L("<b>Ça va mieux</b> : tant mieux — la Dette, elle, ne s’éteint pas avec le temps ; seule la Réparation la solde.");
 if(has("pivot","moi"))pv+=L("<b>Grâce à moi</b> : c’est ta Résilience. Elle te revient — elle ne rembourse pas la Dette des autres.");
 if(has("pivot","autres"))pv+=L("<b>Grâce aux autres</b> : le Soutien est la Réparation qui commence — chaque main qui aide porte la sienne.");
 if(pv)h+=bloc(has("pivot","pire")?"n":"v","✦ Ici &amp; Maintenant",pv);
 if(struct||soi||has("dom","vital")||has("dom","grave")||has("pivot","pire"))h+=bloc("flou","🛟 Les Recours",L("Urgence : <b>15 · 17 · 18 · 112</b> · Violences Femmes Info <b>3919</b> · France Victimes <b>116 006</b> · Enfance en danger <b>119</b> · Prévention du suicide <b>3114</b>."));
 var vide=true;for(var q in C)if(any(q))vide=false;
 if(vide)h='<p class="c26-vide">Coche ce qui est vrai — la lecture se compose ici, bloc par bloc.</p>';
 E.innerHTML=h+'<p class="c26-fin">Ce n’est pas un verdict : c’est une lecture. Tu peux avoir une vision plus claire pour juger les faits que tu as vécus en lisant le reste du Protocole.</p>';
 var on={};COL.forEach(function(q){var j=J[q];vals(q).forEach(function(v){var r=ROW[q]&&ROW[q][v];if(r){if(q==="sit"&&r==="r1"&&expl)r="r2";on[j+"-"+r]=1}})});
 [].forEach.call(R.querySelectorAll(".c28-phi td[data-k]"),function(td){td.classList.toggle("c27-on",!!on[td.dataset.k])})}
[].forEach.call(S.querySelectorAll(".c26-o"),function(b){b.addEventListener("click",function(){var q=b.dataset.q,v=b.dataset.v,on=b.getAttribute("aria-pressed")!=="true";C[q]=C[q]||{};
 if(on){if(b.dataset.x)C[q]={};else [].forEach.call(S.querySelectorAll('.c26-o[data-q="'+q+'"][data-x]'),function(x){C[q][x.dataset.v]=false})}
 C[q][v]=on;[].forEach.call(S.querySelectorAll('.c26-o[data-q="'+q+'"]'),function(o){o.setAttribute("aria-pressed",C[q][o.dataset.v]?"true":"false")});lire()})});
document.getElementById("c26-rst").addEventListener("click",function(){C={};[].forEach.call(S.querySelectorAll(".c26-o"),function(o){o.setAttribute("aria-pressed","false")});lire()});lire();
function ouvre(t){for(var d=t;d;d=d.parentElement){if(d.tagName==="DETAILS")d.open=true}setTimeout(function(){t.scrollIntoView({behavior:"smooth",block:"start"})},60)}
R.addEventListener("click",function(e){var l=e.target.closest&&e.target.closest("a.c24-lien");if(!l)return;var t=document.getElementById(l.getAttribute("href").slice(1));if(!t)return;e.preventDefault();ouvre(t)});
function h2(){[].forEach.call(R.querySelectorAll("details.c26-sous"),function(d){var s=d.querySelector(":scope>summary");if(s)d.style.setProperty("--c26-h2",s.offsetHeight+"px")})}
addEventListener("resize",h2);R.addEventListener("toggle",h2,true);h2();
})();
} catch(e) { console.error("Contrat · module 23", e); }