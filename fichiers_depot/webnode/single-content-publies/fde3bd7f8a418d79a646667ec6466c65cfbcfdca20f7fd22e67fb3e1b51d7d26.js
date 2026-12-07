(function(){var e=document.getElementById("ami-attente");if(!e)return;
 function pars(){e.classList.add("parti");setTimeout(function(){if(e.parentNode)e.parentNode.removeChild(e);},600);}
 if(document.readyState==="complete")setTimeout(pars,120);
 else window.addEventListener("load",function(){setTimeout(pars,120);});
 setTimeout(pars,6000);})();