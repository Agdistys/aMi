/* Charte aMi V47 : replier explicitement depuis la fin du chapitre. */
(function(){'use strict';
window.amiInstallBottomFold=function(config){
 const root=typeof config.root==='string'?document.querySelector(config.root):config.root;
 if(!root||root.dataset.amiBottomFoldReady)return;root.dataset.amiBottomFoldReady='true';
 const selector=config.details||'details.ch-pli,details.ch-sous,details.u31-ch,details.cm2-sec,details.ami-domain';
 const rect=config.rect||window.__amiBottomNativeRect||Element.prototype.getBoundingClientRect;
 const seen=new WeakSet();let seq=0;
 function visible(e){return e&&!e.hidden&&getComputedStyle(e).display!=='none'&&rect.call(e).width>0;}
 function pile(){return (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-site'))||0)+pile0();}
 function pile0(){if(typeof config.stack==='function')return Math.max(0,config.stack());let total=0;for(const q of config.stack||[]){const e=document.querySelector(q);if(visible(e))total+=rect.call(e).height;}return total;}
 function full(){return (document.fullscreenElement&&root.contains(document.fullscreenElement))||document.fullscreenElement===root||root.classList.contains('ami-plein')||root.classList.contains('ami-faux-fs')||document.body.classList.contains('ami-plein')||document.body.classList.contains('ami-faux-fs')||document.documentElement.classList.contains('ami-faux-fs');}
 function host(){if(full()||window===parent)return null;try{if(!frameElement)return null;let h=0;for(const e of parent.document.querySelectorAll('header,nav,div,[role="banner"]')){const c=parent.getComputedStyle(e),r=e.getBoundingClientRect();if((c.position==='fixed'||c.position==='sticky')&&r.top<=2&&r.bottom>0&&r.height<parent.innerHeight*.45)h=Math.max(h,r.bottom);}return{p:parent,f:frameElement,header:h};}catch(_){return null;}}
 function place(summary){const id=++seq,start=performance.now();let prior=null,steady=0;
  function step(now){if(id!==seq)return;const h=host(),r=rect.call(summary);let target;
   if(full()){target=root.scrollTop+r.top-rect.call(root).top-pile()-12;root.scrollTo({top:Math.max(0,target),behavior:'instant'});}
   else if(h){target=h.f.getBoundingClientRect().top+h.p.scrollY+r.top-pile()-h.header-12;h.p.scrollTo({top:Math.max(0,target),behavior:'instant'});}
   else{target=window.scrollY+r.top-pile()-12;window.scrollTo({top:Math.max(0,target),behavior:'instant'});}
   const key=Math.round(target);steady=key===prior?steady+1:0;prior=key;
   if(now-start<850&&!(now-start>120&&steady>=4))requestAnimationFrame(step);
  }
  requestAnimationFrame(()=>requestAnimationFrame(step));
 }
 function add(d){if(seen.has(d)||d.closest('[data-no-bottom-fold],.ami-bande-pli,.emporter,.apo-emporter'))return;seen.add(d);
  const summary=d.querySelector(':scope > summary');if(!summary)return;if([...d.querySelectorAll('button,a,[role=button]')].some(x=>x.closest('details')===d&&!x.closest('summary')&&/replier|\u25b2|\u25b4/i.test((x.textContent||'')+' '+(x.getAttribute('aria-label')||''))))return;
  const text=d.textContent.replace(summary.textContent,'').trim();if(text.length<(config.minChars??240)&&!d.querySelector('table,iframe,svg,canvas'))return;
  const row=document.createElement('div');row.className='ami-bottomfold-row';const b=document.createElement('button');b.className='ami-bottomfold';b.type='button';b.innerHTML='<span aria-hidden="true">\u25B2</span>';b.title='Replier ce chapitre';b.style.cssText='border:0;background:transparent;border-radius:0;padding:0 .5rem;min-width:44px;min-height:44px;font-size:1.05rem;line-height:1;color:#ffc545;box-shadow:none';b.setAttribute('aria-label','Replier le chapitre : '+summary.textContent.trim().replace(/\s+/g,' ').slice(0,140));row.appendChild(b);d.appendChild(row);
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();d.open=false;summary.focus({preventScroll:true});window.dispatchEvent(new Event('resize'));window.dispatchEvent(new CustomEvent('ami:content-size'));try{if(parent!==window)parent.postMessage({type:'ami:content-size'},'*')}catch(_){}place(summary);});
 }
 function scan(node){if(node.nodeType!==1)return;if(node.matches(selector))add(node);node.querySelectorAll(selector).forEach(add);}
 scan(root);const observer=new MutationObserver(rs=>{for(const r of rs)for(const n of r.addedNodes)scan(n)});observer.observe(root,{childList:true,subtree:true});
 ['wheel','touchstart','keydown'].forEach(n=>window.addEventListener(n,()=>{seq++;},{capture:true,passive:n!=='keydown'}));
 return{refresh:()=>scan(root),disconnect:()=>observer.disconnect()};
};
})();
(function(){var C={"root": "#ami-vol-complementarite", "stack": ["#amiBarre"], "minChars": 240, "details": "details.q49-pli,details.rr-sec,details.e12-block"};var n=0;function go(){var r=document.querySelector(C.root);if(r&&window.amiInstallBottomFold){window.amiInstallBottomFold(C)}else if(++n<80){setTimeout(go,250)}}function later(){setTimeout(go,900)}if(document.readyState==='complete'){later()}else{window.addEventListener('load',later)}})();