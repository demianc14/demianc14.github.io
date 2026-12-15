// Portafolio V2 · Demian Cruz. Pinta proyectos, curso y certificados desde data/*.json.
'use strict';

const SITE_URL = 'https://demianc14.github.io/';
const IMG = 'assets/img/';

/* ---------- utilidades ---------- */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}
const ext = (href, text, cls = 'btn btn-outline btn-small') =>
  el('a', { href, class: cls, target: '_blank', rel: 'noopener noreferrer' }, text);
const tags = (list, extra) => el('div', { class: 'tag-list' }, extra, list.map((t) => el('span', { class: 'tag' }, t)));

async function loadJSON(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

/* ---------- capturas y lightbox (plantilla) ---------- */
function shotButton({ thumb, full, alt, caption, w, h, tall, still }) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const src = still && reduce ? still : thumb;
  const img = el('img', { src, alt, loading: 'lazy', decoding: 'async', width: w || 640, height: h || 400 });
  const btn = el('button', { type: 'button', class: `screenshot${tall ? ' tall' : ''}`, 'data-full': still && reduce ? still : full, 'data-caption': caption || alt },
    img, caption ? el('span', { class: 'cap' }, caption) : null);
  btn.setAttribute('aria-label', `Enlarge: ${caption || alt}`);
  return btn;
}
function courseShot(s) {
  return shotButton({ thumb: `${IMG}${s.img}-thumb.webp`, full: `${IMG}${s.img}.webp`, alt: s.alt, caption: s.caption, w: 640, h: 360 });
}
function initLightbox() {
  const dlg = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const cap = document.getElementById('lightboxCap');
  const count = document.getElementById('lightboxCount');
  const prev = document.getElementById('lightboxPrev');
  const next = document.getElementById('lightboxNext');
  let group = [];
  let index = 0;
  const show = (i) => {
    index = (i + group.length) % group.length;
    const btn = group[index];
    img.src = btn.dataset.full;
    img.alt = btn.dataset.alt || btn.querySelector('img')?.alt || '';
    cap.textContent = btn.dataset.caption || '';
    const many = group.length > 1;
    count.textContent = many ? `${index + 1} / ${group.length}` : '';
    prev.hidden = !many;
    next.hidden = !many;
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.screenshot');
    if (!btn) return;
    // Grupo = capturas del mismo informe o proyecto.
    const scope = btn.closest('.screenshots, .media-grid') || btn.parentElement;
    group = [...scope.querySelectorAll('.screenshot')];
    show(group.indexOf(btn));
    dlg.showModal();
  });
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  dlg.addEventListener('keydown', (e) => {
    if (group.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });
  document.getElementById('lightboxClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.tagName === 'FIGURE') dlg.close(); });
  // Al cerrar, el foco vuelve a la última captura vista.
  dlg.addEventListener('close', () => { img.src = 'data:,'; const back = group[index]; requestAnimationFrame(() => back?.focus()); });
}

/* ---------- carrusel (scroll-snap, botones y teclado; sin autoplay) ---------- */
const pad2 = (n) => String(n).padStart(2, '0');
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function carousel(root, { id, title, logo, label, cards }) {
  const track = el('ol', { class: 'carousel-track', id: `${id}-track` }, cards.map((c, i) => {
    c.setAttribute('aria-label', `${i + 1} of ${cards.length}`);
    return el('li', { class: 'carousel-slide' }, c);
  }));
  const count = el('span', { class: 'carousel-count', 'aria-live': 'polite' }, `01 / ${pad2(cards.length)}`);
  const arrow = (dir) => {
    const b = el('button', { type: 'button', class: 'carousel-btn', 'aria-controls': track.id, 'aria-label': `${dir < 0 ? 'Previous' : 'Next'}: ${title}` });
    b.innerHTML = `<svg width="20" height="20" aria-hidden="true"><use href="assets/logos/icons.svg#i-chevron-${dir < 0 ? 'left' : 'right'}"/></svg>`;
    b.addEventListener('click', () => go(dir));
    return b;
  };
  const prev = arrow(-1);
  const next = arrow(1);
  const viewport = el('div', { class: 'carousel', role: 'region', 'aria-roledescription': 'carousel', 'aria-label': label || title, tabindex: '0' }, track);
  const step = () => { const s = track.children[0]; return s ? s.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : 1; };
  const current = () => Math.round(viewport.scrollLeft / step());
  const go = (dir) => viewport.scrollBy({ left: dir * step(), behavior: reduceMotion() ? 'auto' : 'smooth' });
  const update = () => {
    const i = Math.min(current(), cards.length - 1);
    count.textContent = `${pad2(i + 1)} / ${pad2(cards.length)}`;
    prev.disabled = viewport.scrollLeft < 4;
    next.disabled = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 4;
  };
  viewport.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);
  viewport.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  root.replaceChildren(
    el('div', { class: 'group-head' },
      el('div', { class: 'group-title' }, logoMark({ ...logo, name: title, size: 32 }), el('h3', {}, title), el('span', { class: 'group-n' }, `${cards.length}`)),
      el('div', { class: 'carousel-controls' }, count, prev, next)),
    viewport);
  requestAnimationFrame(update);
}

