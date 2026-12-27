/* Where audit requests go. Paste a form service URL (for example from Formspree) into FORM_ENDPOINT
   so leads arrive automatically. While it is empty, the form opens the visitor's email app instead. */
const FORM_ENDPOINT = '';
const LEAD_EMAIL = 'info@boostingschool.com';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* counters */
function count(el) {
  const end = +el.dataset.count, suffix = el.dataset.suffix || '', t0 = performance.now();
  const step = t => {
    const p = Math.min(Math.max((t - t0) / 1400, 0), 1);
    el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* reveal on scroll */
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  e.target.classList.add('in');
  if (!calm) $$('[data-count]', e.target).forEach(count);
}), { threshold: .15 });
$$('.reveal').forEach(el => io.observe(el));
if (!calm) $$('.stats-row [data-count]').forEach(count);

/* marquee needs a second copy to loop without a gap */
const belt = $('.belt-track');
belt.innerHTML += belt.innerHTML;

/* nav and mobile menu */
const nav = $('#nav'), burger = $('#burger'), links = $('#links');
const onScroll = () => nav.classList.toggle('solid', scrollY > 12 || links.classList.contains('open'));
addEventListener('scroll', onScroll, { passive: true });
onScroll();
const setMenu = open => { links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); onScroll(); };
burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

/* audit form */
const form = $('#audit'), msg = $('#formMsg');
const say = (text, bad) => { msg.textContent = text; msg.classList.toggle('bad', !!bad); };
form.addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#f-name'), email = $('#f-email');
  const badName = !name.value.trim(), badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  name.setAttribute('aria-invalid', badName);
  email.setAttribute('aria-invalid', badEmail);
  if (badName || badEmail) {
    say(badName ? 'Please add your name.' : 'Please enter a valid email address.', true);
    (badName ? name : email).focus();
    return;
  }
  const data = {
    name: name.value.trim(), email: email.value.trim(), website: $('#f-site').value.trim(),
    needs: $$('input[name=need]:checked', form).map(i => i.value).join(', ')
  };
  if (!FORM_ENDPOINT) {
    const body = `Name: ${data.name}\nEmail: ${data.email}\nWebsite: ${data.website || '-'}\nBoost: ${data.needs || '-'}`;
    location.href = `mailto:${LEAD_EMAIL}?subject=${encodeURIComponent('Free growth audit request')}&body=${encodeURIComponent(body)}`;
    say(`Almost there: press send in your email app. If nothing opened, write to ${LEAD_EMAIL}.`);
    return;
  }
  say('Sending…');
  try {
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    say('Received! We will be in touch about your audit.');
  } catch {
    say(`That didn't send. Please email ${LEAD_EMAIL} instead.`, true);
  }
});

/* service tabs */
const tabs = $$('.tablist button');
function pick(i, focus) {
  tabs.forEach((t, n) => {
    const on = n === i;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  if (focus) tabs[i].focus();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pick(i));
  t.addEventListener('keydown', e => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    pick((i + step + tabs.length) % tabs.length, true);
  });
});

/* design preview of the testimonials: open the page with ?preview */
if (new URLSearchParams(location.search).has('preview')) $('#voices').hidden = false;

/* testimonial slider: advances on its own, pauses on hover or keyboard focus */
const quotes = $('.quotes');
if (quotes) {
  const slide = dir => {
    const step = quotes.firstElementChild.offsetWidth + 22, end = quotes.scrollWidth - quotes.clientWidth;
    let to = quotes.scrollLeft + dir * step;
    if (to > end + 10) to = 0; else if (to < -10) to = end;
    quotes.scrollTo({ left: to, behavior: 'smooth' });
  };
  $$('.qnav').forEach(b => b.addEventListener('click', () => slide(+b.dataset.dir)));
  if (!calm) setInterval(() => { if (!$('.qslider').matches(':hover, :focus-within')) slide(1); }, 3500);
}

/* click a result screenshot to see it larger */
const viewer = $('#viewer');
if (viewer) {
  const close = $('button', viewer), img = $('img', viewer);
  const frame = document.createElement('iframe');
  frame.sandbox = 'allow-scripts allow-same-origin';
  const note = document.createElement('div');
  note.className = 'viewer-note';
  viewer.append(frame, note);
  const open = card => {
    const shot = $('.zoom img', card), site = $('.frame iframe', card);
    img.hidden = !shot;
    frame.hidden = !site;
    if (shot) { img.src = shot.src; img.alt = shot.alt; }
    if (site) { frame.src = site.src; frame.title = site.title; }
    note.innerHTML = $('.proof-body', card).innerHTML;
    viewer.showModal();
  };
  $$('.proof').forEach(card => {
    const hit = $('.zoom', card) || $('.frame', card);
    hit.addEventListener('click', () => open(card));
    if (hit.matches('.frame')) {
      hit.tabIndex = 0;
      hit.setAttribute('role', 'button');
      hit.setAttribute('aria-label', 'Open website preview');
      hit.addEventListener('keydown', e => { if (e.key === 'Enter') open(card); });
    }
  });
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => frame.removeAttribute('src'));
}
/* industry filter */
const groups = $$('.ind-tabs button');
groups.forEach(b => b.addEventListener('click', () => {
  groups.forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.inds li').forEach(li => li.hidden = b.dataset.f !== 'all' && li.dataset.g !== b.dataset.f);
}));
