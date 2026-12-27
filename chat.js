/* Website assistant: answers basic questions from a fixed list. No server, nothing is stored or sent.
   To change what it says, edit ANSWERS. Words in `keys` cover English and Roman Urdu. */
(() => {
  const MAIL = 'info@boostingschool.com';
  const ANSWERS = [
    { keys: ['greensboro', 'location', 'area', 'local', 'where', 'kahan', 'address', 'nc'],
      text: 'We serve Greensboro, NC and the Piedmont Triad, including High Point, Winston-Salem, Burlington and Kernersville.', link: ['See service area', '#areas'] },
    { keys: ['price', 'pricing', 'cost', 'charges', 'rate', 'package', 'budget', 'fee', 'kitna', 'kitne', 'paisa', 'paise', 'qeemat'],
      text: 'Pricing depends on what you need. Start with the free audit and we will suggest where to begin.', link: ['Request free audit', '#audit'] },
    { keys: ['audit', 'free', 'muft'],
      text: 'The audit is free with no obligation. Share your name, email and website or social page, and we will look at where to start.', link: ['Open the audit form', '#audit'] },
    { keys: ['video', 'reel', 'reels', 'editing', 'podcast', 'youtube'],
      text: 'AI video editing: reels, short ads, long-form and podcasts, with captions and thumbnails. An editor checks the result.', link: ['See services', '#services'] },
    { keys: ['automation', 'automate', 'bot', 'chatbot', 'agent', 'crm', 'workflow'],
      text: 'AI automation: lead research, follow-up workflows, CRM integrations and reporting dashboards.', link: ['See services', '#services'] },
    { keys: ['marketing', 'ads', 'ad', 'seo', 'social', 'facebook', 'instagram', 'google', 'leads', 'content'],
      text: 'Full-stack marketing: content strategy, paid social and search ads, SEO, and email funnels.', link: ['See services', '#services'] },
    { keys: ['design', 'logo', 'brand', 'graphic', 'creative'],
      text: 'Graphic design: brand identity, logos, social and ad creatives, and print material.', link: ['See services', '#services'] },
    { keys: ['website', 'web', 'landing'],
      text: 'Websites and landing pages: business websites, campaign pages and redesigns that work on phones.', link: ['See services', '#services'] },
    { keys: ['content', 'caption', 'captions', 'blog', 'script'],
      text: 'AI content creation: captions, blogs, ad copy, scripts and visuals, edited by a person.', link: ['See services', '#services'] },
    { keys: ['social', 'instagram', 'facebook'],
      text: 'Social media management: planning, posting, replies and monthly reports.', link: ['See services', '#services'] },
    { keys: ['service', 'services', 'offer', 'kya karte', 'kia karte', 'what do you do'],
      text: 'Our services: full-stack marketing, AI automation, graphic design, AI video editing, websites and landing pages, AI content creation, local SEO and social media management.', link: ['See services', '#services'] },
    { keys: ['process', 'steps', 'how', 'start', 'kaise', 'shuru'],
      text: 'It starts with the free audit. Then you work directly with our team of three.', link: ['Meet the team', '#about'] },
    { keys: ['work', 'case', 'portfolio', 'example', 'client', 'kaam'],
      text: 'Our case studies show Google Search, Analytics, Business Profile, Instagram and website design work.', link: ['See case studies', '#work'] },
    { keys: ['contact', 'email', 'call', 'phone', 'number', 'whatsapp', 'rabta', 'human', 'team'],
      text: `You can call or WhatsApp us on +1 (804) 305-1743 or email ${MAIL}.`, link: ['Chat on WhatsApp', 'https://wa.me/18043051743'] },
    { keys: ['hi', 'hello', 'hey', 'salam', 'assalam', 'aoa'],
      text: 'Hello! Ask me about our services, the free audit, pricing or how to contact us.' },
    { keys: ['thanks', 'thank', 'shukriya'], text: 'You are welcome!' }
  ];
  const FALLBACK = { text: `I don't have an answer for that. Please email ${MAIL} and the team will help.`, link: ['Send an email', `mailto:${MAIL}`] };

  const reply = q => {
    const clean = ' ' + q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
    let best = FALLBACK, score = 0;
    for (const a of ANSWERS) {
      const n = a.keys.filter(k => clean.includes(` ${k} `)).length;
      if (n > score) { best = a; score = n; }
    }
    return best;
  };

  const box = document.createElement('div');
  box.className = 'chat';
  box.innerHTML = `
    <section class="chat-panel" id="chatPanel" aria-label="Chat assistant" hidden>
      <header><img src="assets/bot.svg" alt=""><div><b>Boosting School Chatbot</b><small>Automated replies</small></div><button type="button" class="chat-x" aria-label="Close chat">×</button></header>
      <div class="chat-log" role="log" aria-live="polite"></div>
      <div class="chat-chips"><button type="button">Services</button><button type="button">Free audit</button><button type="button">Pricing</button><button type="button">Contact</button></div>
      <form class="chat-form"><input aria-label="Type your question" placeholder="Type your question…" maxlength="200" autocomplete="off"><button aria-label="Send">➤</button></form>
    </section>
    <button type="button" class="chat-open" aria-controls="chatPanel" aria-expanded="false" aria-label="Open chatbot"><span class="chat-label">Chatbot<small>Ask a question</small></span><img src="assets/bot.svg" alt=""></button>`;
  document.body.append(box);

  const panel = box.querySelector('.chat-panel'), log = box.querySelector('.chat-log'),
    opener = box.querySelector('.chat-open'), input = box.querySelector('input');

  const add = (who, text, link) => {
    const m = document.createElement('div');
    m.className = `msg ${who}`;
    m.textContent = text;
    if (link) {
      const a = document.createElement('a');
      [a.textContent, a.href] = link;
      if (link[1].startsWith('#') && !document.querySelector(link[1])) a.setAttribute('href', 'index.html' + link[1]);
      if (link[1].startsWith('#')) a.addEventListener('click', () => toggle(false));
      m.append(a);
    }
    log.append(m);
    log.scrollTop = log.scrollHeight;
  };
  const ask = q => {
    add('me', q);
    const a = reply(q);
    setTimeout(() => add('bot', a.text, a.link), 350);
  };
  const toggle = open => {
    panel.hidden = !open;
    opener.setAttribute('aria-expanded', open);
    if (!open) return;
    if (!log.children.length) add('bot', 'Hello! How can I help you? Ask about services, the free audit or pricing.');
    input.focus();
  };

  opener.addEventListener('click', () => toggle(panel.hidden));
  box.querySelector('.chat-x').addEventListener('click', () => { toggle(false); opener.focus(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { toggle(false); opener.focus(); } });
  box.querySelectorAll('.chat-chips button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));
  box.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) { ask(q); input.value = ''; }
  });
})();
