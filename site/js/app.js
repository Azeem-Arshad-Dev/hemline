/* Hemline: renders the pages from the list in data.js. No libraries, no build step. */

const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || id;
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const pad = (n) => String(n).padStart(2, '0');
const outfitUrl = (o) => `/outfit.html?id=${o.id}`;
const photo = (o, lazy = true) =>
  `<img src="/images/${o.id}.webp" alt="${esc(o.name)} outfit" width="1000" height="1500"${lazy ? ' loading="lazy"' : ''}>`;

function card(o) {
  return `<li class="card" data-cat="${o.category}">
    <a href="${outfitUrl(o)}">
      <div class="photo">${photo(o)}<span class="badge">${esc(catName(o.category))}</span></div>
      <div class="card__body">
        <h3>${esc(o.name)}</h3>
        <p>${esc(o.tagline)}</p>
      </div>
    </a>
  </li>`;
}

/* ---------- Home: showroom + lookbook ---------- */
function initHome() {
  const show = document.getElementById('showroom');
  const grid = document.getElementById('grid');
  if (!show || !grid) return;

  // Showroom: one outfit at a time, with previous / next.
  let i = 0;
  const frame = show.querySelector('.photo');
  const name = show.querySelector('[data-name]');
  const meta = show.querySelector('[data-meta]');
  const count = show.querySelector('[data-count]');
  const preload = (k) => { new Image().src = `/images/${OUTFITS[(k + OUTFITS.length) % OUTFITS.length].id}.webp`; };
  function render() {
    const o = OUTFITS[i];
    // Swap the photo only once the new one has loaded, so it never flashes empty.
    const img = new Image();
    img.onload = () => { if (OUTFITS[i] === o) frame.innerHTML = photo(o, false); };
    img.src = `/images/${o.id}.webp`;
    preload(i + 1); preload(i - 1);
    name.textContent = o.name;
    name.href = outfitUrl(o);
    meta.textContent = o.tagline;
    count.textContent = `${pad(i + 1)} / ${pad(OUTFITS.length)}`;
  }
  show.querySelectorAll('[data-step]').forEach((b) =>
    b.addEventListener('click', () => {
      i = (i + Number(b.dataset.step) + OUTFITS.length) % OUTFITS.length;
      render();
    }));
  render();

  // Lookbook: filter by category and search.
  const chips = document.getElementById('chips');
  const search = document.getElementById('search');
  const status = document.getElementById('status');
  let cat = 'all';
  chips.innerHTML = [{ id: 'all', name: 'All' }, ...CATEGORIES]
    .map((c) => `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === 'all'}">${esc(c.name)}</button>`)
    .join('');
  function filter() {
    const q = search.value.trim().toLowerCase();
    const list = OUTFITS.filter((o) =>
      (cat === 'all' || o.category === cat) &&
      (!q || `${o.name} ${o.tagline} ${catName(o.category)} ${o.pieces.join(' ')}`.toLowerCase().includes(q)));
    grid.innerHTML = list.map(card).join('');
    status.textContent = list.length
      ? `Showing ${list.length} of ${OUTFITS.length} outfits`
      : 'Nothing matches. Try another word or pick "All".';
  }
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    cat = b.dataset.cat;
    chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    filter();
  });
  search.addEventListener('input', filter);
  filter();
}

/* ---------- Outfit page: outfit.html?id=... ---------- */
function initOutfit() {
  const root = document.getElementById('outfit');
  if (!root) return;
  const id = new URLSearchParams(location.search).get('id');
  const idx = OUTFITS.findIndex((o) => o.id === id);
  if (idx < 0) {
    document.title = 'Not found | Hemline';
    root.innerHTML = `<div class="empty"><h1>We could not find that outfit.</h1>
      <p>It may have been renamed. Every look is in the lookbook.</p>
      <a class="btn" href="/#lookbook">Back to the lookbook</a></div>`;
    return;
  }
  const o = OUTFITS[idx];
  const prev = OUTFITS[(idx - 1 + OUTFITS.length) % OUTFITS.length];
  const next = OUTFITS[(idx + 1) % OUTFITS.length];
  document.title = `${o.name} | Hemline`;
  const dots = Array.from({ length: 5 }, (_, k) => `<span class="dot${k < o.formality ? ' on' : ''}"></span>`).join('');
  const li = (arr) => arr.map((x) => `<li>${esc(x)}</li>`).join('');
  root.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/#lookbook">Lookbook</a> / <span>${esc(o.name)}</span></nav>
    <div class="look">
      <figure class="photo photo--big">${photo(o, false)}
        <figcaption>Photo: <a href="https://unsplash.com/" rel="noopener">Unsplash</a></figcaption>
      </figure>
      <div class="look__text">
        <span class="cat">${esc(catName(o.category))}</span>
        <h1>${esc(o.name)}</h1>
        <p class="lede">${esc(o.tagline)}</p>
        <dl class="facts">
          <div><dt>Formality</dt><dd><span class="dots" role="img" aria-label="${o.formality} of 5">${dots}</span></dd></div>
          <div><dt>Seasons</dt><dd>${esc(o.seasons)}</dd></div>
        </dl>
        <p>${esc(o.intro)}</p>
        <h2>What's in the outfit</h2>
        <ul class="tags">${li(o.pieces)}</ul>
      </div>
    </div>
    <div class="panels">
      <section><h2>Where it comes from</h2><p>${esc(o.origin)}</p></section>
      <section><h2>Wear it to</h2><ul class="ticks">${li(o.wearTo)}</ul></section>
      <section><h2>Styling tips</h2><ul class="ticks">${li(o.tips)}</ul></section>
    </div>
    <nav class="pager" aria-label="More outfits">
      <a href="${outfitUrl(prev)}"><span>Previous</span>${esc(prev.name)}</a>
      <a href="${outfitUrl(next)}" class="next"><span>Next</span>${esc(next.name)}</a>
    </nav>`;
}

/* ---------- Shared: menu and theme ---------- */
function initChrome() {
  const menu = document.querySelector('.menu-btn');
  const nav = document.getElementById('site-nav');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
    });
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); }
    });
  }
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    const label = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      toggle.querySelector('.theme-label').textContent = dark ? 'Light' : 'Dark';
      toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    };
    toggle.addEventListener('click', () => {
      const dark = document.documentElement.dataset.theme !== 'dark';
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      try { localStorage.setItem('hemline-theme', dark ? 'dark' : 'light'); } catch (e) { /* private mode */ }
      label();
    });
    label();
  }
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
}

initChrome();
initHome();
initOutfit();
