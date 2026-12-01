/* Standalone replacement for the small part of the Claude dashboard runtime this page uses:
   dash.data / dash.calc / dash.draw / dash.onData / dash.params / dash.setParams.
   Data files are fetched from ./data on first use; the view (mode, county, …) lives in the URL hash so links can be shared. */
(function () {
  const COUNTIES = ['09007', '09020', '10002', '10004', '10005', '10007', '10008', '10009', '10010', '10013', '10014', '10015', '10016', '10017', '10018', '10020', '63000', '64000', '65000', '66000', '67000', '68000'];
  const SOURCES = {
    mayor: 'data/mayor.json', council: 'data/council.json', council_party: 'data/council_party.json', geo: 'data/geo.json',
    township: 'data/township.json', village: 'data/village.json', referendum: 'data/referendum.json',
    council_seats: 'data/council_seats.json', council_elected: 'data/council_elected.json'
  };
  COUNTIES.forEach((c) => { SOURCES['vil_' + c] = `data/vil/v_${c}.json`; });
  const DEFAULTS = { mode: 'mayor', county: '', town: '', dist: '', level: 'county', view: 'dist', vil: '' };

  const store = {}, calcs = {}, draws = {}, mounted = new WeakMap(), onDatas = [];
  let params = readHash();

  function readHash() {
    const q = new URLSearchParams(location.hash.slice(1));
    const p = Object.assign({}, DEFAULTS);
    for (const k of Object.keys(DEFAULTS)) if (q.has(k)) p[k] = q.get(k);
    return p;
  }
  function writeHash() {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== '' && v !== DEFAULTS[k]) q.set(k, v);
    const h = q.toString();
    history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
  }
  function load(id) {
    if (store[id]) return;
    store[id] = { status: 'loading', data: null };
    fetch(SOURCES[id]).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((j) => { store[id] = { status: 'ok', data: j && Array.isArray(j.rows) ? j.rows : j }; schedule(); })
      .catch(() => { store[id] = { status: 'error', data: null }; schedule(); });
  }
  function data(id) {
    const c = calcs[id];
    if (c) {
      const ins = c.inputs.map(data);
      if (ins.some((x) => x.status === 'error')) return { status: 'error', data: null };
      if (!ins.every((x) => x.status === 'ok')) return { status: 'loading', data: null };
      const arr = ins.map((x) => x.data);
      if (!c.cache || c.cacheIn.some((d, i) => d !== arr[i])) { c.cache = c.fn(...arr); c.cacheIn = arr; }
      return { status: 'ok', data: c.cache };
    }
    if (!SOURCES[id]) return { status: 'missing', data: null };
    load(id);
    return store[id];
  }
  let pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; render(); });
  }
  function render() {
    onDatas.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    document.querySelectorAll('[data-draw]').forEach((el) => {
      const fn = draws[el.dataset.draw];
      if (!fn) return;
      try {
        if (typeof fn === 'function') fn(el);
        else {
          if (!mounted.has(el)) { el.replaceChildren(); mounted.set(el, fn.mount(el)); }
          fn.update(el, mounted.get(el));
        }
      } catch (e) { console.error('draw', el.dataset.draw, e); }
    });
  }

  window.dash = {
    data,
    calc(id, o) { calcs[id] = o; },
    draw(name, fn) { draws[name] = fn; schedule(); },
    onData(fn) { onDatas.push(fn); schedule(); },
    params() { return Object.assign({}, params); },
    setParams(o) { params = Object.assign({}, params, o); writeHash(); schedule(); }
  };
  addEventListener('hashchange', () => { params = readHash(); schedule(); });
  let lastW = 0;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; schedule(); } });
  addEventListener('DOMContentLoaded', schedule);
})();