/* ---------- tarjeta "pantalla" y diálogo de detalle ---------- */
function screenCard({ n, logo, title, course, line, tags: tagList, media, actions, onDetail }) {
  const detailBtn = el('button', { type: 'button', class: 'btn btn-outline btn-small' }, 'Details');
  detailBtn.addEventListener('click', () => onDetail(detailBtn));
  // La imagen también abre el detalle con el ratón; con teclado se usa el botón "Details".
  const mediaBox = el('div', { class: 'screen-media' }, media,
    el('span', { class: 'screen-n', 'aria-hidden': 'true' }, pad2(n)),
    el('span', { class: 'screen-hint', 'aria-hidden': 'true' }, 'Open details'));
  mediaBox.addEventListener('click', () => onDetail(detailBtn));
  return el('article', { class: 'screen-card' },
    mediaBox,
    el('div', { class: 'screen-body' },
      el('div', { class: 'screen-top' }, logo, el('h4', {}, title)),
      course ? el('p', { class: 'screen-course' }, course) : null,
      line ? el('p', { class: 'screen-line' }, line) : null,
      tagList && tagList.length ? el('div', { class: 'tag-list' }, tagList.map((t) => el('span', { class: 'tag' }, t))) : null,
      el('div', { class: 'screen-actions' }, detailBtn, actions)));
}
function cardMedia(src, alt, w, h) {
  return el('img', { src, alt, loading: 'lazy', decoding: 'async', width: w || 640, height: h || 400 });
}
function openDetail(content, opener) {
  const dlg = document.getElementById('detail');
  document.getElementById('detailBody').replaceChildren(content);
  dlg.showModal();
  dlg.querySelector('.detail-panel').scrollTop = 0;
  dlg.addEventListener('close', () => requestAnimationFrame(() => opener?.focus()), { once: true });
}
function initDetail() {
  const dlg = document.getElementById('detail');
  document.getElementById('detailClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
const ciBadge = (p) => p.ci ? el('a', { href: p.ci, class: 'ci-badge', target: '_blank', rel: 'noopener noreferrer' },
  el('img', { src: `${p.ci}/badge.svg`, alt: `CI status for ${p.title} (live from GitHub Actions)`, width: 90, height: 20, loading: 'lazy' })) : null;

/* ---------- proyectos personales ---------- */
function projectDetail(p) {
  const row = (label, value, cls) => el('div', { class: `pcard-row${cls ? ` ${cls}` : ''}` }, el('dt', {}, label), el('dd', {}, value));
  return el('article', { class: 'detail-content' },
    el('div', { class: 'detail-head' }, logoMark({ ...p, name: p.title, size: 36 }), el('h3', { id: 'detailTitle' }, p.title)),
    el('p', { class: 'tagline' }, p.tagline),
    tags(p.stack),
    el('dl', { class: 'pcard-ledger' },
      row('Problem', p.problem),
      row('How it’s verified', p.verified),
      row('Honest result', p.result, 'result'),
      row('Limitation', p.limitation)),
    el('p', { class: 'ai-note' }, p.ai_note),
    el('div', { class: 'media-grid' },
      p.media.map((m) => shotButton({ thumb: m.src, full: m.src, still: m.still, alt: m.alt, caption: m.caption, w: m.w, h: m.h, tall: m.h > m.w * 1.3 }))),
    el('div', { class: 'links' },
      p.live ? ext(p.live, 'Live', 'btn btn-primary btn-small') : null,
      ext(p.repo, 'Repository'), ciBadge(p)));
}
function renderProjects(projects) {
  const root = document.getElementById('personal-projects');
  if (!root) return;
  const cards = projects.map((p, i) => {
    const m = p.media[0];
    const reduce = reduceMotion();
    return screenCard({
      n: i + 1,
      logo: logoMark({ ...p, name: p.title, size: 28, cls: 'logo-mark small' }),
      title: p.title,
      line: p.tagline,
      media: cardMedia(m.still && reduce ? m.still : m.src, m.alt, m.w, m.h),
      actions: [p.live ? ext(p.live, 'Live', 'btn btn-primary btn-small') : null, ext(p.repo, 'Repository'), ciBadge(p)],
      onDetail: (opener) => openDetail(projectDetail(p), opener),
    });
  });
  carousel(root, { id: 'personal', title: 'Personal Projects', logo: { logo: 'github.svg' }, cards });
}

/* ---------- proyectos del curso IIN 2002 (Power BI y Excel) ---------- */
function publishNote(cw, interactive) {
  return interactive
    ? el('p', { class: 'publish-note' }, el('strong', {}, 'Publish to Web'), cw.publish_note)
    : el('p', { class: 'publish-note blocked' }, el('strong', {}, 'Interactive version'), cw.blocked_note);
}
const excelViewer = (item) => `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(SITE_URL + item.xlsx)}`;
function courseActions(item, kind, small) {
  const sz = small ? ' btn-small' : '';
  if (kind === 'excel') {
    return [ext(excelViewer(item), 'View Excel file', `btn btn-primary${sz}`),
      el('a', { href: item.xlsx, class: `btn btn-outline${sz}`, download: true }, 'Download .xlsx')];
  }
  return [item.interactive ? ext(item.interactive, small ? 'Interactive' : 'View interactive dashboard', `btn btn-primary${sz}`) : null,
    item.pbix ? el('a', { href: item.pbix, class: `btn btn-outline${sz}`, download: true }, 'Download .pbix') : null];
}
function courseDetail(item, kind, cw) {
  return el('article', { class: 'detail-content' },
    el('div', { class: 'detail-head' },
      kind === 'excel' ? logoMark({ logo: 'excel.webp', name: 'Excel', size: 36 }) : logoMark({ logo: 'powerbi.svg', name: 'Power BI', size: 36 }),
      el('h3', { id: 'detailTitle' }, item.title)),
    el('p', { class: 'screen-course' }, item.course_line),
    tags(item.tags),
    el('p', { class: 'es', lang: 'es' }, item.es),
    item.group ? el('p', { class: 'group-note' }, item.group) : null,
    el('p', { class: 'project-desc' }, item.description),
    el('ul', { class: 'project-insights' }, item.insights.map((t) => el('li', {}, t))),
    el('div', { class: 'screenshots' }, item.shots.map(courseShot)),
    el('div', { class: 'project-actions' }, courseActions(item, kind, false),
      !item.pbix && item.pbix_note ? el('span', { class: 'publish-note blocked inline' }, item.pbix_note) : null),
    kind === 'excel'
      ? el('p', { class: 'publish-note' }, el('strong', {}, 'Excel'), 'The viewer is Microsoft’s Office Online, which opens the file hosted on this site. Coursework file, no macros.')
      : publishNote(cw, item.interactive));
}
function renderCourse(cw) {
  const groups = [
    { id: 'powerbi', root: 'powerbi-projects', title: 'Power BI Projects', logo: { logo: 'powerbi.svg' }, items: cw.powerbi, kind: 'pbi' },
    { id: 'excel', root: 'excel-projects', title: 'Excel Projects', logo: { logo: 'excel.webp' }, items: cw.excel, kind: 'excel' },
  ];
  for (const g of groups) {
    const root = document.getElementById(g.root);
    if (!root) continue;
    const cards = g.items.map((item, i) => {
      const s = item.shots[0];
      const [company, name] = item.title.includes(' – ') ? item.title.split(' – ') : ['', item.title];
      return screenCard({
        n: i + 1,
        logo: g.kind === 'excel' ? logoMark({ logo: 'excel.webp', name: 'Excel', size: 28, cls: 'logo-mark small' }) : logoMark({ logo: 'powerbi.svg', name: 'Power BI', size: 28, cls: 'logo-mark small' }),
        title: name,
        line: [company, item.group ? 'Group project (Group 8)' : null].filter(Boolean).join(' · '),
        course: item.course_line,
        media: cardMedia(`${IMG}${s.img}-thumb.webp`, s.alt, 640, 360),
        actions: courseActions(item, g.kind, true),
        onDetail: (opener) => openDetail(courseDetail(item, g.kind, cw), opener),
      });
    });
    carousel(root, { id: g.id, title: g.title, logo: g.logo, cards });
  }
}

/* ---------- logos ---------- */
const LOGO = 'assets/logos/';
// Logo de marca (archivo local), icono genérico del sprite o monograma de texto.
function logoMark({ logo, icon, monogram, name, size = 40, cls = 'logo-mark', wide }) {
  if (logo) return el('span', { class: wide ? `${cls} is-wide` : cls }, el('img', { src: LOGO + logo, alt: '', width: size, height: size, loading: 'lazy', decoding: 'async' }));
  if (icon) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', size); svg.setAttribute('height', size);
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `${LOGO}icons.svg#i-${icon}`);
    svg.append(use);
    return el('span', { class: `${cls} is-icon` }, svg);
  }
  return el('span', { class: `${cls} is-monogram`, 'aria-hidden': 'true', title: name }, monogram || name.slice(0, 2));
}

