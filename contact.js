/* Contact buttons for the header, footer and floating WhatsApp.
   Fill these in and every page updates. Until then a button leads to the audit form.
   PHONE: '+13365550123'   WHATSAPP: digits only with country code, '13365550123'
   BOOKING: a calendar link, for example from Google Calendar appointment schedules. */
(() => {
  const PHONE = '+18043051743';
  const WHATSAPP = '18043051743';
  const BOOKING = '';

  const audit = document.getElementById('audit') ? '#audit' : 'index.html#audit';
  const icon = {
    call: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.500-1.200A9 9 0 1 0 12 3zM9 8.500c0 3.500 3 6.500 6.500 6.500l.8-1.600-2.200-1.100-.9 1c-1.300-.5-2.500-1.700-3-3l1-.9-1.100-2.200z"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/></svg>'
  };
  const items = [
    ['call', 'Call us', PHONE && `tel:${PHONE}`],
    ['wa', 'WhatsApp', WHATSAPP && `https://wa.me/${WHATSAPP}`],
    ['book', 'Book a call', BOOKING]
  ];
  const make = ([key, label, url], cls) => {
    const a = document.createElement('a');
    a.className = `${cls} c-${key}`;
    a.href = url || audit;
    a.title = label;
    a.innerHTML = `${icon[key]}<span>${label}</span>`;
    if (url && url.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  };
  const group = cls => {
    const box = document.createElement('div');
    box.className = cls;
    items.forEach(i => box.append(make(i, 'cbtn')));
    return box;
  };

  const nav = document.querySelector('.nav-in');
  if (nav) nav.insertBefore(group('nav-contact'), nav.querySelector(':scope > .btn'));
  document.getElementById('links')?.append(group('menu-contact'));
})();

/* industries dropdown */
(() => {
  const drop = document.querySelector('.drop');
  if (!drop) return;
  const btn = drop.querySelector('button');
  const set = open => { drop.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', e => { e.stopPropagation(); set(!drop.classList.contains('open')); });
  document.addEventListener('click', e => { if (!drop.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
})();

/* computers usually cannot dial, so show the number; phones call straight away */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const box = document.createElement('dialog');
  box.className = 'call-box';
  box.innerHTML = `<button type="button" class="call-x" aria-label="Close">×</button><p>Call us</p><b>+1 (804) 305-1743</b>
    <div><button type="button" class="call-copy">Copy number</button><a href="https://wa.me/18043051743" target="_blank" rel="noopener">WhatsApp</a><a href="tel:+18043051743">Open calling app</a></div>`;
  document.body.append(box);
  document.addEventListener('click', e => {
    const call = e.target.closest('.c-call');
    if (call) { e.preventDefault(); box.showModal(); }
    else if (e.target === box || e.target.closest('.call-x')) box.close();
  });
  const copy = box.querySelector('.call-copy');
  copy.addEventListener('click', () => navigator.clipboard.writeText('+18043051743')
    .then(() => { copy.textContent = 'Copied ✓'; }, () => { copy.textContent = 'Select the number to copy'; }));
})();
