try {

(function(){
function init(){
var ROOT=document.getElementById('ami-violentometre');if(!ROOT)return;

const categories = [
  {
    id: 'administratives',
    title: '🗂️ Administratives',
    items: [
      ['Rétention de passeport, carte d’identité, titre de séjour ou documents importants.', true],
      ['Confiscation ou contrôle des papiers, mots de passe, courriers ou démarches.', true],
      ['Refus de titre de séjour, de régularisation ou de démarches nécessaires pour te maintenir dépendant·e.', true],
      ['Menace de signalement administratif, expulsion, perte de droits ou blocage de dossier.', true]
    ]
  },
  {
    id: 'economiques',
    title: '💸 Économiques',
    items: [
      ['Argent donné au compte-gouttes ou accès empêché aux ressources communes.', false],
      ['Surveillance du compte bancaire, des achats, du salaire ou des aides.', false],
      ['Salaire, allocations ou revenus pris à ta place.', true],
      ['Refus de payer une pension, dettes imposées ou dépendance financière organisée.', false],
      ['Inégalités salariales ou exploitation économique maintenues malgré l’alerte.', false]
    ]
  },
  {
    id: 'psychologiques',
    title: '🧠 Psychologiques',
    items: [
      ['Humiliations, dévalorisations, injures ou moqueries répétées.', false],
      ['Objets abîmés, vêtements cassés, photos détruites ou souvenirs attaqués.', false],
      ['Silence punitif, retrait d’affection, intimidation ou menace voilée.', false],
      ['Sommeil empêché, fatigue provoquée ou épuisement utilisé pour te faire céder.', true],
      ['Isolement, rumeurs, interdiction de parler à certaines personnes ou contrôle des liens.', true],
      ['Gaslighting : on te fait douter de ta mémoire, de ta perception ou de ta santé mentale.', false],
      ['Discussions circulaires : le problème devient ta réaction au lieu du comportement initial.', false],
      ['Excuses et promesses répétées, puis les mêmes comportements reviennent.', false]
    ]
  },
  {
    id: 'depossession',
    title: '🫥 Dépossession par épuisement',
    items: [
      ['Après des conflits longs, tu n’as plus l’énergie de sortir, créer, travailler ou voir tes proches.', true],
      ['Avant un événement important, une tension ou une crise te met en sidération, alitement ou absence forcée.', true],
      ['Tu dois consacrer ton énergie à revenir dans ton corps au lieu de vivre ta vie.', true],
      ['Tu utilises des stratégies d’ancrage extrêmes ou douloureuses pour ne pas dissocier.', true],
      ['Quand tu retrouves ton autonomie, l’autre devient froid, boude, reproche ou relance une tension.', false],
      ['Il n’a pas besoin de t’interdire directement : les conséquences de la relation produisent ton absence.', true]
    ]
  },
  {
    id: 'physiques',
    title: '🩹 Physiques',
    items: [
      ['Coups, gifles, poussées, morsures, brûlures, piqûres ou blessures.', true],
      ['Empêchement de sortir, blocage du passage, enfermement ou retenue physique.', true],
      ['Étranglement, suffocation ou pression sur le cou.', true],
      ['Menace de violence contre toi, tes proches, tes animaux ou tes affaires.', true]
    ]
  },
  {
    id: 'gynecologiques',
    title: '⚕️ Gynécologiques / obstétricales',
    items: [
      ['Frottis, examen, geste médical ou toucher sans consentement libre et informé.', true],
      ['Stérilisation forcée ou contraception imposée.', true],
      ['Refus de contraception, sabotage contraceptif ou pression reproductive.', true],
      ['IVG forcée, refus d’IVG ou pression pour une grossesse.', true],
      ['Propos humiliants, douleur ignorée ou menace médicale pendant un soin intime.', false]
    ]
  },
  {
    id: 'sexuelles',
    title: '❤️‍🔥 Sexuelles',
    items: [
      ['Harcèlement sexuel, remarques sexuelles imposées ou pression insistante.', false],
      ['Cyber-harcèlement, diffusion intime non consentie ou menace de revenge porn.', true],
      ['Agression sexuelle ou contact sexuel imposé.', true],
      ['Tentative de viol ou viol.', true],
      ['Mutilations sexuelles, mariage forcé ou contrainte sexuelle ritualisée.', true],
      ['Acte accepté sous peur, dette, pression, dépendance ou impossibilité de dire non.', true],
      ['Sexualité de réconciliation après gaslighting, crise ou épuisement, pour que la tension s’arrête.', true],
      ['Tu acceptes surtout pour retrouver du lien, de la sécurité ou un apaisement nerveux.', true],
      ['Tu n’es pas dans un état libre, serein et éclairé au moment de consentir.', true]
    ]
  },
  {
    id: 'narratives',
    title: '🎭 Retournement / récit',
    items: [
      ['Tes réactions d’épuisement sont isolées du contexte pour te faire passer pour dangereuse, folle ou instable.', true],
      ['L’autre enregistre, coupe ou met en scène seulement ce qui l’arrange.', true],
      ['Il menace d’appeler police, secours ou psychiatrie pour te faire taire ou te décrédibiliser.', true],
      ['Il utilise ton isolement pour “prouver” que tu mens, alors que cet isolement vient de la violence.', true],
      ['Des phrases humiliantes ou punitives sont ensuite minimisées comme des lapsus, blagues ou maladresses.', false]
    ]
  },
  {
    id: 'sociales',
    title: '🕸️ Sociales / collectives',
    items: [
      ['Tu crées les liens, projets ou espaces, puis la relation te rend absente de ce que tu as construit.', false],
      ['L’autre occupe ta place sociale pendant que tu es effondré·e ou absent·e.', false],
      ['Tes alertes sont déplacées vers “trop intense”, “diffamation”, “harcèlement” ou “conflit personnel”.', true],
      ['Des espaces dits safe, féministes ou bienveillants maintiennent une personne signalée sans protocole protecteur.', true],
      ['Le groupe protège son image, son événement ou son confort avant la sécurité des personnes.', true]
    ]
  }
];

const root = document.getElementById('amivm-questionRoot');
const sectionNav = document.getElementById('amivm-sectionNav');
const stepStatus = document.getElementById('amivm-stepStatus');
const sectionName = document.getElementById('amivm-sectionName');
const questionProgress = document.getElementById('amivm-questionProgress');
const scoreValue = document.getElementById('amivm-scoreValue');
const scoreTotal = document.getElementById('amivm-scoreTotal');
const meterFill = document.getElementById('amivm-meterFill');
const levelBadge = document.getElementById('amivm-levelBadge');
const resultText = document.getElementById('amivm-resultText');
const categorySummary = document.getElementById('amivm-categorySummary');
const copyStatus = document.getElementById('amivm-copyStatus');
const totalQuestions = categories.reduce((sum, category) => sum + category.items.length, 0);
let currentIndex = 0;
let showAll = false;
let autoAdvanceTimer = null;

function makeName(categoryId, itemIndex){
  return `${categoryId}-${itemIndex}`;
}

function shortTitle(title){
  return title.replace(/^[^ ]+ /, '');
}

function getAnswer(categoryId, itemIndex){
  return ROOT.querySelector(`input[name="${makeName(categoryId, itemIndex)}"]:checked`);
}

function sectionStats(category){
  let answered = 0;
  let score = 0;
  category.items.forEach((item, index) => {
    const checked = getAnswer(category.id, index);
    if (checked) answered += 1;
    score += Number(checked?.value || 0);
  });
  return { answered, total: category.items.length, score };
}

function isSectionComplete(category){
  const stats = sectionStats(category);
  return stats.answered === stats.total;
}

function render(){
  sectionNav.innerHTML = categories.map((category, index) => `
    <button class="section-tab" type="button" data-index="${index}" aria-label="${shortTitle(category.title)}">
      ${shortTitle(category.title)}
      <span class="mini"> · ${category.items.length}</span>
    </button>
  `).join('');
  root.innerHTML = categories.map((category) => `
    <article class="section" data-category="${category.id}">
      <header class="section-head">
        <h2>${category.title}</h2>
        <div class="section-count" id="amivm-count-${category.id}">0 signal</div>
      </header>
      ${category.items.map(([text, critical], index) => {
        const name = makeName(category.id, index);
        return `
          <div class="question ${critical ? 'critical' : ''}">
            <span>${text}</span>
            <div class="choice" role="radiogroup" aria-label="${text.replace(/"/g, '&quot;')}">
              <label><input type="radio" name="${name}" value="0">Non</label>
              <label><input type="radio" name="${name}" value="0.5">Parfois</label>
              <label><input type="radio" name="${name}" value="1" data-critical="${critical ? '1' : '0'}">Oui</label>
            </div>
          </div>
        `;
      }).join('')}
    </article>
  `).join('');
  sectionNav.querySelectorAll('.section-tab').forEach((button) => {
    button.addEventListener('click', () => {
      currentIndex = Number(button.dataset.index);
      showAll = false;
      update();
    });
  });
  root.querySelectorAll('input').forEach((input) => {
    input.addEventListener('change', () => {
      update();
      maybeAutoAdvance(input);
    });
  });
}

function updateSectionView(){
  root.classList.toggle('all-mode', showAll);
  root.classList.toggle('step-mode', !showAll);
  ROOT.querySelectorAll('.section').forEach((section, index) => {
    section.classList.toggle('active', showAll || index === currentIndex);
  });
  sectionNav.querySelectorAll('.section-tab').forEach((button, index) => {
    const done = isSectionComplete(categories[index]);
    button.classList.toggle('active', !showAll && index === currentIndex);
    button.classList.toggle('done', done);
    button.setAttribute('aria-current', !showAll && index === currentIndex ? 'step' : 'false');
  });
  const category = categories[currentIndex];
  const stats = sectionStats(category);
  stepStatus.textContent = showAll ? `Vue complète · ${totalQuestions} questions` : `Section ${currentIndex + 1} / ${categories.length}`;
  sectionName.textContent = showAll ? 'Toutes les questions' : category.title;
  questionProgress.textContent = showAll
    ? `${answeredTotal()} / ${totalQuestions} réponses au total`
    : `${stats.answered} / ${stats.total} réponses dans cette section`;
  document.getElementById('amivm-prevSection').disabled = !showAll && currentIndex === 0;
  document.getElementById('amivm-nextSection').disabled = !showAll && currentIndex === categories.length - 1;
  document.getElementById('amivm-toggleAll').textContent = showAll ? '↩ Vue par section' : '☰ Voir toutes les questions';
}

function answeredTotal(){
  return categories.reduce((sum, category) => sum + sectionStats(category).answered, 0);
}

function maybeAutoAdvance(input){
  if (showAll) return;
  const categoryId = input.name.split('-').slice(0, -1).join('-');
  const index = categories.findIndex((category) => category.id === categoryId);
  if (index !== currentIndex || !isSectionComplete(categories[index])) return;
  window.clearTimeout(autoAdvanceTimer);
  autoAdvanceTimer = window.setTimeout(() => {
    if (currentIndex < categories.length - 1) {
      currentIndex += 1;
      update();
      ROOT.querySelector('.section.active')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      ROOT.querySelector('.result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 420);
}

function update(){
  let score = 0;
  let criticalYes = 0;
  let answered = 0;
  const activeCategories = [];
  categories.forEach((category) => {
    let categoryScore = 0;
    let categoryAnswered = 0;
    category.items.forEach((item, index) => {
      const checked = getAnswer(category.id, index);
      const value = Number(checked?.value || 0);
      if (checked) {
        answered += 1;
        categoryAnswered += 1;
      }
      categoryScore += value;
      score += value;
      if (checked?.dataset.critical === '1' && value === 1) criticalYes += 1;
    });
    const count = document.getElementById(`amivm-count-${category.id}`);
    const rounded = Number.isInteger(categoryScore) ? categoryScore : categoryScore.toFixed(1);
    count.textContent = `${categoryAnswered}/${category.items.length} · ${rounded} signal${categoryScore > 1 ? 's' : ''}`;
    if (categoryScore > 0) activeCategories.push(category.title.replace(/^[^ ]+ /, ''));
  });

  const maxScore = totalQuestions;
  const roundedScore = Number.isInteger(score) ? score : score.toFixed(1);
  scoreValue.textContent = roundedScore;
  scoreTotal.textContent = ` / ${maxScore}`;
  meterFill.style.width = `${Math.min(100, (score / maxScore) * 100)}%`;
  categorySummary.textContent = activeCategories.length
    ? `Catégories activées : ${activeCategories.join(', ')}. Réponses : ${answered}/${totalQuestions}.`
    : `Catégories activées : aucune. Réponses : ${answered}/${totalQuestions}.`;

  levelBadge.className = 'badge';
  if (answered === 0) {
    levelBadge.textContent = '🧭 À remplir';
    resultText.textContent = 'Réponds section par section. Le score restera indicatif : ce qui compte surtout, ce sont les signaux graves, leur répétition et le contexte.';
  } else if (criticalYes > 0 || score >= 10) {
    levelBadge.classList.add('alert');
    levelBadge.textContent = '🚨 Alerte : violence présente';
    resultText.textContent = 'Un ou plusieurs signaux graves sont cochés. La priorité devient la sécurité, le soutien extérieur et la documentation des faits, sans rester seul·e avec la situation.';
  } else if (score >= 5) {
    levelBadge.classList.add('danger');
    levelBadge.textContent = '⚠️ Violence probable';
    resultText.textContent = 'Plusieurs catégories sont touchées. Ce n’est plus un simple désaccord : il faut nommer les faits, chercher du soutien et éviter de négocier seul·e sous contrainte.';
  } else if (score > 0) {
    levelBadge.classList.add('warn');
    levelBadge.textContent = '🟡 Vigilance';
    resultText.textContent = 'Il existe des signaux à prendre au sérieux. Observe la répétition, l’isolement, la peur, la contrainte et la capacité réelle de l’autre à réparer.';
  } else if (answered < totalQuestions) {
    levelBadge.textContent = '🧭 En cours';
    resultText.textContent = 'Aucun signal coché dans les réponses déjà données. Continue le parcours : certaines violences apparaissent seulement dans les sections suivantes.';
  } else {
    levelBadge.textContent = '🌱 Relation plutôt saine';
    resultText.textContent = 'Aucun signal de violence n’est coché pour l’instant. Regarde surtout si le respect, le consentement et la réparation existent vraiment dans les faits.';
  }
  updateSectionView();
}

document.getElementById('amivm-resetAll').addEventListener('click', () => {
  ROOT.querySelectorAll('.choice input').forEach((input) => {
    input.checked = false;
  });
  currentIndex = 0;
  showAll = false;
  update();
  copyStatus.textContent = 'Réinitialisé.';
  window.setTimeout(() => { copyStatus.textContent = ''; }, 1600);
});

document.getElementById('amivm-prevSection').addEventListener('click', () => {
  showAll = false;
  currentIndex = Math.max(0, currentIndex - 1);
  update();
});

document.getElementById('amivm-nextSection').addEventListener('click', () => {
  showAll = false;
  currentIndex = Math.min(categories.length - 1, currentIndex + 1);
  update();
});

document.getElementById('amivm-toggleAll').addEventListener('click', () => {
  showAll = !showAll;
  update();
});

document.getElementById('amivm-printView').addEventListener('click', () => {
  showAll = true;
  update();
  window.setTimeout(() => window.print(), 120);
});

document.getElementById('amivm-copySummary').addEventListener('click', async () => {
  const summary = [
    'Conflit ou Violence - Relation saine ?',
    `Score de signaux : ${scoreValue.textContent} ${scoreTotal.textContent}`,
    levelBadge.textContent,
    resultText.textContent,
    categorySummary.textContent
  ].join('\n');
  try {
    await navigator.clipboard.writeText(summary);
    copyStatus.textContent = 'Résumé copié.';
  } catch (error) {
    const area = document.createElement('textarea');
    area.value = summary;
    (document.getElementById('ami-vol-complementarite')||document.body).appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    copyStatus.textContent = 'Résumé copié.';
  }
  window.setTimeout(() => { copyStatus.textContent = ''; }, 1800);
});

render();
update();

if(window.parent&&window.parent!==window){
  var send=function(){try{var h=document.documentElement.scrollHeight;parent.postMessage({type:'ami-widget-resize',height:h},'*');parent.postMessage({type:'astroHeight',height:h},'*')}catch(e){}};
  if(window.ResizeObserver){try{new ResizeObserver(send).observe(document.body)}catch(e){}}
  window.addEventListener('load',send);setTimeout(send,250);
}
}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init)}else{init()}
})();

} catch(e) { console.error("Contrat · module 3", e); }