/* ---------- habilidades ---------- */
function renderSkills(data) {
  const grid = document.getElementById('toolGrid');
  const more = document.getElementById('toolMore');
  if (!grid || !more) return;
  grid.replaceChildren(...data.cards.map((c) => el('article', { class: 'tool-card' },
    logoMark({ ...c, size: 40 }),
    el('h3', {}, c.name),
    c.extra ? el('p', { class: 'tool-extra' }, c.extra) : null,
    el('p', { class: 'tool-use' }, c.use))));
  more.replaceChildren(
    el('h3', { class: 'visually-hidden' }, 'Other tools'),
    el('ul', { class: 'chip-list', 'aria-label': 'Other tools' }, data.chips.map((t) => el('li', { class: 'chip' }, t))),
    el('p', { class: 'tool-also' }, el('strong', {}, 'Also used, with AI assistance: '), data.also_used));
}

/* ---------- certificados ---------- */
const issuerLogo = (issuer) => ({
  DataCamp: { logo: 'datacamp.svg' },
  'IBM · Coursera': { logo: 'coursera.svg' },
  'Google · Coursera': { logo: 'google.webp' },
  Google: { logo: 'google.webp' },
})[issuer] || { monogram: issuer.slice(0, 2) };
const TOPICS = [
  { topic: 'Power BI & Excel', logo: { logo: 'powerbi.svg' } },
  { topic: 'Docker & Kubernetes', logo: { logo: 'docker.svg' } },
  { topic: 'Git & GitHub', logo: { logo: 'git.svg' } },
  { topic: 'AI', logo: { logo: 'claude.svg' } },
];
// Escaneo del certificado (sin URL pública): se abre en el lightbox.
function certView(c) {
  const btn = el('button', { type: 'button', class: 'screenshot verify cert-view', 'data-full': `assets/certs/${c.image}`, 'data-alt': c.image_alt, 'data-caption': c.image_caption }, 'View certificate');
  btn.setAttribute('aria-label', `View certificate: ${c.name}`);
  return btn;
}
function renderCerts(data) {
  const featured = document.getElementById('certFeatured');
  const groups = document.getElementById('certGroups');
  if (!featured || !groups) return;
  const certs = data.certificates;
  const verify = (c) => c.url
    ? el('a', { href: c.url, target: '_blank', rel: 'noopener noreferrer', class: 'verify' }, 'Verify credential',
      el('span', { class: 'visually-hidden' }, `: ${c.name} (opens in a new tab)`))
    : c.image ? certView(c) : el('span', { class: 'no-verify' }, 'No public verification link');
  featured.querySelector('noscript')?.remove();
  featured.append(...certs.filter((c) => c.featured).map((c) => el('article', { class: 'cert-card' },
    el('div', { class: 'cert-issuer' },
      logoMark({ logo: c.logo, monogram: c.monogram, name: c.issuer, size: 36 }),
      c.topic_logo ? logoMark({ logo: c.topic_logo, name: '', size: 24, cls: 'logo-mark topic' }) : null,
      el('span', {}, c.issuer)),
    el('p', { class: 'kind' }, c.kind),
    el('h4', {}, c.name),
    el('p', { class: 'meta' }, c.display_date),
    c.note ? el('p', { class: 'note' }, c.note) : null,
    verify(c))));
  groups.replaceChildren(...TOPICS.map(({ topic, logo }) => {
    const list = certs.filter((c) => c.topic === topic);
    return el('details', { class: 'course-dropdown' },
      el('summary', {}, logoMark({ ...logo, name: topic, size: 28, cls: 'logo-mark small' }), el('span', { class: 'topic' }, topic), el('span', { class: 'count' }, `${list.length}`)),
      el('ul', { class: 'course-list' }, list.map((c) => el('li', {},
        logoMark({ ...issuerLogo(c.issuer), name: c.issuer, size: 24, cls: 'logo-mark tiny' }),
        el('div', {},
          c.url ? el('a', { href: c.url, target: '_blank', rel: 'noopener noreferrer' }, c.name) : el('span', { class: 'name' }, c.name),
          el('span', { class: 'meta' }, `${c.issuer} · ${c.display_date}${c.url ? '' : ' · no verification link'}`))))));
  }));
}

