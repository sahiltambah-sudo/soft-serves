{
  // Inquiries are emailed here.
  // The first inquiry makes FormSubmit send a confirmation email to this address; click the link in it once.
  // That email also gives a random code you can put here instead, so the address is not visible in the page.
  const SEND_TO = 'softservesgoa@gmail.com';

  // The 40 flavours from the Soft Serves menu card: name and swirl colour.
  const MENU = {
    'Classics': [['Vanilla', '#fff1cf'], ['Butterscotch', '#e9a93f'], ['Strawberry', '#f27a9b'], ['Oreo', '#8d8a90'], ['Rose', '#f5a3b8'], ['Coconut Cream', '#fdf8ec']],
    'Fruit': [['Mango', '#ffb21a'], ['Black Currant', '#6d4f8c'], ['Pineapple', '#ffdf5a'], ['Orange', '#ff9327'], ['Blueberry', '#4d4a94'], ['Green Banana', '#c3d56a'], ['Pink Guava', '#f58f8a'], ['Pina Colada', '#fbeb9c'], ['Mixed Fruit', '#ff8f6b'], ['Green Apple', '#8ecb4a'], ['Raspberry', '#d92f63'], ['Falsa Fruit', '#8e2f5c'], ['Cranberry', '#b81f3f'], ['Custard Apple', '#e8edc4']],
    'Indian favourites': [['Plain Pista', '#a9cf78'], ['Kesar Pista', '#e6c63c'], ['Kala Khatta', '#4a1f3d'], ['Rajbhog', '#f4c65a'], ['Saffron', '#f7a51c'], ['Badam Pista', '#cbd394'], ['Kesar Badam', '#f3bd55'], ['Milk Masala', '#f0dcae'], ['Paan Masala', '#5fa655'], ['Mawa Rabdi', '#ecd2a0']],
    'Chocolate and coffee': [['Chocolate', '#7a4327'], ['Belgian Chocolate', '#54291a'], ['Swiss Chocolate', '#925a38'], ['Mocha', '#8a6248'], ['English Coffee', '#b08058'], ['Irish Coffee', '#a06a3c'], ['Cappuccino Coffee', '#c9a27c']],
    'Fun ones': [['Cotton Candy', '#f9b4dc'], ['Bubble Gum', '#6fc4ea'], ['Charcoal', '#37343b']],
  };
  const COLOUR = Object.fromEntries(Object.values(MENU).flat());
  const STARTERS = [
    ['Charcoal', 'Black Currant', '#e6def0'], ['Orange', 'Vanilla', '#ffe2c4'], ['Blueberry', 'Vanilla', '#dfe0f5'],
    ['English Coffee', 'Oreo', '#f3dfd6'], ['Kesar Pista', null, '#e9ecc0'],
  ];
  const $ = id => document.getElementById(id);
  let max = 2;
  let picked = ['Strawberry', 'Vanilla'];

  $('groups').innerHTML = Object.entries(MENU).map(([group, list]) =>
    `<fieldset><legend>${group}</legend><div class="chips">${list.map(([n, c]) =>
      `<button type="button" data-f="${n}" aria-pressed="false" style="--c:${c}"><i class="dot"></i>${n}</button>`).join('')}</div></fieldset>`).join('');

  // One flavour fills both swirl bands; the shading in the photo keeps the ridges visible.
  const colours = ([x, y]) => {
    const a = COLOUR[x] || '#f0dfe3';
    return [a, y ? COLOUR[y] : a];
  };
  const paint = (el, flavours) => {
    const [a, b] = colours(flavours);
    el.style.setProperty('--a', a);
    el.style.setProperty('--b', b);
  };

  $('cards').innerHTML = STARTERS.map(([x, y, bg], i) => {
    const [a, b] = colours([x, y]);
    return `<button type="button" data-i="${i}"><i style="--g:${bg}"><div class="cone" style="--a:${a};--b:${b}"><img src="img/hand-cone.webp" width="630" height="1488" alt=""><i class="ta"></i><i class="tb"></i></div></i><b>${x}${y ? ' + ' + y : ''}</b><small>${y ? 'Two flavours' : 'One flavour'}</small></button>`;
  }).join('');

  const label = () => {
    if (!picked.length) return 'Not chosen yet';
    if (max === 1) return `${picked[0]} (one flavour)`;
    return picked.length === 2 ? `${picked[0]} + ${picked[1]} (two flavours)` : `${picked[0]} + second flavour to be decided`;
  };

  const render = () => {
    for (const b of document.querySelectorAll('.chips button')) b.setAttribute('aria-pressed', picked.includes(b.dataset.f));
    $(max === 2 ? 'm-two' : 'm-one').checked = true;
    $('slots').innerHTML = Array.from({ length: max }, (_, i) => picked[i]
      ? `<div style="--c:${COLOUR[picked[i]]}"><i class="dot"></i>${picked[i]}<button type="button" data-x="${picked[i]}" aria-label="Remove ${picked[i]}">&times;</button></div>`
      : `<div class="empty">${max === 1 ? 'Choose a flavour' : i ? 'Choose a second flavour' : 'Choose a first flavour'}</div>`).join('');
    const left = max - picked.length;
    $('hint').textContent = left ? `Pick ${left} more from the list.` : max === 2 ? 'Tap another flavour to swap the older pick.' : 'Tap another flavour to change it.';
    $('chosen').textContent = label();
    paint($('swirl'), picked);
    paint($('swirl2'), picked);
  };

  const setMode = n => { max = n; picked = picked.slice(0, n); render(); };
  const toggle = f => {
    picked = picked.includes(f) ? picked.filter(p => p !== f) : [...picked, f].slice(-max);
    render();
  };

  $('m-two').addEventListener('change', () => setMode(2));
  $('m-one').addEventListener('change', () => setMode(1));
  $('groups').addEventListener('click', e => { const b = e.target.closest('button'); if (b) toggle(b.dataset.f); });
  $('slots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) toggle(b.dataset.x); });
  $('cards').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    picked = STARTERS[b.dataset.i].slice(0, 2).filter(Boolean);
    max = picked.length;
    render();
    $('flavours').scrollIntoView();
  });
  render();

  const now = new Date();
  $('f-date').min = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');

  const say = (text, good) => {
    $('status').textContent = text;
    $('status').className = `status wide ${good ? 'good' : 'bad'}`;
    $('status').hidden = false;
    $('status').focus({ preventScroll: true });
    $('status').scrollIntoView({ block: 'nearest' });
  };

  // With no address set, the page is a design preview: the form works but nothing is sent.
  if (!SEND_TO) $('note').textContent = 'Design preview: this form does not send yet.';

  $('form').addEventListener('submit', async e => {
    e.preventDefault();
    if (!SEND_TO) {
      say('This is a design preview, so nothing was sent. On the live website, this button sends your inquiry to Soft Serves.', true);
      return;
    }
    if ($('submit').disabled) return;
    const d = Object.fromEntries(new FormData(e.target));
    const [y, m, day] = d.date.split('-').map(Number);
    const date = new Date(y, m - 1, day).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const details = {
      Name: d.name,
      Phone: d.phone,
      ...(d.email && { email: d.email }),
      Event: d.type,
      Date: date,
      Guests: `About ${d.guests}`,
      Place: d.place,
      Flavours: d.later || !picked.length ? 'To be decided' : label(),
    };
    const subject = `Soft Serves inquiry: ${d.type}, ${date}`;
    $('submit').disabled = true;
    $('submit').textContent = 'Sending...';
    $('status').hidden = $('result').hidden = true;

    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 20000);
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${SEND_TO}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...details, _subject: subject, _template: 'table', _honey: d._honey }),
        signal: stop.signal,
      });
      const reply = await res.json();
      if (!res.ok || String(reply.success) !== 'true') throw new Error(reply.message || `Status ${res.status}`);
      e.target.reset();
      say(`Thank you, ${d.name}. Your inquiry has been sent. We will reply with availability and a price.`, true);
    } catch (err) {
      console.warn('Inquiry not sent:', err.message);
      const text = Object.entries(details).map(([k, v]) => `${k === 'email' ? 'Email' : k}: ${v}`).join('\n');
      $('f-msg').value = text;
      $('mail').href = SEND_TO.includes('@') ? `mailto:${SEND_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` : '#book';
      $('mail').hidden = !SEND_TO.includes('@');
      $('result').hidden = false;
      say('We could not confirm that your inquiry was sent. Your details are saved below, so you can send them another way.', false);
    } finally {
      clearTimeout(timer);
      $('submit').disabled = false;
      $('submit').textContent = 'Send inquiry';
    }
  });
}