(() => {
  'use strict';

  const charteNavigation = /* __AMI_CHARTE_NAV__ */ null;
  const web = 'https://www.agdistys.fr/';
  const pages = 'https://ami.agdistys.fr/';
  const siteRoutes = {
    'ami-tests':'ami-mesures-ia',
    'ami-memoire':'ami-souvenir',
    'ami-metamatrice':'metaconscience',
    'ami-citer-contester-contribuer':'lettre-ouverte',
  };
  const standalone = document.currentScript?.matches('[data-ami-annex-standalone]');
  const standaloneData = standalone ? document.currentScript.dataset : null;
  const stickySelectors = {
    'ami-controle-qualite': 'nav.tabs',
    'ami-catalogue-des-outils': 'header.top',
    'ami-metamatrice': '.mm-search',
    'ami-benchmark': '.reader-bar, #ami-benchmark .bar',
    'ami-registre': '#ami-registre .tab-bar, #ami-registre .sbar',
    'ami-simulateur-du-lien': '#onglets.tab-bar',
    'ami-diamant': '#ami-le-diamant .doors',
    'ami-dualite': '#ami-dualite .dl-onglets',
    'ami-trinite': '#ami-trinite .doors',
  };
  const fixedSelectors = {
    'ami-benchmark': '#ami-vol-benchmark .top, #ami-vol-benchmark .r36-coins .r36-c, .r36-rech, .glo-bulle',
    'ami-registre': '#ami-registre .ami-coin, #ami-registre #ami-som, #ami-registre #ami-rech',
  };
  const annexes = [
    ['ami-benchmark', '📊 BenchMark'],
    ['ami-catalogue-des-outils', '🧰 Guide des Outils'],
    ['ami-metamatrice', '🪆 MétaMatrice'],
    ['ami-controle-qualite', '✅ Contrôle Qualité'],
    ['ami-tests', '📏 Campagnes de Mesures IA'],
    ['ami-registre', '🔏 Registre public'],
    ['ami-citer-contester-contribuer', '📜 Citer · Contester · Contribuer'],
    ['ami-tuto-esprit-critique', '🧠 Tuto d’Esprit Critique'],
  ];

  const chromeCSS = `
    .ami-annex-host {width:100%;min-width:0;background:#09090e;color:#efe8d7}
    .ami-annex-frame {display:block;width:100%;border:0;margin:0;overflow:hidden;background:#09090e}
    [data-ami-annex-chrome] #amiBarre.ami-annex-bar {top:var(--ami-annex-host-top,0px);z-index:101;max-height:46vh;hyphens:none;overflow-wrap:normal;word-break:normal;letter-spacing:0;text-transform:none}
    [data-ami-annex-chrome] #amiBarre :is(a,button,span) {hyphens:none;text-transform:none;text-shadow:none}
    [data-ami-annex-chrome] #amiBarre.ami-annex-bar > :is(.coin,.coin-zoom) {margin:0}
    [data-ami-annex-chrome] #amiBarre #amiPlein.actif {background:var(--noir);border-color:var(--or-somb);box-shadow:none;filter:none}
    [data-ami-annex-chrome] #amiBarre #amiZoomV {display:none}
    [data-ami-annex-chrome] #amiBarre a[aria-current="page"] {color:var(--or-pale);text-decoration:underline;text-underline-offset:.2em}
    .ami-annex-progress {position:absolute;inset:0 0 auto;height:3px;pointer-events:none}
    .ami-annex-progress span {display:block;height:100%;background:linear-gradient(90deg,var(--rubis) 0%,var(--moldavite) 34%,var(--or) 72%,var(--or-pale) 100%);box-shadow:0 0 8px rgba(255,197,69,.4);transform:scaleX(0);transform-origin:left}
    [data-ami-annex-chrome]:fullscreen,[data-ami-annex-chrome].ami-annex-faux {overflow:auto!important;background:#09090e;width:100%;max-width:none}
    [data-ami-annex-chrome].ami-annex-faux {position:fixed!important;inset:0;z-index:2147483000;margin:0}
    html.ami-annex-lock {overflow:hidden}
    @media(max-width:390px) {
      [data-ami-annex-chrome] #amiBarre .dir .p-ti {white-space:normal;text-wrap:balance}
      [data-ami-annex-chrome] #amiBarre .dir .sub {white-space:normal}
    }
    [data-ami-annex-chrome] .ami-annex-footer {padding-bottom:1.4rem;hyphens:none}
    [data-ami-annex-chrome] .ami-annex-footer .ap-fin {padding-inline:0}
    [data-ami-annex-chrome] .ami-annex-footer .ap-legal span span {display:inline}
    [data-ami-annex-chrome] .ami-annex-footer .f-col .f-act b {
      background-clip:text!important;-webkit-background-clip:text!important;
      -webkit-text-fill-color:transparent;
    }
    :is(.ami-annex-bar,.ami-annex-footer) :is(a,button):focus-visible {outline:2px solid #ffd06a;outline-offset:3px}
    @media print {.ami-annex-bar{display:none!important}}
  `;

  const readingCSS = `
    html.ami-annex-reading {color-scheme:dark}
    html.ami-annex-high-contrast {filter:contrast(1.3)}
    @media (prefers-contrast:more) {html.ami-annex-high-contrast {filter:contrast(1.2)}}
    .ami-annex-reading :is(h1,h2,h3,summary) {overflow-wrap:anywhere}
    .ami-annex-reading :is(h1,h2) {text-wrap:balance}
    details.ami-annex-chapter {box-sizing:border-box;border:1px solid #766025;border-radius:.55rem;background:#101018;color:#efe8d7;margin:.65rem 0;min-width:0}
    details.ami-annex-chapter > summary {box-sizing:border-box;display:flex;align-items:center;gap:.65rem;min-height:44px;padding:.55rem .8rem;color:#ffd06a;cursor:pointer;text-align:left;list-style:none}
    details.ami-annex-chapter > summary::-webkit-details-marker {display:none}
    details.ami-annex-chapter > summary::before {content:'▸';color:#ffd06a;flex:none}
    details.ami-annex-chapter[open] > summary::before {content:'▾'}
    details.ami-annex-chapter > summary h2 {color:inherit;margin:0;font:700 clamp(1.05rem,3.2vw,1.35rem) Georgia,serif}
    details.ami-annex-chapter > .ami-annex-chapter-content {box-sizing:border-box;padding:.2rem .85rem .55rem;min-width:0}
    details > .ami-annex-close {display:block;box-sizing:border-box;margin:.2rem .4rem .3rem auto;padding:0 .6rem;min-width:44px;min-height:44px;border:0;border-radius:.35rem;background:transparent;color:#ffc545;font:400 1.05rem/1 system-ui,sans-serif;cursor:pointer}
    details > .ami-annex-close:is(:hover,:focus-visible) {color:#ffd06a;outline:1px solid #ffd06a;outline-offset:-2px}
    details:not([open]) > .ami-annex-close {display:none}
    @media (hover:none) {details > .ami-annex-close{color:#ffc545}}
    @media print {details > .ami-annex-close{display:none!important}}
  `;

  function element(doc, tag, className, text) {
    const item = doc.createElement(tag);
    if (className) item.className = className;
    if (text) item.textContent = text;
    return item;
  }

  function style(doc, name, css) {
    if (doc.getElementById(name)) return;
    const node = element(doc, 'style');
    node.id = name;
    node.textContent = css;
    doc.head.append(node);
  }

  function link(doc, text, href, current) {
    const node = element(doc, 'a', '', text);
    node.href = href;
    if (current) node.setAttribute('aria-current', 'page');
    return node;
  }

  function navigationLink(slug, embedded) {
    const webSlug = siteRoutes[slug] || slug;
    return embedded && slug !== 'ami-tuto-esprit-critique'
      ? web + webSlug + '/' : pages + (slug === 'ami' ? '' : slug+'/');
  }

  function configureDrawers(doc, nav, config) {
    const heart = nav.querySelector('#amiCoeur');
    const doors = [...nav.querySelectorAll('.porte[data-c]')];
    const setDoor = (door, open) => {
      const drawer = nav.querySelector('.tiroir[data-c="'+door.dataset.c+'"]');
      door.setAttribute('aria-expanded',String(open));
      drawer?.classList.toggle('on',open);
    };
    let animation;
    function setOpen(open) {
      nav.classList.toggle('replie',!open);
      heart.setAttribute('aria-expanded',String(open));
      heart.title = open ? '❤️‍🔥 Refermer — ne laisser que le cœur'
        : '❤️‍🔥 Éclore — le nom, Le Temple, La Forêt, L’Atelier';
      if (open) {
        clearTimeout(animation);
        nav.classList.add('fleurit');
        animation = setTimeout(() => nav.classList.remove('fleurit'),700);
      } else {
        doors.forEach(door => setDoor(door,false));
      }
    }
    heart.addEventListener('click',() => setOpen(nav.classList.contains('replie')));
    nav.addEventListener('keydown',event => {
      if (event.key !== 'Escape' || nav.classList.contains('replie')) return;
      setOpen(false);
      heart.focus();
    });
    doors.forEach(door => {
      const drawer = nav.querySelector('.tiroir[data-c="'+door.dataset.c+'"]');
      drawer.id = 'ami-annex-drawer-'+door.dataset.c;
      door.setAttribute('aria-controls',drawer.id);
      door.addEventListener('click',() => setDoor(door,!drawer.classList.contains('on')));
    });
    for (const tome of nav.querySelectorAll('button.m[data-p]')) {
      const volumes = nav.querySelector('.vols[data-p="'+tome.dataset.p+'"]');
      tome.setAttribute('aria-expanded','false');
      tome.addEventListener('click',() => {
        const open = tome.classList.toggle('on');
        tome.setAttribute('aria-expanded',String(open));
        volumes?.classList.toggle('on',open);
      });
    }
    for (const anchor of nav.querySelectorAll('a[data-ami-route]')) {
      anchor.href = navigationLink(anchor.dataset.amiRoute,config.embedded);
    }
    const drawer = nav.querySelector('.tiroir[data-c="annexes"] .plq');
    // Keep the Charter's Annexes drawer and add the other public annex routes.
    const listed = new Map([
      ['📊 BenchMark · Étude Comparative','ami-benchmark'],
      ['🔏 Registre des Mesures','ami-registre'],
      ['📏 Campagnes de Mesures IA','ami-tests'],
      ['🧰 Catalogue des Outils aMi','ami-catalogue-des-outils'],
    ]);
    const present = new Set();
    for (const anchor of drawer.querySelectorAll('a[href]')) {
      const slug = listed.get(anchor.title);
      if (!slug) continue;
      present.add(slug);
      anchor.href = navigationLink(slug,config.embedded);
      if (slug === config.slug) anchor.setAttribute('aria-current','page');
    }
    const row = drawer.appendChild(element(doc,'div','ln anx-ln'));
    for (const [slug,label] of annexes) {
      if (present.has(slug)) continue;
      if (row.childNodes.length) row.append(element(doc,'span','op anx-s','•'));
      const anchor = link(doc,label,navigationLink(slug,config.embedded),slug === config.slug);
      anchor.className = 'm';
      row.append(anchor);
    }
  }

  // Une page qui porte déjà son propre pied (sceau V4.1 ou pied de la Charte) ne reçoit pas le second.
  function ownFooter(doc) {
    return [...doc.querySelectorAll('.ap-v3, footer.ami-pied')].some(node => !node.closest('.ami-annex-footer'));
  }

  // V002 (06/12/2026) · une seule barre : quand la page (ou la page hôte Webnode) porte la barre commune aMi
  // (#ami-nav-commune), la barre de la Charte n'est pas ajoutée — la barre commune porte déjà Aa (◐ 💧 ⛶ taille).
  function commonNav(doc) {
    return !!doc && [...doc.querySelectorAll('#ami-nav-commune')].some(node => !node.closest('.ami-annex-bar'));
  }

  function dropCharteNav(chrome) {
    if (!chrome.nav.isConnected) return;
    chrome.nav.remove();
  }

  function makeChrome(doc, config) {
    const fragment = doc.createElement('template');
    fragment.innerHTML = charteNavigation.html;
    const nav = fragment.content.firstElementChild;
    configureDrawers(doc,nav,config);
    const progress = element(doc, 'div', 'ami-annex-progress');
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-label', 'Progression de lecture');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', '100');
    progress.setAttribute('aria-valuenow', '0');
    const fill = progress.appendChild(element(doc, 'span'));
    nav.prepend(progress);
    fragment.innerHTML = charteNavigation.footer;
    const footer = fragment.content.firstElementChild;
    footer.classList.add('ami-annex-footer');
    const label = /^([^ ]+) (.+)$/.exec(config.label);
    footer.querySelector('.ap-sceau').textContent = label?.[1] || '❤️‍🔥';
    footer.querySelector('.ap-titre').textContent = label?.[2] || config.label;
    footer.querySelector('.ap-vol').textContent = 'Protocole de ConScience aMi · Les Annexes';
    footer.querySelector('.ap-cit')?.remove();
    return {nav,footer,progress,fill};
  }

  function inset(doc, nav) {
    const win = doc.defaultView;
    let bottom = 0;
    for (const bar of doc.querySelectorAll('.h-w.wnd-fixed, #layout > header, header[role=banner], header#header')) {
      if (bar.contains(nav) || nav.contains(bar)) continue;
      const box = bar.getBoundingClientRect();
      const position = win.getComputedStyle(bar).position;
      if (box.width < win.innerWidth * .4 || !box.height) continue;
      if (box.top <= 2 && box.bottom > 0 && ['fixed','sticky'].includes(position)) {
        bottom = Math.max(bottom, box.bottom);
      } else if (bar.matches('.h-w.wnd-fixed')) {
        bottom = Math.max(bottom, box.height);
      }
    }
    return Math.ceil(bottom);
  }

  function scrollSurface(host) {
    const doc = host.ownerDocument;
    return doc.fullscreenElement === host || host.classList.contains('ami-annex-faux') ? host : null;
  }

  function controls(host, chrome, schedule, config) {
    const doc = host.ownerDocument;
    const win = doc.defaultView;
    const nav = chrome.nav;
    const contrast = nav.querySelector('#amiContraste');
    const reading = nav.querySelector('#amiLecture');
    const full = nav.querySelector('#amiPlein');
    const steps = [.9,1,1.15,1.3,1.5,1.75,2,2.4];
    let zoom = 1;
    let fullscreenScroll;
    const buttonState = (button,on) => {
      button.classList.toggle('actif',on);
      button.setAttribute('aria-pressed',String(on));
    };
    const readingDoc = () => host.querySelector('.ami-annex-frame')?.contentDocument || doc;
    const openForReading = new Set();
    reading.addEventListener('click',() => {
      const on = reading.getAttribute('aria-pressed') === 'false';
      buttonState(reading,on);
      if (on) {
        const content = readingDoc();
        const chapters = [...content.querySelectorAll('.amim-chapter,.ami-annex-chapter,details.chapter')];
        const fallback = [...content.querySelectorAll('details')].filter(fold =>
          !fold.parentElement.closest('details') && !fold.matches('.record'),
        );
        for (const fold of chapters.length ? chapters : fallback) {
          if (!fold.open && fold.getClientRects().length) {
            openForReading.add(fold);
            fold.open = true;
          }
        }
      } else {
        for (const fold of openForReading) fold.open = false;
        openForReading.clear();
      }
      schedule();
    });
    function setContrast(on) {
      host.classList.toggle('ami-contraste',on);
      readingDoc().documentElement.classList.toggle('ami-annex-high-contrast',on);
      buttonState(contrast,on);
    }
    contrast.addEventListener('click',() => {
      const on = !host.classList.contains('ami-contraste');
      setContrast(on);
      try { win.localStorage.setItem('ami-contraste',on?'1':'0'); } catch {}
    });
    function initialContrast() {
      let preference = null;
      try { preference = win.localStorage.getItem('ami-contraste'); } catch {}
      setContrast(preference === null ? win.matchMedia('(prefers-contrast: more)').matches : preference === '1');
    }
    initialContrast();
    host.addEventListener('load',event => {
      if (event.target.matches?.('.ami-annex-frame')) initialContrast();
    },true);

    function updateFullscreen() {
      const active = !!scrollSurface(host);
      host.classList.toggle('ami-plein',active);
      buttonState(full,active);
      full.textContent = active ? '✕' : '⛶';
      full.setAttribute('aria-label',active ? 'Quitter le plein écran' : 'Plein écran');
      const content = readingDoc();
      if (content !== doc) content.documentElement.style.zoom = active ? steps[zoom] : '';
      else host.style.zoom = active && zoom !== 1 ? steps[zoom] : '';
      const scroll = fullscreenScroll;
      if (active && scroll && !scroll.started) {
        scroll.started = true;
        win.requestAnimationFrame(() => {
          if (!scrollSurface(host)) return;
          host.scrollTop = scroll.start;
          scroll.latest = host.scrollTop;
        });
      } else if (!active && scroll) {
        fullscreenScroll = null;
        const top = scroll.page + scroll.latest - scroll.start;
        win.requestAnimationFrame(() => win.scrollTo({top:Math.max(0,top),behavior:'instant'}));
      }
      schedule();
      win.dispatchEvent(new win.Event('resize'));
    }
    function zoomBy(delta) {
      zoom = Math.max(0,Math.min(steps.length-1,zoom+delta));
      updateFullscreen();
    }
    nav.querySelector('#amiZoomM').addEventListener('click',() => zoomBy(-1));
    nav.querySelector('#amiZoomP').addEventListener('click',() => zoomBy(1));
    function leaveFallback() {
      host.classList.remove('ami-annex-faux');
      doc.documentElement.classList.remove('ami-annex-lock');
      updateFullscreen();
    }
    host.addEventListener('scroll',() => {
      if (fullscreenScroll?.started && scrollSurface(host)) fullscreenScroll.latest = host.scrollTop;
    },{passive:true});
    full.addEventListener('click',async () => {
      if (doc.fullscreenElement === host) {
        await doc.exitFullscreen().catch(() => {});
        return;
      }
      if (host.classList.contains('ami-annex-faux')) {
        leaveFallback();
        return;
      }
      const page = win.scrollY;
      const start = config.embedded ? Math.max(0,inset(doc,nav)-host.getBoundingClientRect().top) : page;
      fullscreenScroll = {page,start,latest:start,started:false};
      try {
        await host.requestFullscreen();
      } catch {
        host.classList.add('ami-annex-faux');
        doc.documentElement.classList.add('ami-annex-lock');
      }
      updateFullscreen();
    });
    doc.addEventListener('fullscreenchange',updateFullscreen);
    doc.addEventListener('keydown',event => {
      if (event.key === 'Escape' && host.classList.contains('ami-annex-faux')) leaveFallback();
    });
  }

  function mount(host, config) {
    const doc = host.ownerDocument;
    const win = doc.defaultView;
    host.setAttribute('data-ami-annex-chrome','');
    style(doc,'ami-annex-charte-css',charteNavigation.css);
    style(doc, 'ami-annex-chrome', chromeCSS);
    if (!doc.querySelector('link[data-ami-annex-fonts]')) {
      const fonts = element(doc,'link');
      fonts.rel = 'stylesheet';
      fonts.href = charteNavigation.fonts;
      fonts.setAttribute('data-ami-annex-fonts','');
      doc.head.append(fonts);
    }
    if (config.embedded) {
      // Webnode wrappers with overflow hidden create an unintended sticky container.
      for (let box = host.parentElement; box && box !== doc.body; box = box.parentElement) {
        const css = win.getComputedStyle(box);
        if (css.overflowX === 'hidden') box.style.overflowX = 'clip';
        if (css.overflowY === 'hidden') box.style.overflowY = 'visible';
      }
    }
    const chrome = makeChrome(doc, config);
    host.prepend(chrome.nav);
    host.append(chrome.footer);
    if (!config.embedded && ownFooter(doc)) chrome.footer.remove();
    if (commonNav(doc)) dropCharteNav(chrome);
    else doc.addEventListener('ami:navbar-pret',() => dropCharteNav(chrome),{once:true});
    let scheduled = false;
    function update() {
      scheduled = false;
      const surface = scrollSurface(host);
      const top = surface ? 0 : inset(doc, chrome.nav);
      host.style.setProperty('--ami-annex-host-top', top+'px');
      const bounds = host === doc.body ? doc.documentElement.getBoundingClientRect() : host.getBoundingClientRect();
      const max = surface ? Math.max(1,surface.scrollHeight-surface.clientHeight)
        : Math.max(1,bounds.height-win.innerHeight+top);
      const distance = surface ? surface.scrollTop : top-bounds.top;
      const ratio = Math.max(0,Math.min(1,distance/max));
      chrome.fill.style.transform = 'scaleX('+ratio+')';
      chrome.progress.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      if (!config.embedded) {
        chrome.nav.style.setProperty('--ami-annex-standalone-h', chrome.nav.offsetHeight+'px');
        doc.documentElement.style.setProperty('--ami-annex-standalone-top', (top+chrome.nav.offsetHeight)+'px');
      }
    }
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      win.requestAnimationFrame(update);
    }
    win.addEventListener('scroll', schedule, {passive:true});
    host.addEventListener('scroll',schedule,{passive:true});
    win.addEventListener('resize', schedule, {passive:true});
    new win.ResizeObserver(schedule).observe(chrome.nav);
    controls(host,chrome,schedule,config);
    update();
    return chrome;
  }

  function prepareChapters(doc, slug) {
    // Existing applications and measured views keep their native tabs, forms and disclosures.
    if (slug !== 'ami-benchmark' && slug !== 'ami-tests') return;
    if (slug === 'ami-tests' && doc.querySelector('.amim-chapter')) return;
    const sections = slug === 'ami-benchmark'
      ? doc.querySelectorAll('#ami-benchmark main > section.intro-section, #ami-benchmark main section[data-chapter]')
      : doc.querySelectorAll('#ami-mesures-v005 main > section[id^="amim-"]');
    for (const section of sections) {
      const heading = section.querySelector(':scope > h2');
      if (!heading || section.querySelector(':scope > details.ami-annex-chapter')) continue;
      const detail = element(doc, 'details', 'ami-annex-chapter');
      const summary = element(doc, 'summary');
      const content = element(doc, 'div', 'ami-annex-chapter-content');
      summary.append(heading);
      content.append(...section.childNodes);
      detail.append(summary,content);
      section.append(detail);
    }
  }

  function reveal(target, openChapter = false) {
    if (openChapter) {
      const own = target.querySelector(':scope > details:is(.amim-chapter,.ami-annex-chapter)');
      if (own) own.open = true;
    }
    const summary = target.closest('summary');
    let fold = target.closest('details');
    if (fold && summary?.parentElement === fold) fold = fold.parentElement?.closest('details');
    for (; fold; fold = fold.parentElement?.closest('details')) fold.open = true;
  }

  function addClosers(doc, root) {
    const accepted = root.matches?.('details') ? [root] : [];
    for (const detail of [...accepted,...root.querySelectorAll('details')]) {
      const summary = detail.querySelector(':scope > summary');
      if (!summary || detail.querySelector(':scope > :is(.ami-annex-close,.br-fin,[data-ami-close],[data-ami-close-fold])')) continue;
      const close = element(doc, 'button', 'ami-annex-close', '▲');
      close.type = 'button';
      close.title = 'Replier ce chapitre';
      close.setAttribute('aria-label', 'Replier ce chapitre');
      close.addEventListener('click', () => {
        detail.open = false;
        summary.focus({preventScroll:true});
        summary.scrollIntoView({block:'nearest',behavior:'auto'});
      });
      detail.append(close);
    }
  }

  function enhance(doc, config) {
    style(doc, 'ami-annex-reading-css', readingCSS);
    doc.documentElement.classList.add('ami-annex-reading');
    prepareChapters(doc, config.slug);
    if (config.slug !== 'ami-tests' || !doc.querySelector('.amim-chapter')) {
      addClosers(doc,doc.body);
      // The public register and guide lazily create additional detail groups.
      if (['ami-registre','ami-catalogue-des-outils'].includes(config.slug)) {
        new doc.defaultView.MutationObserver(records => {
          for (const record of records) for (const node of record.addedNodes) {
            if (node.nodeType === 1 && !node.matches('script,style,button.ami-annex-close')) addClosers(doc,node);
          }
        }).observe(doc.body,{childList:true,subtree:true});
      }
    }
    const sticky = stickySelectors[config.slug];
    if (sticky && !config.embedded) {
      style(doc, 'ami-annex-direct-sticky', sticky.split(',').map(selector =>
        'html.ami-annex-reading '+selector.trim()+':not(.sbar){top:var(--ami-annex-standalone-top,0px)!important}'
      ).join(''));
      if (config.slug === 'ami-registre') {
        style(doc, 'ami-annex-direct-substicky', '#ami-registre .sbar{top:calc(var(--ami-annex-standalone-top,0px) + var(--bar-h,0px))!important}');
      }
    }
  }

  function viewTabs(frame, nav, source, select, graph) {
    const doc = frame.ownerDocument;
    style(doc, 'ami-quality-host-tabs', `
      .ami-quality-stack{position:sticky;top:var(--ami-annex-host-top,0px);z-index:101;min-width:0}
      .ami-quality-stack>#amiBarre.ami-annex-bar{position:relative!important;top:0!important}
      .ami-quality-tabs{display:grid;
        grid-template-columns:repeat(6,minmax(0,1fr));background:#09090e;border-bottom:1px solid #766025}
      .ami-graph-title{margin:0;padding:1.35rem .7rem .8rem;text-align:center;color:#ffd06a;
        background:#09090e;font:700 clamp(1.55rem,4vw,2.65rem)/1.15 Georgia,serif;text-wrap:balance}
      .ami-graph-navigation{position:sticky;top:calc(var(--ami-annex-host-top,0px) + var(--ami-graph-header-height,0px));
        z-index:100;min-width:0;background:#101018;color:#ffd06a;text-align:center;border-bottom:1px solid #766025}
      .ami-graph-navigation>summary{cursor:pointer;padding:.45rem;font:650 .9rem/1.4 system-ui,sans-serif}
      .ami-quality-tabs.ami-graph-tabs{grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid #554524}
      .ami-graph-navigation .graph-links{display:flex;flex-wrap:wrap;justify-content:center;
        gap:.25rem .9rem;margin:0;padding:.4rem .55rem;list-style:none}
      .ami-graph-navigation .graph-links a{color:#ffd06a;font:600 .85rem/1.35 system-ui,sans-serif}
      .ami-quality-tabs button{min-width:0;min-height:44px;overflow-wrap:anywhere;padding:.48rem .3rem;
        color:#e6dfdb;background:none;border:0;border-bottom:2px solid transparent;cursor:pointer;
        font:600 clamp(.75rem,1.5vw,.9rem)/1.25 system-ui,sans-serif}
      .ami-quality-tabs button .em{display:block;font-size:1.15rem}
      .ami-quality-tabs button[aria-selected=true]{color:#ffce69;border-bottom-color:#ffca55;background:#201912}
      .ami-quality-tabs button:focus-visible{outline:2px solid #ffca55;outline-offset:-3px}
      @media(max-width:660px){.ami-quality-tabs{grid-template-columns:repeat(3,minmax(0,1fr))}}
    `);
    const inside = 'html:not(:fullscreen):not(:has(:fullscreen))';
    style(source.ownerDocument, 'ami-quality-source-tabs',
      (graph ? ['.graph-header','.graph-navigation'] : ['nav.tabs'])
        .map(selector => inside+' '+selector).join(',')+'{display:none!important}');
    const tabs = graph ? element(doc,'nav') : doc.importNode(source,true);
    tabs.className = 'ami-quality-tabs' + (graph ? ' ami-graph-tabs' : '');
    let stack;
    if (graph) {
      const title = doc.importNode(source.ownerDocument.querySelector('.graph-header h1'),true);
      title.className = 'ami-graph-title';
      stack = doc.importNode(source.closest('details'),true);
      stack.className = 'ami-graph-navigation';
      stack.querySelector('.graph-choices').replaceWith(tabs);
      nav.after(title,stack);
      const size = () => stack.style.setProperty('--ami-graph-header-height',nav.offsetHeight+'px');
      new ResizeObserver(size).observe(nav);
      size();
    } else {
      stack = element(doc, 'div', 'ami-quality-stack');
      nav.before(stack);
      stack.append(nav,tabs);
    }
    const original = [...source.querySelectorAll(graph ? 'input[type=radio]' : 'button[data-t]')];
    if (graph) {
      tabs.setAttribute('role','tablist');
      tabs.setAttribute('aria-label','Vues du graphe');
      for (const input of original) {
        const button = element(doc,'button',null,input.labels[0].textContent);
        button.type = 'button';
        button.setAttribute('role','tab');
        tabs.append(button);
      }
    }
    const buttons = [...tabs.querySelectorAll('button')];
    const isSelected = item => graph ? item.checked : item.getAttribute('aria-selected') === 'true';
    function sync() {
      for (const [index, button] of buttons.entries()) {
        const active = isSelected(original[index]);
        button.setAttribute('aria-selected',String(active));
        button.tabIndex = active ? 0 : -1;
      }
    }
    function activate(index) {
      const button = original[index];
      if (isSelected(button)) return;
      select(graph ? button.getAttribute('aria-controls') : button.dataset.t, () => button.click());
      sync();
    }
    for (const [index, button] of buttons.entries()) {
      button.addEventListener('click', () => activate(index));
      button.addEventListener('keydown', event => {
        const direction = {ArrowLeft:-1,ArrowRight:1}[event.key];
        if (direction === undefined && !['Home','End'].includes(event.key)) return;
        event.preventDefault();
        const next = direction === undefined ? (event.key === 'Home' ? 0 : buttons.length-1)
          : (index + direction + buttons.length) % buttons.length;
        buttons[next].focus();
        activate(next);
      });
    }
    if (graph) source.addEventListener('change',sync);
    else new MutationObserver(sync).observe(source,{subtree:true,attributes:true,attributeFilter:['aria-selected']});
    sync();
    return {tabs:graph ? stack : tabs,original};
  }


  /* 17/12/2026 : dans un cadre qui prend la hauteur de son contenu, « vh » vaut la hauteur du cadre lui-meme.
     Une hauteur en vh fait alors grandir le cadre, qui fait grandir l'element, sans fin (Semiologie : 450 000 px noirs).
     On convertit toutes les hauteurs en vh/svh/dvh/lvh du document encadre en pixels de la fenetre qui l'accueille. */
  function fixViewportUnits(doc, win, host) {
    const VH = /(-?[0-9.]+)(?:s|d|l)?vh\b/g;
    const PROPS = ['height','min-height','max-height','block-size','min-block-size','max-block-size','top','bottom','flex-basis'];
    const hostHeight = () => Math.max(320, Math.min(host.innerHeight || 800, 1400));
    const convert = value => value.replace(VH, (_, n) => (Number.parseFloat(n) * hostHeight() / 100).toFixed(1) + 'px');
    const seen = new WeakSet();
    function rules(list) {
      for (const rule of list) {
        if (rule.cssRules) { try { rules(rule.cssRules); } catch (e) { /* regle externe */ } }
        const s = rule.style;
        if (!s) continue;
        for (const prop of PROPS) {
          const v = s.getPropertyValue(prop);
          if (v && /vh\b/.test(v)) s.setProperty(prop, convert(v), s.getPropertyPriority(prop));
        }
      }
    }
    function sheets() {
      for (const sheet of doc.styleSheets) {
        const owner = sheet.ownerNode;
        if (owner && seen.has(owner)) continue;
        try { rules(sheet.cssRules); if (owner) seen.add(owner); } catch (e) { /* feuille d'une autre origine */ }
      }
    }
    function inline(root) {
      for (const el of (root.querySelectorAll ? root.querySelectorAll('[style*="vh"]') : [])) {
        for (const prop of PROPS) {
          const v = el.style.getPropertyValue(prop);
          if (v && /vh\b/.test(v)) el.style.setProperty(prop, convert(v), el.style.getPropertyPriority(prop));
        }
      }
    }
    sheets(); inline(doc);
    let t = 0;
    new win.MutationObserver(list => {
      let again = false;
      for (const m of list) {
        if (m.type === 'attributes') { if (m.target.style && /vh\b/.test(m.target.getAttribute('style') || '')) inline(m.target.parentNode || doc); continue; }
        for (const n of m.addedNodes) { if (n.nodeType === 1) { if (n.matches('style,link')) again = true; else inline(n.parentNode || doc); } }
      }
      if (again) { clearTimeout(t); t = setTimeout(sheets, 30); }
    }).observe(doc.documentElement, {subtree:true, childList:true, attributes:true, attributeFilter:['style']});
  }
  function connect(frame, chrome, config) {
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    if (!doc?.body) return false;
    const host = frame.ownerDocument.defaultView;
    const body = doc.body;
    /* la barre de l'annexe peut avoir ete retiree (page qui porte deja la barre commune) : la racine se lit alors depuis le cadre */
    const hostRoot = chrome.nav.closest('[data-ami-annex-chrome]') || frame.closest('[data-ami-annex-chrome]') || frame.parentElement || frame.ownerDocument.body;
    const rawRect = win.Element.prototype.getBoundingClientRect;
    const nativeInto = win.Element.prototype.scrollIntoView;
    const nativeScroll = win.scrollTo.bind(win);
    let scheduled = false;
    let lastHeight = 0;
    let ready = false;
    let innerOffset = 0;
    style(doc, 'ami-annex-frame-flow', 'html,body{height:auto!important;min-height:0!important}html{overflow-y:hidden!important}body{overflow-x:clip}');
    fixViewportUnits(doc, win, host);
    enhance(doc,config);
    if (ownFooter(doc)) chrome.footer.remove();
    if (commonNav(doc)) dropCharteNav(chrome);

    function offset() {
      // When the volume brings its own navbar, the charte bar is gone: dock under the Webnode header.
      const line = chrome.nav.isConnected ? chrome.nav.getBoundingClientRect().bottom : inset(frame.ownerDocument,chrome.nav);
      return Math.max(0,line - frame.getBoundingClientRect().top);
    }

    function height() {
      if (doc.fullscreenElement) return;
      let measured = rawRect.call(body).height;
      for (const node of body.children) {
        if (node.matches('style,script,link,template')) continue;
        const computed = win.getComputedStyle(node);
        if (computed.display !== 'none' && !['fixed','absolute'].includes(computed.position)) {
          const box = rawRect.call(node);
          measured = Math.max(measured, box.bottom + (Number.parseFloat(computed.marginBottom) || 0));
        }
      }
      measured = Math.max(260, Math.ceil(measured + (Number.parseFloat(win.getComputedStyle(body).marginBottom) || 0)));
      if (Math.abs(measured-lastHeight) > 1) {
        frame.style.height = measured+'px';
        lastHeight = measured;
      }
    }

    const quality = config.slug === 'ami-controle-qualite' && doc.querySelector('nav.tabs');
    const graph = config.slug === 'ami-graphe' && doc.querySelector('.graph-choices');
    const viewPositions = new Map();
    const viewBar = (quality || graph) && viewTabs(frame,chrome.nav,quality || graph,(slug, activate) => {
      const panel = doc.getElementById(slug);
      const previousId = graph?.querySelector?.('input:checked')?.getAttribute('aria-controls');
      const previous = graph ? doc.getElementById(previousId) : doc.querySelector('main > section:not([hidden])');
      if (!panel) return;
      if (previous) {
        const bounds = rawRect.call(previous);
        const top = frame.getBoundingClientRect().top + bounds.top;
        const dock = headerHeight() + viewBar.tabs.offsetHeight + 8;
        viewPositions.set(previous.id,Math.min(Math.max(0,bounds.height-48),Math.max(0,dock-top)));
      }
      activate();
      if (quality) host.history.replaceState(null,'','#'+slug);
      innerOffset = viewBar.tabs.offsetHeight;
      to(panel,{behavior:'instant',depth:viewPositions.get(slug) ?? 0});
      schedule();
    },Boolean(graph));
    const sticky = !viewBar && stickySelectors[config.slug];
    const fixed = fixedSelectors[config.slug];
    if (sticky) {
      // Changer d'onglet sans saut : le nouveau panneau apparait en fondu, et si la barre etait collee,
      // la page Webnode se recale pour que le panneau commence juste sous la barre.
      style(doc, 'ami-annex-onglet-doux', '[role=tabpanel]:not([hidden]),.treatise-panel:not([hidden]),.dl-panneau:not([hidden]),main.onglet:not([hidden]){animation:amiOngletDoux .28s ease-out}@keyframes amiOngletDoux{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){[role=tabpanel],.treatise-panel,.dl-panneau,main.onglet{animation:none!important}}');
      doc.addEventListener('click', (event) => {
        const bar = event.target.closest?.(sticky);
        if (!bar || !event.target.closest('[role="tab"],a,button')) return;
        const dock = headerHeight();
        const stuck = frame.getBoundingClientRect().top + rawRect.call(bar).top <= dock + 2;
        if (!stuck) return;
        host.requestAnimationFrame(() => host.requestAnimationFrame(() => {
          height(); place();
          const mark = bar.previousElementSibling;
          if (!mark) return;
          const natural = frame.getBoundingClientRect().top + rawRect.call(mark).bottom;
          const surface = scrollSurface(hostRoot);
          (surface || host).scrollTo({top:Math.max(0,(surface?.scrollTop ?? host.scrollY) + natural - dock),behavior:'instant'});
        }));
      }, true);
    }
    const rememberedFixed = new WeakMap();
    function place() {
      let top = offset();
      innerOffset = 0;
      if (viewBar) innerOffset = viewBar.tabs.offsetHeight;
      if (sticky) for (const bar of doc.querySelectorAll(sticky)) {
        if (!bar.getClientRects().length) continue;
        bar.style.setProperty('top',top+'px','important');
        const rect = rawRect.call(bar);
        if (rect.top <= top + 1) {
          top += rect.height;
          innerOffset += rect.height;
        }
      }
      if (fixed) {
        const bottom = Math.min(lastHeight, Math.max(0, host.innerHeight - frame.getBoundingClientRect().top));
        for (const control of doc.querySelectorAll(fixed)) {
          if (!control.getClientRects().length || win.getComputedStyle(control).position !== 'fixed') continue;
          const computed = win.getComputedStyle(control);
          let align = rememberedFixed.get(control);
          if (!align) {
            const side = computed.bottom !== 'auto' ? 'bottom' : 'top';
            align = {side, pad:Number.parseFloat(computed[side]) || 0};
            rememberedFixed.set(control,align);
          }
          const value = align.side === 'bottom' ? Math.max(0,lastHeight-bottom)+align.pad : Math.min(top,lastHeight)+align.pad;
          control.style.setProperty(align.side, value+'px','important');
        }
      }
    }

    function schedule() {
      if (scheduled) return;
      scheduled = true;
      host.requestAnimationFrame(() => {
        scheduled = false;
        height();
        place();
      });
    }

    function headerHeight() {
      return (scrollSurface(hostRoot) ? 0 : inset(frame.ownerDocument,chrome.nav)) + chrome.nav.offsetHeight;
    }

    function to(target, options={}) {
      if (!target || !target.isConnected) return;
      reveal(target);
      height();
      const bound = rawRect.call(target);
      const top = frame.getBoundingClientRect().top + bound.top;
      const pad = headerHeight() + innerOffset + 8;
      if (options.block === 'nearest' && top >= pad && top+bound.height <= host.innerHeight) return;
      const shift = options.block === 'center' ? Math.max(0, (host.innerHeight-pad-bound.height)/2) : 0;
      const depth = Math.min(options.depth ?? 0,Math.max(0,bound.height-48));
      const surface = scrollSurface(hostRoot);
      (surface || host).scrollTo({
        top:Math.max(0,(surface?.scrollTop ?? host.scrollY)+top-pad-shift+depth),
        behavior:options.behavior || 'auto',
      });
    }

    // Preserve internal jump logic while the outer Webnode page owns vertical scrolling.
    win.Element.prototype.scrollIntoView = function (options) {
      if (doc.fullscreenElement) return nativeInto.call(this,options);
      for (let ancestor = this.parentElement; ancestor && ancestor !== body; ancestor = ancestor.parentElement) {
        const scrollable = ancestor.scrollHeight > ancestor.clientHeight + 2 &&
          /auto|scroll/.test(win.getComputedStyle(ancestor).overflowY);
        if (scrollable) return nativeInto.call(this,options);
      }
      return to(this,typeof options === 'object' ? options : {});
    };
    win.scrollTo = function (x, y) {
      if (doc.fullscreenElement) return nativeScroll(x,y);
      const target = typeof x === 'object' ? x.top : y;
      const surface = scrollSurface(hostRoot);
      (surface || host).scrollTo({
        top:Math.max(0,(surface?.scrollTop ?? host.scrollY) + frame.getBoundingClientRect().top + (target || 0) - headerHeight()),
        behavior:typeof x === 'object' ? x.behavior || 'auto' : 'auto',
      });
    };
    function targetByHash(hash) {
      if (!hash || hash === '#') return null;
      try { return doc.getElementById(decodeURIComponent(hash.slice(1))); } catch { return null; }
    }
    function moveHash(hash) {
      const target = targetByHash(hash);
      if (!target) return;
      if (quality) {
        const panel = target.closest('main > section');
        if (panel?.hidden) viewBar.original.find(button => button.dataset.t === panel.id)?.click();
      }
      reveal(target,true);
      to(target,{behavior:'instant'});
      // The site menu may switch to its fixed height after the initial jump.
      const jumpedY = host.scrollY;
      host.setTimeout(() => {
        if (host.location.hash !== hash || Math.abs(host.scrollY-jumpedY) > 8) return;
        const top = frame.getBoundingClientRect().top + rawRect.call(target).top;
        const min = headerHeight() + innerOffset + 8;
        if (top >= min-160 && top < min-2) to(target,{behavior:'instant'});
      },220);
    }
    doc.addEventListener('click', event => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
      const a = event.target.closest?.('a[href]');
      if (!a || a.hasAttribute('download')) return;
      const href = a.getAttribute('href');
      if (href.startsWith('#')) {
        const target = targetByHash(href);
        if (!target) return;
        event.preventDefault();
        if (host.location.hash !== href) host.history.pushState(null,'',href);
        moveHash(href);
        return;
      }
      // Keep explicit new-tab links and downloads, and pass normal clicks to the site.
      if (!event.isTrusted || (a.target && !['_top','_parent','_self'].includes(a.target))) return;
      const url = new URL(a.href);
      if (!/^https?:$/.test(url.protocol)) return;
      event.preventDefault();
      host.location.assign(url.href);
    });
    host.addEventListener('hashchange', () => moveHash(host.location.hash));
    host.addEventListener('popstate', () => moveHash(host.location.hash));
    host.addEventListener('scroll', schedule, {passive:true});
    hostRoot.addEventListener('scroll',schedule,{passive:true});
    host.addEventListener('resize', schedule, {passive:true});
    win.addEventListener('scroll', () => {
      if (!ready || doc.fullscreenElement || !win.scrollY) return;
      const y = win.scrollY;
      nativeScroll({top:0,left:0,behavior:'instant'});
      (scrollSurface(hostRoot)||host).scrollBy({top:y,behavior:'instant'});
    },{passive:true});
    new win.ResizeObserver(schedule).observe(body);
    doc.addEventListener('toggle',schedule,true);
    if (graph) {
      viewBar.tabs.addEventListener('toggle',schedule);
      viewBar.tabs.addEventListener('click', event => {
        const hash = event.target.closest?.('a[href^="#"]')?.getAttribute('href');
        if (!targetByHash(hash) || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
        event.preventDefault();
        if (host.location.hash !== hash) host.history.pushState(null,'',hash);
        moveHash(hash);
      });
    }
    doc.addEventListener('load',schedule,true);
    doc.fonts?.ready.then(schedule);
    ready = true;
    height();
    place();
    moveHash(host.location.hash);
    return true;
  }

  if (standaloneData) {
    const {slug,label} = standaloneData;
    if (slug && label && !document.querySelector('.ami-annex-bar')) {
      const chrome = mount(document.body,{slug,label,embedded:false});
      enhance(document,{slug,embedded:false});
      const openHash = () => {
        if (!location.hash) return;
        let target;
        try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
        if (target) {
          reveal(target,true);
          target.style.scrollMarginTop = chrome.nav.offsetHeight+8+'px';
          target.scrollIntoView();
        }
      };
      addEventListener('hashchange',openHash);
      addEventListener('load',openHash,{once:true});
    }
  }
  globalThis.AmiAnnexShell = {mount,enhance,connect};
})();
