
(()=>{
const host=document.getElementById('ami-volume-webnode'),root=host.querySelector('#evo'),gate=document.getElementById('ami-human-gate'),button=document.getElementById('ami-enter-human'),toggle=host.querySelector('#amiLecture');
function fluid(on){
 document.body.classList.toggle('lecture',on);host.parentElement.dataset.amiNativeReading=on?'fluid':'human';
 toggle.setAttribute('aria-pressed',String(on));toggle.classList.toggle('actif',on);
 toggle.setAttribute('aria-label',on?'Vue interactive humaine':'Lecture fluide');
 toggle.title=on?'Vue interactive humaine':'📖 Lecture fluide';
 document.dispatchEvent(new CustomEvent('ami:lecture',{detail:{actif:on}}));window.dispatchEvent(new Event('resize'));
}
function enter(event){
 event.preventDefault();gate.hidden=true;fluid(false);
 host.classList.remove('ami-view-transition');void host.offsetWidth;host.classList.add('ami-view-transition');
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const title=host.querySelector('#evo-title');title.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'instant'});}));
}
button.addEventListener('click',enter);
button.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();button.click();}});
toggle.addEventListener('click',e=>{e.stopImmediatePropagation();fluid(toggle.getAttribute('aria-pressed')!=='true');},true);
const filters=host.querySelector('#t8-plans .v057-tri');
filters?.addEventListener('click',event=>{
 const selected=event.target.closest('button[data-f="secu"]');
 if(selected?.getAttribute('aria-pressed')==='true'&&host.querySelector('#t8-plans .t8-cartes')?.hidden){host.querySelector('#t8-plans button[data-v091-layout="fiche"]')?.click();}
});
fluid(true);
})();