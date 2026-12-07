try {
var TWR=document.getElementById("ami-temoin");

function twTab(id, btn) {
  TWR.querySelectorAll('.tw-tab').forEach(b => b.classList.remove('active'));
  TWR.querySelectorAll('.tw-pane').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('pane-' + id).classList.add('active');
}

function twScore() {
  const q1 = TWR.querySelector('input[name="q1"]:checked');
  const q2 = TWR.querySelector('input[name="q2"]:checked');
  const q3 = TWR.querySelector('input[name="q3"]:checked');
  if (!q1 || !q2 || !q3) return;

  const score = parseInt(q1.value) + parseInt(q2.value) + parseInt(q3.value);

  const niveaux = [
    {
      min:0, max:2,
      titre: '⚫ Complicité Systémique',
      couleur: '#f0a0a0',
      desc: "Dans cette situation, ton absence d'action a contribué à perpétuer la violence. Ce n'est pas un jugement définitif — c'est un point de départ. Chaque moment est une nouvelle occasion d'agir.",
      action: "Première étape : contacter la personne en privé et lui dire simplement \"Je t'entends.\""
    },
    {
      min:3, max:5,
      titre: '🟠 Témoin Hésitant',
      couleur: '#e8941a',
      desc: "Tu perçois la violence mais quelque chose te retient d'agir pleinement — la peur, le doute, la pression sociale. Cette hésitation est humaine. Elle peut devenir le premier pas.",
      action: "Étape suivante : nommer ton inconfort intérieurement d'abord, puis en privé avec la victime."
    },
    {
      min:6, max:8,
      titre: '🟡 Témoin en Transition',
      couleur: '#c8a84a',
      desc: "Tu agis mais peut-être encore dans le privé ou avec retenue. C'est déjà courageux. La prochaine étape : nommer publiquement, même à petite échelle.",
      action: "Dépasser le soutien privé : une parole publique, même courte, change l'équilibre du groupe."
    },
    {
      min:9, max:11,
      titre: '🟢 Témoin Actif',
      couleur: '#90d8a8',
      desc: "Tu as choisi d'agir malgré le risque. Tu as nommé, soutenu, refusé de normaliser. C'est cela, témoigner. Continue — et aide d'autres à franchir ce pas.",
      action: "Partage ce module. Ta graine peut germer là où tu ne l'attends pas."
    },
    {
      min:12, max:12,
      titre: '✨ Témoin Courageux',
      couleur: '#e6d090',
      desc: "Tu as témoigné à plein, peut-être à un coût personnel. C'est le degré le plus rare et le plus précieux. Tu es une preuve vivante que le silence n'est pas une fatalité.",
      action: "Tu es une graine déjà plantée. Transmets le soin de témoigner aux générations suivantes."
    }
  ];

  const n = niveaux.find(n => score >= n.min && score <= n.max) || niveaux[0];

  const result = document.getElementById('tw-result');
  document.getElementById('tw-res-titre').textContent = n.titre;
  document.getElementById('tw-res-titre').style.color = n.couleur;
  document.getElementById('tw-res-desc').textContent = n.desc;
  document.getElementById('tw-res-action').textContent = '→ ' + n.action;
  result.classList.add('show');
  document.getElementById('tw-reset-btn').style.display = 'block';

  // Highlight selected options
  TWR.querySelectorAll('.tw-q-opt').forEach(opt => {
    opt.classList.remove('selected');
    if (opt.querySelector('input:checked')) opt.classList.add('selected');
  });
}

function twReset() {
  TWR.querySelectorAll('input[type="radio"]').forEach(i => i.checked = false);
  TWR.querySelectorAll('.tw-q-opt').forEach(o => o.classList.remove('selected'));
  document.getElementById('tw-result').classList.remove('show');
  document.getElementById('tw-reset-btn').style.display = 'none';
}

function twCopy(type) {
  const texts = {
    serment: `« Je choisis d'être Témoin.
Je nomme ce que je vois.
Je crois ceux qui souffrent.
Je refuse le silence confortable.
Je plante ma graine de vérité. »
— Protocole aMi · EGO Evidence Engine §XXII`,
    url: window.location.href
  };
  navigator.clipboard.writeText(texts[type]).then(() => {
    const btns = TWR.querySelectorAll('.tw-copy-btn');
    btns.forEach(b => { if (b.textContent === 'Copier' || b.textContent === 'Copier lien') { b.textContent = '✓ Copié'; setTimeout(() => { b.textContent = type === 'serment' ? 'Copier' : 'Copier lien'; }, 1800); } });
  });
}

} catch(e) { console.error("Contrat · module 5", e); }