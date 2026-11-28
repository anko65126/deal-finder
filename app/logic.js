// DealLedger logic: pure functions over the deal data — discount math, the
// verdict rule, the board score, filtering and sorting. No DOM in here, so
// the numbers a shopper sees all come from one auditable place.

// Discount percentage, computed from the two read prices and rounded the
// way stores round: to the nearest whole percent.
function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

function dollarsSaved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// The verdict rule, stated on the site and applied identically everywhere:
// 40%+ off, or a price a tracker called an all-time low, is a True deal;
// 20–39% is a Solid deal; under 20% is a Modest cut.
function verdictFor(deal) {
  const pct = discountPct(deal);
  if (deal.low || pct >= 40) return { key: 'true', label: 'True deal' };
  if (pct >= 20) return { key: 'solid', label: 'Solid deal' };
  return { key: 'modest', label: 'Modest cut' };
}

// Board score for the default "Best first" order: the discount percentage,
// plus up to 12 points for dollars saved (so a $450 saving outranks an
// $11 one at the same percentage), plus a verdict bonus.
function dealScore(deal) {
  const v = verdictFor(deal).key;
  const verdictBonus = v === 'true' ? 15 : v === 'solid' ? 6 : 0;
  return discountPct(deal) + Math.min(Math.round(dollarsSaved(deal) / 25), 12) + verdictBonus;
}

function money(n) {
  const rounded = Math.round(n * 100) / 100;
  const hasCents = Math.abs(rounded % 1) > 0.001;
  return (
    '$' +
    rounded.toLocaleString('en-US', {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

function moneyExact(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function matchesQuery(deal, q) {
  if (!q) return true;
  const hay = (deal.name + ' ' + deal.brand + ' ' + deal.store + ' ' + deal.category).toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

// filters: { q, cat, store, min (minimum discount %), trueOnly }
function filterDeals(deals, f) {
  return deals.filter((d) => {
    if (!matchesQuery(d, f.q)) return false;
    if (f.cat && d.category !== f.cat) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.min && discountPct(d) < f.min) return false;
    if (f.trueOnly && verdictFor(d).key !== 'true') return false;
    return true;
  });
}

function sortDeals(list, mode) {
  const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  const out = list.slice();
  if (mode === 'pct') out.sort((a, b) => discountPct(b) - discountPct(a) || dollarsSaved(b) - dollarsSaved(a) || byName(a, b));
  else if (mode === 'save') out.sort((a, b) => dollarsSaved(b) - dollarsSaved(a) || discountPct(b) - discountPct(a) || byName(a, b));
  else if (mode === 'priceAsc') out.sort((a, b) => a.price - b.price || byName(a, b));
  else if (mode === 'priceDesc') out.sort((a, b) => b.price - a.price || byName(a, b));
  else out.sort((a, b) => dealScore(b) - dealScore(a) || dollarsSaved(b) - dollarsSaved(a) || byName(a, b));
  return out;
}

function boardStats(deals) {
  const stores = new Set(deals.map((d) => d.store));
  const biggest = deals.reduce((m, d) => Math.max(m, discountPct(d)), 0);
  const totalSaved = deals.reduce((sum, d) => sum + dollarsSaved(d), 0);
  const trueCount = deals.filter((d) => verdictFor(d).key === 'true').length;
  return { count: deals.length, stores: stores.size, biggest, totalSaved, trueCount };
}
