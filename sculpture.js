(() => {
  const canvas = document.getElementById('core-canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  window.editorialSculptureEnabled = true;
  const categories = ['PROGRAMMING','ALGORITHMS','BACKEND','AI / ML','PROJECTS','COMPETITIVE PROGRAMMING','HACKATHONS','EXPERIMENTATION'];
  const controls = document.querySelector('.segment-controls');
  const captionIndex = document.querySelector('.caption-index');
  const captionTitle = document.querySelector('.structure-caption b');
  const descriptions = [
    'LANGUAGES, SYNTAX & FUNDAMENTALS', 'DATA STRUCTURES & PROBLEM SOLVING', 'APIS, SERVICES & DATA SYSTEMS',
    'AGENTIC SYSTEMS & INTELLIGENT TOOLS', 'IDEAS TURNED INTO WORKING SOFTWARE', 'REASONING UNDER CONSTRAINTS',
    'BUILDING WITH PEOPLE, UNDER A CLOCK', 'TESTING QUESTIONS THROUGH EXPERIMENT'
  ];
  const captionNote = document.querySelector('.structure-caption small');
  let active = 0, width = 0, height = 0, dpr = 1, pointerX = 0, pointerY = 0, dragX = 0, dragY = 0, scroll = 0, frame = 0, dragging = false, dragged = false, lastX = 0, lastY = 0;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const buttons = categories.map((name, i) => {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = String(i + 1).padStart(2, '0');
    button.setAttribute('aria-label', `Explore ${name}`); button.setAttribute('aria-pressed', 'false');
    const angle = -Math.PI / 2 + i * Math.PI / 4;
    button.style.left = `${50 + Math.cos(angle) * 38}%`; button.style.top = `${50 + Math.sin(angle) * 38}%`;
    button.addEventListener('click', () => setActive(i)); controls.append(button); return button;
  });
  function setActive(i) {
    active = (i + categories.length) % categories.length;
    captionIndex.textContent = `${String(active + 1).padStart(2, '0')} / 08`;
    captionTitle.textContent = categories[active]; captionNote.textContent = descriptions[active];
    buttons.forEach((button, j) => { button.classList.toggle('is-active', active === j); button.setAttribute('aria-pressed', active === j ? 'true' : 'false'); });
  }
  setActive(0);
  function resize() {
    const rect = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 1.5);
    width = rect.width; height = rect.height; canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(resize).observe(canvas); resize();
  window.addEventListener('scroll', () => { scroll = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.2))); }, { passive: true });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); pointerX = (e.clientX - r.left) / r.width * 2 - 1; pointerY = (e.clientY - r.top) / r.height * 2 - 1;
    if (dragging) { const dx = e.clientX - lastX, dy = e.clientY - lastY; if (Math.abs(dx) + Math.abs(dy) > 3) dragged = true; dragX += dx * .008; dragY += dy * .008; lastX = e.clientX; lastY = e.clientY; }
  });
  canvas.addEventListener('pointerdown', e => { dragging = true; dragged = false; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  canvas.addEventListener('click', e => {
    if (dragged) { dragged = false; return; }
    const r = canvas.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height / 2) / r.height;
    if (Math.hypot(dx, dy) < .14) return;
    const rotation = dragX + pointerX * .3 + frame * .14 + scroll * .8;
    setActive(Math.round((Math.atan2(dy, dx) - rotation + Math.PI / 2) / (Math.PI / 4)));
  });
  function scene() {
    frame += reduceMotion ? 0 : .006; ctx.clearRect(0, 0, width, height);
    const cx = width * .5, cy = height * .5, scale = Math.min(width, height) * (.34 - scroll * .035);
    const ax = dragY + pointerY * .17 + .2 + scroll * .42 + Math.sin(frame * .65) * (reduceMotion ? 0 : .05);
    const ay = dragX + pointerX * .28 + frame * .14 + scroll * .8;
    const ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay);
    function project(x, y, z) {
      const yy = y * ca - z * sa, zz = y * sa + z * ca, xx = x * cb + zz * sb, z2 = -x * sb + zz * cb;
      const perspective = 2.7 / (2.7 - z2 * .55);
      return { x: cx + xx * scale * perspective, y: cy + yy * scale * perspective, z: z2 };
    }
    // Three thin, tilted orbital tracks sit behind the eight separated mechanical leaves.
    for (let ring = 0; ring < 3; ring++) {
      ctx.beginPath();
      for (let j = 0; j <= 120; j++) {
        const t = j / 120 * Math.PI * 2, rr = .78 + ring * .09;
        const p = project(Math.cos(t) * rr, Math.sin(t) * rr * .87, Math.sin(t * 2 + frame) * .075);
        if (!j) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = ring === 1 ? 'rgba(102,138,255,.25)' : 'rgba(240,238,232,.14)'; ctx.lineWidth = .8; ctx.stroke();
    }
    const pieces = [];
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4 + (reduceMotion ? 0 : Math.sin(frame + i) * .006);
      const activeLift = i === active ? .05 + (reduceMotion ? 0 : Math.sin(frame * 2.4) * .012) : 0;
      const tangent = [-Math.sin(a), Math.cos(a)], p = (r, side, z) => [Math.cos(a) * r + tangent[0] * side, Math.sin(a) * r + tangent[1] * side, z];
      const verts = [p(.12, 0, .1), p(.52 + activeLift, -.14, .025), p(.92 + activeLift, 0, -.025), p(.52 + activeLift, .14, .025)];
      const projected = verts.map(v => project(...v));
      pieces.push({ i, a, p, projected, depth: projected.reduce((n, v) => n + v.z, 0) / 4 });
    }
    pieces.sort((a, b) => a.depth - b.depth).forEach(({ i, p, projected }) => {
      const activePiece = i === active;
      ctx.beginPath(); projected.forEach((v, j) => j ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y)); ctx.closePath();
      ctx.fillStyle = activePiece ? 'rgba(197,255,69,.32)' : 'rgba(229,228,220,.075)'; ctx.fill();
      ctx.strokeStyle = activePiece ? 'rgba(197,255,69,.9)' : 'rgba(229,228,220,.4)'; ctx.lineWidth = activePiece ? 1.5 : 1; ctx.stroke();
      const a = project(...p(.22, 0, .13)), b = project(...p(.5, 0, .075)), c = project(...p(.81, 0, .02));
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.strokeStyle = activePiece ? 'rgba(197,255,69,.9)' : 'rgba(102,138,255,.58)'; ctx.lineWidth = 1; ctx.stroke();
      const tip = project(...p(.94, 0, -.02)); ctx.beginPath(); ctx.arc(tip.x, tip.y, activePiece ? 3 : 2, 0, Math.PI * 2); ctx.fillStyle = activePiece ? '#c5ff45' : '#d0d0cb'; ctx.fill();
    });
    pieces.forEach(({ a }) => { const start = project(Math.cos(a) * .12, Math.sin(a) * .12, .18), end = project(Math.cos(a) * .3, Math.sin(a) * .3, .12); ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(end.x, end.y); ctx.strokeStyle = 'rgba(197,255,69,.28)'; ctx.lineWidth = .7; ctx.stroke(); });
    const hub = project(0, 0, .22), g = ctx.createRadialGradient(hub.x - 5, hub.y - 6, 1, hub.x, hub.y, scale * .07);
    g.addColorStop(0, '#eeeee7'); g.addColorStop(.4, '#8b8d92'); g.addColorStop(1, '#1d1e22'); ctx.beginPath(); ctx.arc(hub.x, hub.y, scale * .07, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(197,255,69,.6)'; ctx.stroke();
    for (let i = 0; i < 12; i++) { const t = frame * .3 + i * Math.PI / 6, q = project(Math.cos(t) * 1.05, Math.sin(t) * .91, Math.cos(t * 2) * .12); ctx.beginPath(); ctx.arc(q.x, q.y, i % 3 ? 1 : 1.8, 0, Math.PI * 2); ctx.fillStyle = i % 3 ? 'rgba(230,230,222,.45)' : 'rgba(197,255,69,.8)'; ctx.fill(); }
    requestAnimationFrame(scene);
  }
  scene();

  document.querySelectorAll('.bio-mode').forEach(button => button.addEventListener('click', () => {
    const mode = button.dataset.bio;
    document.querySelectorAll('.bio-mode').forEach(b => { const on = b === button; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    document.querySelectorAll('.bio-version').forEach(block => { block.hidden = block.dataset.bioVersion !== mode; block.classList.remove('bio-enter'); void block.offsetWidth; if (!block.hidden) block.classList.add('bio-enter'); });
  }));

  const detail = {
    screenx: { eyebrow:'CASE NOTES / 01 · ISRO PS 26170', title:'From telemetry<br>to early warning.', story:'SCREENX is a component screening and prognostics workstation for burn-in telemetry. It combines anomaly checks with a 168-hour degradation forecast, giving engineers a way to investigate signals before a component fails.', facts:['11|REST API endpoints','6|anomaly detection mechanisms','330+|automated tests','~80%|lower forecast error than a linear baseline across 500 unseen components'], tags:['Python','NumPy','Pandas','REST APIs','Docker','Docker Compose'], foot:'SIH 2026 · Deployed on Render. No repository link is shown because a matching public repository could not be verified.' },
    oracle: { eyebrow:'CASE NOTES / 02 · NSUT AGENTIC AI FINALIST', title:'A second opinion<br>for material research.', story:'Material Oracle turns engineering specifications into defensible research paths. An iterative Proposer–Skeptic architecture generates candidate outputs, challenges them, records evidence, and validates the result to reduce unsupported claims.', facts:['01|Proposer generates candidate paths','02|Skeptic stress-tests assumptions','03|Evidence ledger records support','04|Validation layer checks outputs'], tags:['Python','Multi-agent systems','LLM architecture'], foot:'Finalist and Presenter · Agentic AI Hackathon, NSUT.' },
    haptic: { eyebrow:'CASE NOTES / 03 · TEAM PROJECT', title:'A direction felt<br>through a wristband.', story:'HapticGuide is a team-built wearable navigation aid. A YOLOv8 perception pipeline detects obstacles; a decision engine turns them into directional commands over BLE, and Arduino drives two wrist-mounted vibration motors. My contribution centered on firmware, BLE communication, and hardware.', facts:['01|Live camera obstacle detection','02|Hazard decision engine','03|Bluetooth Low Energy signal','04|Two wrist vibration motors'], tags:['Python','YOLOv8','Arduino UNO Q','Bluetooth LE'], foot:'Top 8 Finalist · Qualcomm Multiverse Hackathon. Team project.' },
    student: { eyebrow:'CASE NOTES / 04 · BACKEND APPLICATION', title:'A small system<br>with a clear shape.', story:'A student-record backend organized as a modular MVC application. Routes lead into controllers, MongoDB schemas are defined with Mongoose, and the REST API supports full create, read, update, and delete flows.', facts:['01|CRUD endpoints','02|Modular routes and controllers','03|MongoDB data models','04|Endpoint checks in Postman'], tags:['Node.js','Express.js','MongoDB','Mongoose'], foot:'Repository available on GitHub: Student_Management_System.' },
    fintech: { eyebrow:'CASE NOTES / 05 · IN PROGRESS · TEAM PROJECT', title:'Safer UPI, still<br>being explored.', story:'An in-progress team concept for an AI-assisted financial safety platform. Fraud detection, voice-based transaction verification, and a financial literacy assistant are planned features; they are not presented as completed implementations.', facts:['01|Fraud detection · planned','02|Voice verification · planned','03|Financial literacy assistant · planned','STATUS|In progress'], tags:['Financial safety','UPI','AI-assisted'], foot:'In progress · Team project. Planned features only.' }
  };
  const projectDialog = document.querySelector('.project-dialog');
  document.querySelectorAll('.project-open').forEach(button => button.addEventListener('click', () => {
    const data = detail[button.dataset.project || 'screenx'];
    document.getElementById('dialog-eyebrow').textContent = data.eyebrow;
    document.getElementById('project-dialog-title').innerHTML = data.title;
    document.getElementById('dialog-story').textContent = data.story;
    const facts = document.getElementById('dialog-facts'); facts.replaceChildren();
    data.facts.forEach(item => { const [strong, label] = item.split('|'); const cell = document.createElement('span'), b = document.createElement('b'); b.textContent = strong; cell.append(b, document.createTextNode(label)); facts.append(cell); });
    const tags = document.getElementById('dialog-tags'); tags.replaceChildren(); data.tags.forEach(tag => { const chip = document.createElement('span'); chip.textContent = tag; tags.append(chip); });
    document.getElementById('dialog-footnote').textContent = data.foot;
    projectDialog.hidden = false; document.body.style.overflow = 'hidden'; document.querySelector('.project-dialog-close').focus();
  }));
})();