/* ---------- brillo que sigue al cursor en las tarjetas ---------- */
function initSpotlight() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduceMotion()) return;
  const SEL = '.tool-card, .exp-card, .cert-card, .screen-card, .contact-card';
  let frame = 0, last = null;
  document.addEventListener('pointermove', (e) => {
    last = e;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const card = last.target.closest?.(SEL);
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${last.clientX - r.left}px`);
      card.style.setProperty('--my', `${last.clientY - r.top}px`);
    });
  }, { passive: true });
}

/* ---------- navegación ---------- */
function initNav() {
  const toggle = document.getElementById('menuToggle');
  const links = document.getElementById('navLinks');
  const setOpen = (open) => {
    links.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('open')) { setOpen(false); toggle.focus(); }
  });
  links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  window.matchMedia('(min-width: 721px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  // Sección actual en el menú (aria-current), sin animación.
  const navMap = new Map([...links.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navMap.forEach((a, id) => (id === en.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navMap.forEach((_, id) => { const sec = document.getElementById(id); if (sec) io.observe(sec); });
  }
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 20), { passive: true });
}

function showError(id, err) {
  const node = document.getElementById(id);
  if (node) node.replaceChildren(el('p', { class: 'noscript' }, 'This section could not be loaded. See ', el('a', { href: 'https://github.com/demianc14' }, 'my GitHub'), '.'));
  console.error(err);
}

document.addEventListener('DOMContentLoaded', async () => {
  initNav();
  initLightbox();
  initDetail();
  initSpotlight();
  try {
    const data = await loadJSON('data/projects.json');
    renderProjects(data.projects);
    renderCourse(data.coursework);
  } catch (err) { showError('personal-projects', err); showError('powerbi-projects', err); }
  try {
    renderSkills(await loadJSON('data/skills.json'));
  } catch (err) { showError('toolGrid', err); }
  try {
    renderCerts(await loadJSON('data/certs.json'));
  } catch (err) { showError('certFeatured', err); }
  // Si se entró con un ancla a una sección pintada por JS, volver a saltar a ella.
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
});
