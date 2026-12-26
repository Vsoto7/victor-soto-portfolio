{
  const $ = id => document.getElementById(id);

  // ---------- Clock: always shows New York time ----------
  let marks = '';
  for (let i = 0; i < 12; i++) {
    marks += `<line x1="240" y1="42" x2="240" y2="${i % 3 ? 52 : 60}" transform="rotate(${i * 30} 240 134)"/>`;
  }
  $('ticks').innerHTML = marks;

  function tick() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date());
    const get = type => Number(parts.find(p => p.type === type).value);
    const h = get('hour'), m = get('minute'), s = get('second');
    const turn = (id, deg) => $(id).setAttribute('transform', `rotate(${deg} 240 134)`);
    turn('hour', (h % 12) * 30 + m / 2);
    turn('minute', m * 6);
    turn('second', s * 6);
  }
  tick();
  setInterval(tick, 1000);

  // ---------- Time card: each punch stamps one more row ----------
  const rows = [...document.querySelectorAll('#card tbody tr')];
  const button = $('punch'), hint = $('hint'), machine = $('machine');
  let stamped = 2; // rows already on the card when the page opens
  let busy = false;

  function draw(newest) {
    rows.forEach((row, i) => {
      row.classList.toggle('blank', i >= stamped);
      row.setAttribute('aria-hidden', i >= stamped);
      row.classList.toggle('new', i === newest);
    });
    button.textContent = stamped === rows.length ? 'Start a new card' : 'Punch the clock';
  }

  function punch() {
    if (busy) return;
    busy = true;
    machine.classList.add('punching');
    setTimeout(() => { // the card is inside the clock at this point
      stamped = stamped === rows.length ? 1 : stamped + 1;
      draw(stamped - 1);
      const [from, to, where] = [...rows[stamped - 1].cells].map(c => c.textContent);
      hint.textContent = `${where}: in ${from}, ${to === 'Still in' ? 'still in' : 'out ' + to}.`;
    }, 260);
    setTimeout(() => { machine.classList.remove('punching'); busy = false; }, 520);
  }
  button.addEventListener('click', punch);
  draw();

  // ---------- Calendar: the current month, Fridays cleared ----------
  const now = new Date();
  const year = now.getFullYear(), month = now.getMonth();
  $('monthname').textContent = now.toLocaleDateString('en-US', { month: 'long' });
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  let days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => `<span class="head">${d}</span>`).join('');
  days += '<span></span>'.repeat(first);
  for (let d = 1; d <= count; d++) {
    const names = [(first + d - 1) % 7 === 5 && 'fri', d === now.getDate() && 'today'].filter(Boolean).join(' ');
    days += `<span class="${names}">${d}</span>`;
  }
  $('days').innerHTML = days;

  // ---------- Copy button ----------
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('Vsoto7697@gmail.com');
      $('copy').textContent = 'Email copied';
    } catch {
      $('copy').textContent = 'Select the address above to copy it';
    }
  });
}
