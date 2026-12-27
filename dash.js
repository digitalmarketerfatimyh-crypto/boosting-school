/* The live dashboard in the hero. Every figure in it is demo data, and it says so on screen. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => document.getElementById(id);
  const scene = byId('dashScene'), dash = byId('dash'), chart = byId('dChart');
  const ctx = chart.getContext('2d');
  let W = 0, H = 0, visible = true, shift = 0, tx = 0, ty = 0, rx = 0, ry = 0, last = 0;

  const next = i => .25 + i * .016 % .5 + Math.sin(i * .9) * .08 + Math.random() * .1;
  let index = 24;
  const points = Array.from({ length: 24 }, (_, i) => next(i));

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = chart.clientWidth; H = chart.clientHeight;
    chart.width = W * d; chart.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const gap = W / (points.length - 2);
    const xy = points.map((v, i) => [(i - shift) * gap, H - v * H * .95 - 4]);
    const line = () => {
      ctx.beginPath();
      ctx.moveTo(...xy[0]);
      for (let i = 1; i < xy.length; i++) {
        const mid = (xy[i - 1][0] + xy[i][0]) / 2;
        ctx.bezierCurveTo(mid, xy[i - 1][1], mid, xy[i][1], ...xy[i]);
      }
    };
    const fill = ctx.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0, 'rgba(140,240,30,.35)');
    fill.addColorStop(1, 'rgba(140,240,30,0)');
    line(); ctx.lineTo(W + gap, H); ctx.lineTo(-gap, H); ctx.fillStyle = fill; ctx.fill();
    line(); ctx.strokeStyle = '#a8ff3c'; ctx.lineWidth = 2.5; ctx.stroke();

    const n = points.length - 2, t = shift;
    const y = xy[n][1] + (xy[n + 1][1] - xy[n][1]) * t * t * (3 - 2 * t);
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#a8ff3c'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(W - 3, y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }

  new ResizeObserver(size).observe(chart);
  if (still) return;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(scene);

  /* new leads arrive, the AI agent answers */
  const sources = [
    ['Website form', 'Thanks for reaching out! Here are two times for a quick call.'],
    ['Instagram message', 'Great question. I have sent the details to your inbox.'],
    ['Google search', 'Your quote request is in. A specialist will follow up today.'],
    ['Facebook ad', 'Happy to help. Which service are you most interested in?'],
    ['Email reply', 'Booked. You will get a reminder before the call.']
  ];
  const feed = byId('dFeed'), typed = byId('dType');
  const counts = { dVisit: 1240, dLead: 86, dReply: 86 };
  const bump = (id, by) => byId(id).textContent = (counts[id] += by).toLocaleString('en-US');
  let turn = 2, typing;

  function arrive() {
    if (!visible || document.hidden) return;
    const [from, answer] = sources[++turn % sources.length];
    const li = document.createElement('li');
    li.className = 'fresh';
    li.innerHTML = `<i></i>${from}<span>now</span>`;
    feed.prepend(li);
    if (feed.children.length > 3) feed.lastElementChild.remove();
    [...feed.querySelectorAll('span')].forEach((s, i) => s.textContent = ['now', '1m', '3m'][i]);
    bump('dLead', 1);
    clearInterval(typing);
    let at = 0;
    typed.textContent = '';
    typed.classList.add('typing');
    typing = setInterval(() => {
      typed.textContent = answer.slice(0, ++at);
      if (at >= answer.length) { clearInterval(typing); typed.classList.remove('typing'); bump('dReply', 1); }
    }, 32);
  }
  setInterval(arrive, 3600);
  setInterval(() => { if (visible && !document.hidden) bump('dVisit', 1 + Math.round(Math.random() * 6)); }, 900);

  /* the whole scene leans towards the pointer */
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', e => {
      tx = (e.clientX / innerWidth - .5) * 16;
      ty = (e.clientY / innerHeight - .5) * -10;
    });
  }

  function loop(t) {
    const dt = Math.min(t - last, 100);
    last = t;
    if (visible) {
      shift += dt / 1100;
      while (shift >= 1) { shift -= 1; points.shift(); points.push(next(index++)); }
      draw();
      rx += (ty - rx) * .06; ry += (tx - ry) * .06;
      const lift = Math.min(scrollY / innerHeight, 1);
      dash.style.transform = `rotateY(${-13 + ry}deg) rotateX(${6 + rx + lift * 14}deg)`;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
