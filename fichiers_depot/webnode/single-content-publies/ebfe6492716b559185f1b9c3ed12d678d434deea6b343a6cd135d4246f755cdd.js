try {
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.c33-lien');if(!a)return;var t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();for(var d=t;d;d=d.parentElement&&d.parentElement.closest('details'))d.open=true;t.scrollIntoView();scrollBy(0,-150)});
} catch(e) { console.error("Contrat · module 25", e); }