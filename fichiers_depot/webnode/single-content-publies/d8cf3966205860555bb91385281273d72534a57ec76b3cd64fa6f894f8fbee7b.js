try {

(function(){
  function init(){
    var root=document.getElementById('ami-revision');if(!root)return;
    var Q=[["no", "Non. La liberté de retrait ne dispense pas d’alerter, de sécuriser ou de transmettre à une personne capable d’agir."], ["yes", "Oui. Une intention proclamée bonne n’efface ni le défaut d’attention, ni le risque prévisible, ni l’impact réel de l’acte."], ["no", "Non. La souffrance appelle du soin et de la protection ; elle ne transforme pas la violence en solution juste."], ["no", "Non. Il faut aussi sécurité, information, temps, alternatives réelles, réversibilité et possibilité de retirer son accord."], ["no", "Non. Respecter, c’est reconnaître sa dignité tout en conservant le droit de contredire, vérifier, protéger ou poser une limite."], ["no", "Non. On peut interrompre un contact direct tout en alertant, transmettant des ressources ou organisant un relais sûr."], ["no", "La vérité peut faire mal — apprendre un deuil, une trahison : c’est une douleur, pas une violence. Elle peut aussi vexer, déranger ou faire tomber une illusion. La violence vient de l’humiliation, du mépris, de la menace ou de l’instrumentalisation — pas du fait exact lui-même."], ["no", "Non. Deux personnes peuvent détenir des informations partielles, parler de plans différents ou devoir encore vérifier leurs prémisses."], ["no", "Non. Réviser une conclusion lorsque les preuves s’améliorent est un signe de solidité cognitive et de responsabilité."], ["yes", "Oui. La certitude subjective ne remplace pas la vérification ; toute pensée responsable conserve une condition de révision."], ["no", "Non. Le vécu est une source majeure, mais il ne remplace ni l’altérité, ni les comparaisons, ni les données indépendantes."], ["yes", "Oui. Reconnaître une information nouvelle ne diminue pas la personne : cela agrandit la carte commune du réel."]];
    var S=[[false, "Accumuler les documents nourrit souvent la boucle sans tester l’ouverture réelle à la révision."], [false, "L’humiliation déplace la discussion vers la défense de l’ego et ne rétablit ni l’attention ni la responsabilité."], [true, "C’est la réponse la plus juste : elle distingue une recherche sincère de preuve d’une demande destinée à retarder indéfiniment la responsabilité."], [false, "Quitter une boucle stérile peut être sain ; abandonner la protection ou la transmission des faits ne l’est pas."]];
    var rows=Array.prototype.slice.call(root.querySelectorAll('.ami-row'));
    var options=Array.prototype.slice.call(root.querySelectorAll('.ami-option'));
    var proofFb=root.querySelector('[data-role="proof-feedback"]');
    var result=root.querySelector('[data-role="result"]');
    var meta=root.querySelector('[data-role="meta"]');
    var state=Q.map(function(){return null}), rev=Q.map(function(){return null}), why=Q.map(function(){return ''});
    var scenarioState=null, scenRev=null, scenWhy='';
    function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
    function revBox(k){return '<span class="ami-rev" data-k="'+k+'"><span class="ami-rev-t">Et maintenant&#8239;?</span><button type="button" data-r="revise">✓ Je révise ma réponse</button><button type="button" data-r="maintiens">✋ Je maintiens, pour une raison</button><textarea class="ami-why" rows="2" placeholder="Ma raison — ce que je vois que la réponse attendue ne voit pas" hidden></textarea></span>'}
    function update(){
      var answered=state.filter(Boolean).length+(scenarioState!==null?1:0);
      var accord=0,revise=0,argum=0,sans=0,incert=0;
      state.forEach(function(v,i){if(!v)return;if(v==='unclear'){incert++;return}
        if(v===Q[i][0]){accord++;return}
        if(rev[i]==='revise')revise++;else if(rev[i]==='maintiens'&&why[i].trim().length>=15)argum++;else sans++});
      if(scenarioState!==null){if(S[scenarioState][0])accord++;else if(scenRev==='revise')revise++;else if(scenRev==='maintiens'&&scenWhy.trim().length>=15)argum++;else sans++}
      var metaOk=meta&&meta.value.trim().length>=15;
      var cls='',title='En cours',msg='Réponds aux questions. Quand ta réponse diffère de la réponse attendue, lis l’explication — puis révise, ou maintiens avec ta raison.';
      if(answered===13){
        var comp=accord+revise;
        if(sans>=3){cls='closed';title='Divergences sans justification';msg='Sur '+sans+' points, tu maintiens sans écrire pourquoi : la discussion reste à ouvrir. Quel fait précis te ferait changer d’avis ?'}
        else if(!metaOk){cls='';title='Il manque la question méta';msg='Écris ce qui pourrait réellement te faire changer d’avis : c’est le critère même de l’ouverture.'}
        else{cls='open';title='Révision déclarée, justifications renseignées';msg=(revise?'Tu déclares avoir révisé '+revise+' réponse'+(revise>1?'s':'')+' après l’explication. ':'')+(argum?'Tu en maintiens '+argum+' avec une justification renseignée — maintenir en disant pourquoi n’est pas une fermeture ; le widget constate qu’une raison est écrite, il n’en juge pas la pertinence. ':'')+'Et tu as nommé ce qui te ferait changer d’avis.'+(sans?' Il reste '+sans+' divergence'+(sans>1?'s':'')+' sans justification : dis ce que tu y vois, ou révise.':'')+' L’épreuve décisive reste le comportement, quand les conséquences dérangent.'}
      }
      result.className='ami-result '+cls;
      result.innerHTML='<strong>'+title+'</strong>'+msg+'<span class="ami-counts"><span>📘 Compréhension du cadre&#8239;: <b>'+accord+'</b> en accord'+(revise?' + <b>'+revise+'</b> révisée'+(revise>1?'s':''):'')+' / '+answered+'</span><span>🧭 Divergences&#8239;: <b>'+revise+'</b> révision'+(revise>1?'s':'')+' déclarée'+(revise>1?'s':'')+' · <b>'+argum+'</b> justification'+(argum>1?'s':'')+' renseignée'+(argum>1?'s':'')+' · <b>'+sans+'</b> sans justification'+(incert?' · <b>'+incert+'</b> à examiner':'')+'</span><span>🔑 Question méta&#8239;: <b>'+(metaOk?'nommée':'à écrire')+'</b></span></span>';
    }
    function wireRev(box,set){
      var ta=box.querySelector('.ami-why');
      Array.prototype.slice.call(box.querySelectorAll('button[data-r]')).forEach(function(b){b.addEventListener('click',function(){
        Array.prototype.slice.call(box.querySelectorAll('button[data-r]')).forEach(function(x){x.classList.remove('on')});b.classList.add('on');
        ta.hidden=b.getAttribute('data-r')!=='maintiens';set(b.getAttribute('data-r'),ta.value);update()})});
      ta.addEventListener('input',function(){set('maintiens',ta.value);update()});
    }
    rows.forEach(function(row){
      var i=parseInt(row.getAttribute('data-q'),10);
      var feedback=row.querySelector('.ami-feedback');
      Array.prototype.slice.call(row.querySelectorAll('.ami-btn')).forEach(function(btn){
        btn.addEventListener('click',function(){
          var v=btn.getAttribute('data-v');
          state[i]=v;rev[i]=null;why[i]='';
          Array.prototype.slice.call(row.querySelectorAll('.ami-btn')).forEach(function(b){b.className='ami-btn'});
          var correct=v===Q[i][0];
          btn.classList.add(v==='unclear'?'is-uncertain':correct?'is-correct':'is-wrong');
          feedback.className='ami-feedback show '+(correct?'correct':v==='unclear'?'':'wrong');
          feedback.innerHTML='<strong>'+(correct?'✓ En accord avec le cadre':v==='unclear'?'◈ À examiner':'◇ Ta réponse diffère du cadre')+' — réponse attendue&#8239;: '+(Q[i][0]==='yes'?'Oui':'Non')+'.</strong> '+Q[i][1].replace(/^(Oui|Non)\.\s*/,'')+(!correct&&v!=='unclear'?revBox(i):'');
          var box=feedback.querySelector('.ami-rev');if(box)wireRev(box,function(r,t){rev[i]=r;why[i]=t||''});
          update();
        });
      });
    });
    options.forEach(function(b){
      var i=parseInt(b.getAttribute('data-i'),10);
      b.addEventListener('click',function(){
        scenarioState=i;scenRev=null;scenWhy='';
        options.forEach(function(x){x.className='ami-option'});
        b.classList.add(S[i][0]?'is-correct':'is-wrong');
        proofFb.className='ami-feedback show '+(S[i][0]?'correct':'wrong');
        proofFb.innerHTML='<strong>'+(S[i][0]?'✓ En accord avec le cadre':'◇ Ta réponse diffère du cadre')+'.</strong> '+S[i][1]+(S[i][0]?'':revBox('s'));
        var box=proofFb.querySelector('.ami-rev');if(box)wireRev(box,function(r,t){scenRev=r;scenWhy=t||''});
        update();
      });
    });
    if(meta)meta.addEventListener('input',update);
    root.querySelector('.ami-reset').addEventListener('click',function(){
      state=Q.map(function(){return null});rev=Q.map(function(){return null});why=Q.map(function(){return ''});scenarioState=null;scenRev=null;scenWhy='';
      Array.prototype.slice.call(root.querySelectorAll('.ami-btn')).forEach(function(b){b.className='ami-btn'});
      options.forEach(function(b){b.className='ami-option'});
      Array.prototype.slice.call(root.querySelectorAll('.ami-feedback')).forEach(function(f){f.className='ami-feedback';f.innerHTML=''});
      if(meta)meta.value='';
      update();
    });
    update();
    if(window.parent&&window.parent!==window){
      var send=function(){try{parent.postMessage({type:'ami-widget-resize',height:document.documentElement.scrollHeight},'*')}catch(e){}};
      if(window.ResizeObserver){try{new ResizeObserver(send).observe(document.body)}catch(e){}}
      window.addEventListener('load',send);setTimeout(send,200);
    }
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init)}else{init()}
})();

} catch(e) { console.error("Contrat · module 0", e); }