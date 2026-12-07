try {
document.querySelectorAll("#ami-canon .c10-tb").forEach(function(b){b.addEventListener("click",function(){var f=b.closest("details.c8-fam"),o=b.dataset.o!=="1";f.querySelectorAll("details.rr-mot").forEach(function(d){d.open=o});b.dataset.o=o?"1":"0";b.textContent=o?"▴ Tout replier":"▾ Tout déplier"})});
} catch(e) { console.error("Contrat · module 21", e); }