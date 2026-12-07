(() => {
  'use strict';
  const root=document.getElementById('ami-canon');
  const plans=document.getElementById('t8-plans'),tore=document.getElementById('t8-tore'),worlds=document.getElementById('t8-3-mondes');
  const w=tore?.querySelector('.tr81');
  if(!root||!plans||!w||!worlds||root.querySelector('.v092-explorer'))return;
  const wrapper=document.createElement('div');wrapper.className='v091-explorer v092-explorer';
  worlds.before(wrapper);wrapper.append(tore,worlds);tore.open=true;plans.open=true;
  const table=w.querySelector('.tr81-t'),tw=w.querySelector('.tr81-tw');
  w.insertBefore(plans,tw);plans.classList.add('v091-embedded-plans');
  const header=w.querySelector('.tr81-haut'),nativeViews=w.querySelector('.tr81-vues');
  w.prepend(header);header.after(nativeViews);
  const help=document.createElement('details');help.className='v091-tore-help';
  const helpTitle=document.createElement('summary');helpTitle.textContent='📖 Comprendre le Tore et ses strates';help.append(helpTitle);
  for(const el of [...w.querySelectorAll(':scope > .tr81-intro,:scope > .tr81-niv,:scope > .tr81-leg')])help.append(el);
  const oldControls=plans.querySelector('.v091-controls');
  help.append(oldControls.querySelector('p'));
  const oldMode=w.querySelector('.tr81-mode');if(oldMode)help.append(oldMode);nativeViews.after(help);
  const pause=oldControls.querySelector('[data-v091-pause]');nativeViews.append(pause);
  pause.className='v092-button';pause.title='Mettre les mouvements en pause ou les reprendre';
  const read=oldControls.querySelector('[data-v091-read]');read.className='v092-button';
  const toreFeedback=document.createElement('div');toreFeedback.className='v092-tore-feedback';
  const toreStatus=document.createElement('p');toreStatus.className='v092-status';toreStatus.setAttribute('role','status');
  toreFeedback.append(toreStatus,read);nativeViews.after(toreFeedback);

  const legends=plans.querySelector('.v091-legends');
  const viewButtons=[...oldControls.querySelectorAll('[data-v091-view]')];
  const viewRow=oldControls.querySelector('[aria-label="Lecture des repères"]');viewRow.className='v092-view-controls';
  viewButtons[0].textContent='🌈 Spectre';viewButtons[1].textContent='🪞 Symétrie';
  viewButtons.forEach(b=>{b.className='v092-button';b.setAttribute('aria-controls',b.dataset.v091View==='spectre'?'t8-spectre':'t8-matrice-passage');});
  const viewStatus=document.createElement('p');viewStatus.className='v092-status';viewStatus.setAttribute('role','status');
  viewRow.append(viewStatus);
  const filters=plans.querySelector('.v057-tri'),filterFold=document.createElement('details');filterFold.className='v092-filters';
  const filterTitle=document.createElement('summary');filterFold.append(filterTitle,filters);
  filters.querySelector('.v057-tri-t').hidden=true;
  filters.querySelector('.v057-tri-a').textContent='Le repère choisi ressort dans la légende ci-dessous et dans les fiches. « Tout » rétablit la lecture complète.';
  const intro=legends.querySelector('.v092-cycle')||legends.querySelector('h2');intro.after(viewRow,filterFold);

  const cardsList=plans.querySelector('.t8-cartes'),cards=[...cardsList.querySelectorAll('.c7-pl')];
  const byKey=new Map(['do','re','mi','fa','sol','la','si','inf'].map((key,i)=>[key,cards[i]]));
  const noteNames={do:'DO',re:'RÉ',mi:'MI',fa:'FA',sol:'SOL',la:'LA',si:'SI',inf:'∞'};
  const results=document.createElement('section');results.className='v092-results';results.id='v092-resultats';results.setAttribute('aria-labelledby','v092-results-title');
  const resultHeader=document.createElement('header');resultHeader.className='v092-result-header';
  const resultTitle=document.createElement('h3');resultTitle.id='v092-results-title';resultTitle.textContent='Les fiches des 8 Plans';
  const selectRow=oldControls.querySelector('.v091-control-row');selectRow.className='v092-plan-controls';
  const select=selectRow.querySelector('[data-v091-plan]');select.setAttribute('aria-controls',results.id);
  selectRow.querySelector('label').textContent='Plan affiché';
  const layoutButtons=[...oldControls.querySelectorAll('[data-v091-layout]')];
  const layoutRow=document.createElement('div');layoutRow.className='v092-layout-controls';layoutRow.setAttribute('role','group');layoutRow.setAttribute('aria-label','Présentation des résultats juste en dessous');
  layoutButtons.forEach(b=>{b.className='v092-button';b.textContent=b.dataset.v091Layout==='fiche'?'📖 Fiches':'▦ Tableau';b.setAttribute('aria-controls',results.id);layoutRow.append(b);});
  const resultStatus=document.createElement('p');resultStatus.className='v092-status';resultStatus.setAttribute('role','status');
  resultHeader.append(resultTitle,selectRow,layoutRow,resultStatus);
  cardsList.before(results);results.append(resultHeader,cardsList,tw);oldControls.remove();
  const strata=[],headings=[],auxiliaries=[];
  const specialOptions=document.createElement('optgroup');specialOptions.label='Pivot et Synthèse';select.append(specialOptions);
  let layout='fiche',view='spectre',inStep=false,stepFolds=[];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduced.matches;
  const tidy=s=>s.replace(/\s+/g,' ').trim();
  for(const row of table.querySelectorAll('tbody tr')){
    const key=row.dataset.p,card=byKey.get(key),th=row.querySelector('th');let holder;
    if(card){
      card.id='v091-plan-'+key;holder=document.createElement('details');holder.className='v091-strata';
      const summary=document.createElement('summary');summary.textContent='🪜 Les 8 Strates '+(key==='inf'?'de ∞':'du '+noteNames[key]);holder.append(summary);card.append(holder);
    }else{
      holder=document.createElement('details');holder.className='v091-strata v091-auxiliary';holder.dataset.p=key;
      const summary=document.createElement('summary');summary.textContent='🪜 Les 8 Strates · '+tidy(th.firstChild.textContent);holder.append(summary);auxiliaries.push(holder);results.append(holder);
      const option=document.createElement('option');option.value=key;option.textContent=tidy(th.firstChild.textContent);specialOptions.append(option);
    }
    const name=document.createElement('div');name.className='v091-plan-name';
    if(card)card.querySelector('.c7-pl-t').append(name);else holder.append(name);
    headings.push({cell:th,content:name,nodes:[...th.childNodes]});
    for(const cell of row.querySelectorAll('td[data-s]')){
      const section=document.createElement('section');section.className='v091-stratum';section.dataset.s=cell.dataset.s;
      const title=document.createElement('h3');title.textContent=cell.dataset.l;
      const content=document.createElement('div');section.append(title,content);holder.append(section);
      strata.push({cell,content,section,nodes:[...cell.childNodes]});
    }
  }
  let headerFrame=0,lastHeaderOffset=-1;
  function scheduleHeader(){
    if(headerFrame)return;
    headerFrame=requestAnimationFrame(()=>{
      headerFrame=0;if(layout!=='table'||!tw.clientHeight)return;let covered=0;
      for(const bar of document.querySelectorAll('#evo-nav,.evo-subtabs,.ami-barre')){
        const rect=bar.getBoundingClientRect(),position=getComputedStyle(bar).position;
        if((position==='sticky'||position==='fixed')&&rect.height>0&&rect.height<innerHeight*.4&&rect.top<innerHeight*.4&&rect.bottom>0)covered=Math.max(covered,rect.bottom);
      }
      const row=table.querySelector('thead tr');
      const offset=Math.min(Math.max(0,tw.clientHeight-row.getBoundingClientRect().height),Math.max(0,covered+(covered?4:0)-tw.getBoundingClientRect().top));
      if(Math.abs(offset-lastHeaderOffset)<.5)return;
      lastHeaderOffset=offset;tw.style.setProperty('--v091-sticky-offset',offset+'px');
    });
  }
  addEventListener('scroll',scheduleHeader,{capture:true,passive:true});addEventListener('resize',scheduleHeader,{passive:true});
  function transfer(){
    for(const item of strata){const parent=layout==='fiche'?item.content:item.cell;for(const n of item.nodes)parent.append(n);}
    for(const item of headings){const parent=layout==='fiche'?item.content:item.cell;for(const n of item.nodes)parent.append(n);}
    w.classList.toggle('v091-layout-table',layout==='table');tw.hidden=layout!=='table';cardsList.hidden=layout==='table';
    auxiliaries.forEach(e=>e.hidden=layout!=='fiche');layoutButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v091Layout===layout)));syncPlan();
  }
  function setView(next){
    view=next;wrapper.dataset.view=view;
    for(const el of plans.querySelectorAll('[data-v091-panel]'))el.hidden=el.dataset.v091Panel!==view;
    for(const el of plans.querySelectorAll('[data-v091-toolbar]'))el.hidden=el.dataset.v091Toolbar!==view;
    viewButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v091View===view)));
    viewStatus.textContent=view==='spectre'?'La légende ci-dessous : 13 définitions et leur échelle.':'Le tableau ci-dessous : les 8 couples en miroir.';
    filterTitle.textContent=view==='spectre'?'🎚️ Mettre en relief un repère':'🎚️ Mettre en relief un couple';
    window.dispatchEvent(new Event('resize'));
  }
  function syncPlan(){
    const selected=w.querySelector('.tr81-n[aria-pressed="true"]');const key=selected?.dataset.p||'';
    select.value=key;
    for(const [code,card]of byKey)card.hidden=!!key&&key!==code;
    auxiliaries.forEach(e=>e.hidden=layout!=='fiche'||!!key&&key!==e.dataset.p);
    const step=w.querySelector('.tr81-etapes .tr81-cur')?.dataset.s||'1',stepMode=w.dataset.v==='etape';
    if(stepMode&&!inStep){stepFolds=[...plans.querySelectorAll('.v091-strata')].map(e=>[e,e.open]);stepFolds.forEach(([e])=>e.open=true);}
    if(!stepMode&&inStep)stepFolds.forEach(([e,open])=>e.open=open);inStep=stepMode;
    for(const item of strata){
      item.section.hidden=stepMode&&item.cell.dataset.s!==step;
      item.cell.classList.toggle('v091-step-muted',layout==='table'&&stepMode&&item.cell.dataset.s!==step);
      if(layout==='table')item.cell.classList.remove('tr81-off');
    }
    const label=selected?selected.getAttribute('aria-label'):'';
    toreStatus.textContent=key?'Plan sélectionné : '+label+'.':'Tous les Plans sont affichés.';
    read.textContent=key?'Voir '+(noteNames[key]||label)+' ↓':'Voir les 8 Plans ↓';read.setAttribute('aria-controls',results.id);
    const count=key?(layout==='fiche'?'1 fiche':'1 Plan'):'8 Plans';
    resultStatus.textContent=count+' affiché'+(key?(layout==='fiche'?'e':''):'s')+' '+(layout==='fiche'?'ci-dessous.':'dans le tableau ci-dessous.')+(stepMode?' Strate '+step+' sur 8.':'');
    resultTitle.textContent=layout==='table'?'Le tableau des 8 Strates':(key?'La fiche de '+(noteNames[key]||label):'Les fiches des 8 Plans');
    results.dataset.plan=key;wrapper.dataset.plan=key;scheduleHeader();
  }
  function setPause(){
    root.classList.toggle('v091-motion-paused',paused);wrapper.classList.toggle('v091-paused',paused);
    root.querySelectorAll('.c21-on').forEach(e=>e.classList.remove('c21-on'));
    for(const svg of wrapper.querySelectorAll('svg')){if(paused)svg.pauseAnimations?.();else svg.unpauseAnimations?.();}
    pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'▶ Reprendre':'Ⅱ Pause';
  }
  wrapper.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.v091View)setView(b.dataset.v091View);
    if(b.dataset.v091Layout){layout=b.dataset.v091Layout;transfer();}
    if(b.hasAttribute('data-v091-pause')){paused=!paused;setPause();}
    if(b.hasAttribute('data-v091-read'))results.scrollIntoView({block:'start',behavior:paused?'instant':'smooth'});
  });
  select.addEventListener('change',()=>{
    const key=select.value;
    if(!key)nativeViews.querySelector('[data-v="tout"]').click();
    else if(w.querySelector('.tr81-n[data-p="'+key+'"]').getAttribute('aria-pressed')!=='true')w.querySelector('.tr81-n[data-p="'+key+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));
    syncPlan();
  });
  w.addEventListener('click',e=>{if(e.target.closest('.tr81-n,.tr81-b'))syncPlan();});
  reduced.addEventListener?.('change',e=>{if(e.matches){paused=true;setPause();}});
  tw.tabIndex=0;tw.setAttribute('aria-label','Le Tore des 8 Plans · Les 8 Strates · tableau à défilement');
  setView('spectre');transfer();setPause();
})();
