// DealLedger app: hash routing and control wiring. Routes:
//   #/                              the board, best deals first
//   #/?q=&cat=&store=&min=&sort=    the board with filters applied
//   #/deal/<id>                     one deal, with its check on the record
// Filter changes rewrite the hash with history.replaceState so typing in
// the search box never loses focus; the grid re-renders in place.

const state = { q: '', cat: '', store: '', min: 0, sort: 'score', trueOnly: false };

const els = {
  app: document.getElementById('app'),
  controls: document.getElementById('controls'),
  q: document.getElementById('q'),
  cats: document.getElementById('cats'),
  store: document.getElementById('store'),
  min: document.getElementById('min'),
  sort: document.getElementById('sort'),
  trueOnly: document.getElementById('trueOnly'),
  count: document.getElementById('count'),
  clear: document.getElementById('clear'),
};

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const qIndex = raw.indexOf('?');
  const path = qIndex === -1 ? raw : raw.slice(0, qIndex);
  const params = new URLSearchParams(qIndex === -1 ? '' : raw.slice(qIndex + 1));
  return { path, params };
}

function stateFromParams(params) {
  state.q = params.get('q') || '';
  state.cat = params.get('cat') || '';
  state.store = params.get('store') || '';
  state.min = Number(params.get('min') || 0) || 0;
  state.sort = params.get('sort') || 'score';
  state.trueOnly = params.get('true') === '1';
}

function hashFromState() {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat) params.set('cat', state.cat);
  if (state.store) params.set('store', state.store);
  if (state.min) params.set('min', String(state.min));
  if (state.sort !== 'score') params.set('sort', state.sort);
  if (state.trueOnly) params.set('true', '1');
  const s = params.toString();
  return '#/' + (s ? '?' + s : '');
}

function syncControls() {
  els.q.value = state.q;
  els.store.value = state.store;
  els.min.value = String(state.min);
  els.sort.value = state.sort;
  els.trueOnly.checked = state.trueOnly;
  for (const chip of els.cats.querySelectorAll('.chip')) {
    chip.classList.toggle('active', chip.dataset.cat === state.cat);
  }
}

function renderBoard() {
  const filtered = sortDeals(
    filterDeals(window.DEALS, state),
    state.sort,
  );
  const filtersActive = Boolean(state.q || state.cat || state.store || state.min || state.trueOnly);
  els.app.innerHTML =
    statsHtml(window.DEALS) + (filtersActive ? viewSummaryHtml(filtered) : '') + boardHtml(filtered);
  els.count.textContent =
    filtered.length === window.DEALS.length
      ? 'Showing all ' + filtered.length + ' checked deals'
      : 'Showing ' + filtered.length + ' of ' + window.DEALS.length + ' checked deals';
  window.__shotReady = true;
}

function render() {
  const { path, params } = parseHash();
  const dealMatch = path.match(/^\/deal\/(.+)$/);
  if (dealMatch) {
    const deal = window.DEALS.find((d) => d.id === dealMatch[1]);
    els.controls.hidden = true;
    els.app.innerHTML = deal ? detailHtml(deal) : notFoundHtml(dealMatch[1]);
    window.scrollTo(0, 0);
  } else {
    els.controls.hidden = false;
    stateFromParams(params);
    syncControls();
    renderBoard();
  }
  window.__shotReady = true;
}

function applyState(replaceHash) {
  if (replaceHash) history.replaceState(null, '', hashFromState());
  renderBoard();
}

// Category chips: "All" plus one per category, built from the data so the
// filter can never drift from the deals on the board.
function buildChips() {
  const all = document.createElement('button');
  all.type = 'button';
  all.className = 'chip';
  all.dataset.cat = '';
  all.textContent = 'All';
  els.cats.appendChild(all);
  for (const cat of window.CATEGORIES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.cat = cat;
    b.textContent = cat;
    els.cats.appendChild(b);
  }
  els.cats.addEventListener('click', (ev) => {
    const chip = ev.target.closest('.chip');
    if (!chip) return;
    state.cat = chip.dataset.cat;
    applyState(true);
  });
}

function buildStoreOptions() {
  const stores = [...new Set(window.DEALS.map((d) => d.store))].sort();
  for (const s of stores) {
    const o = document.createElement('option');
    o.value = s;
    o.textContent = s;
    els.store.appendChild(o);
  }
}

buildChips();
buildStoreOptions();

els.q.addEventListener('input', () => {
  state.q = els.q.value.trim();
  applyState(true);
});
els.store.addEventListener('change', () => {
  state.store = els.store.value;
  applyState(true);
});
els.min.addEventListener('change', () => {
  state.min = Number(els.min.value) || 0;
  applyState(true);
});
els.sort.addEventListener('change', () => {
  state.sort = els.sort.value;
  applyState(true);
});
els.trueOnly.addEventListener('change', () => {
  state.trueOnly = els.trueOnly.checked;
  applyState(true);
});
els.clear.addEventListener('click', () => {
  state.q = '';
  state.cat = '';
  state.store = '';
  state.min = 0;
  state.sort = 'score';
  state.trueOnly = false;
  syncControls();
  applyState(true);
});

window.addEventListener('hashchange', render);
render();
