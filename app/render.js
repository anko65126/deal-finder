// DealLedger rendering: turns deal data into the board cards, the stats
// strip and the deal detail view. Pure string building — app.js owns the
// DOM and the routing.

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function verdictBadge(deal) {
  const v = verdictFor(deal);
  return '<span class="badge badge-' + v.key + '">' + v.label + '</span>';
}

function cardHtml(deal) {
  const pct = discountPct(deal);
  const save = dollarsSaved(deal);
  return (
    '<article class="card">' +
    '<div class="card-top"><span class="store-chip">' +
    esc(deal.store) +
    '</span>' +
    verdictBadge(deal) +
    '<span class="score-chip" title="Board score: discount, dollars saved and verdict combined">Score ' +
    dealScore(deal) +
    '</span></div>' +
    '<h3 class="card-name"><a href="#/deal/' +
    deal.id +
    '">' +
    esc(deal.name) +
    '</a></h3>' +
    '<p class="card-blurb">' +
    esc(deal.blurb) +
    '</p>' +
    '<div class="price-row"><span class="price">' +
    money(deal.price) +
    '</span><span class="was">' +
    money(deal.was) +
    '</span><span class="pct">−' +
    pct +
    '%</span></div>' +
    '<p class="save-line">You save ' +
    money(save) +
    ' · ' +
    esc(deal.category) +
    '</p>' +
    '<p class="meta-line">Checked ' +
    esc(deal.checked) +
    '<br>Price read at: ' +
    esc(deal.source) +
    '</p>' +
    '<div class="card-actions"><a class="btn btn-detail" href="#/deal/' +
    deal.id +
    '">Why this verdict?</a>' +
    '<a class="btn btn-store" href="' +
    esc(deal.url) +
    '" target="_blank" rel="noopener">See it at ' +
    esc(deal.store) +
    ' ↗</a></div>' +
    '</article>'
  );
}

function statsHtml(deals) {
  const s = boardStats(deals);
  return (
    '<section class="stats" aria-label="Board summary">' +
    '<div class="stat"><span class="stat-num">' +
    s.count +
    '</span><span class="stat-label">deals checked</span></div>' +
    '<div class="stat"><span class="stat-num">' +
    s.stores +
    '</span><span class="stat-label">stores</span></div>' +
    '<div class="stat"><span class="stat-num">' +
    s.trueCount +
    '</span><span class="stat-label">true deals</span></div>' +
    '<div class="stat"><span class="stat-num">' +
    s.biggest +
    '%</span><span class="stat-label">biggest cut</span></div>' +
    '<div class="stat"><span class="stat-num">' +
    money(s.totalSaved) +
    '</span><span class="stat-label">total savings on the board</span></div>' +
    '</section>'
  );
}

// A one-line summary of the currently filtered view, shown under the
// board-wide stats strip whenever filters are active: it answers "what am
// I looking at?" in the same terms the strip uses for the whole board.
function viewSummaryHtml(filtered) {
  if (filtered.length === 0) return '';
  const s = boardStats(filtered);
  return (
    '<p class="view-summary">In this view: biggest cut <strong>' +
    s.biggest +
    '%</strong> · total savings <strong>' +
    money(s.totalSaved) +
    '</strong> · <strong>' +
    s.trueCount +
    '</strong> true deal' +
    (s.trueCount === 1 ? '' : 's') +
    ' across <strong>' +
    s.stores +
    '</strong> store' +
    (s.stores === 1 ? '' : 's') +
    '.</p>'
  );
}

function boardHtml(deals) {  if (deals.length === 0) {
    return '<div class="empty"><h2>No deals match those filters</h2><p>Loosen the discount floor or clear the search — every deal on the board passed a price check, so nothing is hidden for any other reason.</p></div>';
  }
  return '<section class="grid">' + deals.map(cardHtml).join('') + '</section>';
}

function alsoSeenHtml(deal) {
  if (!deal.alsoSeen || deal.alsoSeen.length === 0) return '';
  const rows = deal.alsoSeen
    .map(
      (a) =>
        '<li><strong>' +
        esc(a.store) +
        '</strong> — ' +
        money(a.price) +
        ' <span class="via">(reported by ' +
        esc(a.via) +
        ' in the same sale)</span></li>',
    )
    .join('');
  return '<div class="also"><h3>Same product, other stores</h3><ul>' + rows + '</ul></div>';
}

function detailHtml(deal) {
  const pct = discountPct(deal);
  const save = dollarsSaved(deal);
  const v = verdictFor(deal);
  const facts = [
    ['Sale price', moneyExact(deal.price)],
    ['Usual price', moneyExact(deal.was)],
    ['You save', moneyExact(save) + ' (' + pct + '% off)'],
    ['Store', deal.store],
    ['Category', deal.category],
    ['Price read at', deal.source],
    ['Checked', deal.checked],
  ]
    .map((row) => '<div class="fact"><dt>' + esc(row[0]) + '</dt><dd>' + esc(row[1]) + '</dd></div>')
    .join('');
  const condition = deal.condition ? '<p class="condition">Good to know: ' + esc(deal.condition) + '</p>' : '';
  return (
    '<article class="detail">' +
    '<p class="back"><a href="#/">← Back to the board</a></p>' +
    '<div class="card-top"><span class="store-chip">' +
    esc(deal.store) +
    '</span>' +
    verdictBadge(deal) +
    '<span class="score-chip">Score ' +
    dealScore(deal) +
    '</span></div>' +
    '<h2 class="detail-name">' +
    esc(deal.name) +
    '</h2>' +
    '<p class="card-blurb">' +
    esc(deal.blurb) +
    '</p>' +
    '<div class="detail-main">' +
    '<div class="price-panel"><div class="price-row big"><span class="price">' +
    money(deal.price) +
    '</span><span class="was">' +
    money(deal.was) +
    '</span><span class="pct">−' +
    pct +
    '%</span></div>' +
    '<p class="save-line">You save ' +
    money(save) +
    ' against the usual price.</p>' +
    '<a class="btn btn-store btn-big" href="' +
    esc(deal.url) +
    '" target="_blank" rel="noopener">See it at ' +
    esc(deal.store) +
    ' ↗</a>' +
    condition +
    '</div>' +
    '<div class="verdict-panel verdict-' +
    v.key +
    '"><h3>Verdict: ' +
    v.label +
    '</h3><p>' +
    esc(deal.evidence) +
    '</p></div>' +
    '</div>' +
    alsoSeenHtml(deal) +
    '<h3 class="facts-title">The check, on the record</h3>' +
    '<dl class="facts">' +
    facts +
    '</dl>' +
    '</article>'
  );
}

function notFoundHtml(id) {
  return (
    '<div class="empty"><h2>No deal called \u201c' +
    esc(id) +
    '\u201d</h2><p>It may have sold out and been struck from the ledger. <a href="#/">Back to the board</a>.</p></div>'
  );
}
