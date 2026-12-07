try {
(function(){var R=document.getElementById("ami-canon");if(!R)return;
[].forEach.call(R.querySelectorAll(".c34-tabs"),function(W){var T=[].slice.call(W.querySelectorAll(":scope>.c34-tl>.c34-t")),P=[].slice.call(W.querySelectorAll(":scope>.c34-p"));
 function go(n,f){T.forEach(function(t,i){var on=i===n;t.setAttribute("aria-selected",on?"true":"false");t.tabIndex=on?0:-1});P.forEach(function(p,i){p.hidden=i!==n});if(f)T[n].focus()}
 function nb(){T.forEach(function(t,i){var k=P[i].querySelectorAll('.c26-o[aria-pressed="true"]').length;if(P[i].querySelector(".c26-lecture"))k=0;t.querySelector(".c34-nb").textContent=k?String(k):""})}
 T.forEach(function(t,i){t.addEventListener("click",function(){go(i)});t.addEventListener("keydown",function(e){var k=e.key,n=k==="ArrowRight"?(i+1)%T.length:k==="ArrowLeft"?(i-1+T.length)%T.length:k==="Home"?0:k==="End"?T.length-1:-1;if(n<0)return;e.preventDefault();go(n,true)})});
 W.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-go]");if(b&&W.contains(b)){go(+b.dataset.go);var top=W.getBoundingClientRect().top;if(top<0)W.scrollIntoView({block:"start"});return}
  if(e.target.closest&&e.target.closest(".c26-o,.c26-rst"))setTimeout(nb,0)});
 var rst=R.querySelector("#c26-rst");if(rst&&W.contains(rst)===false&&W.classList.contains("c34-essai"))rst.addEventListener("click",function(){setTimeout(nb,0)});nb()})})();
} catch(e) { console.error("Contrat · module 26", e); }