/* Addresses without "#": /about, /services and so on. Load after the other scripts. */
(() => {
  if (!location.protocol.startsWith('http')) return;   // opened as a file: keep normal links

  const root = new URL('.', document.currentScript.src).pathname;
  // section id on the page : word shown in the address
  const routes = { about: 'about', services: 'services', audit: 'free-audit', work: 'case-studies', faq: 'faq', industries: 'industries', areas: 'service-areas' };
  const idFor = path => Object.keys(routes).find(id => path === root + routes[id]);
  const isHome = () => !!document.getElementById('services') && !!document.getElementById('about');

  // what a link points to: { id, home } or null when it is not a section or home link
  const read = a => {
    const href = a.getAttribute('href') || '';
    const m = href.match(/^(index\.html)?(?:#([\w-]*))?$/);
    if (href && m && (m[1] || href.startsWith('#'))) return { id: m[2] || '', home: !!m[1] };
    return null;
  };

  const tidy = a => {
    const to = read(a);
    if (!to) return;
    let clean = null;
    if (routes[to.id]) clean = root + routes[to.id];
    else if (to.home && !to.id) clean = root;
    else if (to.id === 'top' && isHome()) clean = root;
    if (!clean) return;
    a.dataset.section = to.id;
    a.setAttribute('href', clean);
  };

  const show = (id, behavior) => {
    const el = id && id !== 'top' ? document.getElementById(id) : null;
    if (el) el.scrollIntoView({ behavior });
    else window.scrollTo({ top: 0, behavior });
  };

  document.querySelectorAll('a[href]').forEach(tidy);
  // links added later (chatbot answers)
  ['pointerover', 'focusin'].forEach(type => document.addEventListener(type, e => {
    const a = e.target.closest('a[href]');
    if (a) tidy(a);
  }));

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    tidy(a);
    const to = read(a);
    const id = to ? to.id : a.dataset.section;
    if (id === undefined) return;
    const here = id && id !== 'top' ? !!document.getElementById(id) : isHome() || (to && !to.home);
    if (!here) {
      // another page: go to the clean address
      if (to) { e.preventDefault(); location.href = root + (routes[id] || ''); }
      return;
    }
    e.preventDefault();
    if (routes[id]) history.pushState(null, '', root + routes[id] + location.search);
    else if (isHome()) history.pushState(null, '', root + location.search);
    show(id, 'smooth');
  });

  window.addEventListener('popstate', () => show(idFor(location.pathname), 'smooth'));

  // arriving on /about, or on an old /#about link
  const old = location.hash.slice(1);
  const start = old || idFor(location.pathname);
  if (old || location.pathname === root + 'index.html') {
    const path = routes[old] ? root + routes[old] : location.pathname.replace(/index\.html$/, '');
    history.replaceState(null, '', path + location.search);
  }
  if (start) {
    const go = () => show(start, 'instant');
    go();
    window.addEventListener('load', go);
  }
})();
