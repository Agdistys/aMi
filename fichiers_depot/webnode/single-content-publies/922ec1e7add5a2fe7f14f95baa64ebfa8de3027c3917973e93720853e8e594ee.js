(() => {
  'use strict';
  const root = document.getElementById('ami-canon');
  if (!root) return;
  const buttons = [...root.querySelectorAll('.c21-b')];
  const staves = [...root.querySelectorAll('.q49-mo-r')];
  const frequencies = [261.63,293.66,329.63,349.23,392,440,493.88,523.25];
  const octaves = [.5,1,2];
  const music = [[0,1],[2,1],[4,1],[7,2],[5,1],[4,1],[2,1],[3,1],[4,2],[6,1],[7,1],[5,1],[4,1],[2,1],[1,1],[0,2]];
  const degrees = [0,2,4,5,7,9,11];
  const timers = new Set(), voices = new Set(), connections = new Set();
  let context = null, playing = null;
  const status = document.createElement('p');
  status.className = 't8-audio-status';
  status.setAttribute('role','status');
  status.textContent = 'Un deuxième appui sur le même bouton arrête la musique.';
  root.querySelector('.c21-son')?.append(status);
  function state() {
    root.dataset.plansAudioPlaying = playing || '';
    root.dataset.plansAudioVoices = String(voices.size);
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.jeu === playing)));
  }
  function later(fn, delay) {
    const id = setTimeout(() => { timers.delete(id); fn(); },delay);
    timers.add(id);
  }
  function audio() {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) { status.textContent = 'Le son n’est pas disponible dans ce navigateur.'; return null; }
      context = new Audio();
    }
    if (context.state === 'suspended') context.resume().catch(() => { stop(); status.textContent = 'Le son n’a pas pu démarrer.'; });
    return context;
  }
  function stop() {
    timers.forEach(clearTimeout); timers.clear();
    voices.forEach(v => {
      try { v.stop(); } catch (_) {}
      try { v.disconnect(); } catch (_) {}
    });
    voices.clear(); playing = null;
    connections.forEach(n => {try{n.disconnect();}catch(_){}});connections.clear();
    root.querySelectorAll('.c21-on').forEach(n => n.classList.remove('c21-on'));
    status.textContent = 'Son arrêté.';
    state();
  }
  function tone(f, delay, duration, volume) {
    const c = audio(); if (!c) return;
    const fundamental = c.createOscillator(), harmonic = c.createOscillator();
    const gain = c.createGain(), harmonicGain = c.createGain();
    connections.add(gain);connections.add(harmonicGain);
    fundamental.type='sine'; harmonic.type='triangle';
    fundamental.frequency.value=f; harmonic.frequency.value=f*2; harmonicGain.gain.value=.15;
    fundamental.connect(gain); harmonic.connect(harmonicGain); harmonicGain.connect(gain); gain.connect(c.destination);
    const t=c.currentTime+delay;
    gain.gain.setValueAtTime(0,t); gain.gain.linearRampToValueAtTime(volume,t+.02); gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    [fundamental,harmonic].forEach(v => {
      voices.add(v);
      v.onended=() => { voices.delete(v); try {v.disconnect();}catch(_){} };
      v.start(t); v.stop(t+duration+.05);
    });
    later(() => { try {gain.disconnect();harmonicGain.disconnect();}catch(_){} connections.delete(gain);connections.delete(harmonicGain); },(delay+duration+.1)*1000);
  }
  function light(staff, note, duration) {
    if (root.classList.contains('v091-motion-paused')) return;
    staves[staff]?.querySelectorAll('.q49-mo-n[style="--k:'+note+'"]')?.forEach(n => {
      n.classList.add('c21-on'); later(() => n.classList.remove('c21-on'),duration);
    });
  }
  staves.forEach((staff,i) => staff.querySelectorAll('.q49-mo-n').forEach(n => {
    const k=Number((n.getAttribute('style').match(/--k:(\d)/)||[0,0])[1]);
    n.classList.add('c21-n');
    n.addEventListener('click',() => { tone(frequencies[k]*octaves[i],0,.9,.22); light(i,k,400); });
  }));
  const pitch=d => 261.63*Math.pow(2,(12*Math.floor(d/7)+degrees[d%7])/12);
  buttons.forEach(button => button.addEventListener('click',() => {
    const kind=button.dataset.jeu;
    if (playing === kind) { stop(); return; }
    stop(); if (!audio()) return;
    playing=kind;
    const wrong=kind==='faux', changedVoice=Math.floor(Math.random()*3), intervals=[0,2,4];
    let time=0;
    music.forEach(([note,length]) => {
      const duration=length*.32;
      [0,1,2].forEach(i => {
        const degree=note+intervals[i]; let f=pitch(degree)*octaves[i],start=time;
        if(wrong && i===changedVoice){f*=Math.pow(2,(Math.random()<.5?1:-1)/12);start+=.05+Math.random()*.05;}
        tone(f,start,duration+.35,[.19,.15,.11][i]);
        later(() => light(i,degree<=7?degree:degree%7,duration*900),start*1000);
      });
      time+=duration;
    });
    status.textContent = wrong ? 'Elle Sonne Faux · appuie à nouveau pour arrêter.' : 'Accordé · appuie à nouveau pour arrêter.';
    state(); later(stop,time*1000+700);
  }));
  document.addEventListener('visibilitychange',() => {if(document.hidden)stop();});
  window.addEventListener('pagehide',stop);
  state();
})();
