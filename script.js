(() => {
  const menu = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', String(!open));
    navLinks.classList.toggle('open', !open);
  });
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', 'false'); navLinks.classList.remove('open');
  }));

  const sections = [...document.querySelectorAll('main section[id]')];
  const navAnchors = [...navLinks.querySelectorAll('a[href^="#"]')];
  const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) navAnchors.forEach(a => a.classList.toggle('active', a.hash === `#${entry.target.id}`));
  }), { rootMargin: '-35% 0px -58% 0px' });
  sections.forEach(s => sectionObserver.observe(s));
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.section-kicker,.intro-grid,.note-strip,.project,.moments-heading,.photo-tile,.proof-grid,.skill-group,.education-grid,.contact-main').forEach(el => {
    el.classList.add('reveal'); revealObserver.observe(el);
  });

  // A small custom 3D point sculpture, rendered with a perspective projection.
  const canvas = document.getElementById('core-canvas');
  const ctx = canvas.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, dpr = 1, pointerX = 0, pointerY = 0, dragX = 0, dragY = 0, isDragging = false, lastX = 0, lastY = 0, scrollProgress = 0;
  function updateScroll() { scrollProgress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight * 1.2))); }
  window.addEventListener('scroll', updateScroll, { passive: true }); updateScroll();
  const points = [];
  const count = 108;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * i;
    points.push({ x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius, phase: Math.random() * 6.28, accent: i % 11 === 0 });
  }
  function resize() {
    const rect = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 1.6);
    width = rect.width; height = rect.height; canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(canvas); resize();
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); pointerX = (e.clientX - r.left) / r.width * 2 - 1; pointerY = (e.clientY - r.top) / r.height * 2 - 1;
    if (isDragging) { dragX += (e.clientX - lastX) * .008; dragY += (e.clientY - lastY) * .008; lastX = e.clientX; lastY = e.clientY; }
  });
  canvas.addEventListener('pointerdown', e => { isDragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointerup', () => { isDragging = false; canvas.style.cursor = 'grab'; });
  canvas.addEventListener('pointercancel', () => { isDragging = false; canvas.style.cursor = 'grab'; });
  let frame = 0;
  function draw() {
    if (window.editorialSculptureEnabled) return;
    frame += reduceMotion ? 0 : .006;
    ctx.clearRect(0, 0, width, height);
    const cx = width * .51, cy = height * .5, scale = Math.min(width, height) * (.35 - scrollProgress * .055);
    const rx = dragY + pointerY * .18 + .16 + scrollProgress * .5 + (reduceMotion ? 0 : Math.sin(frame * .6) * .08);
    const ry = dragX + pointerX * .3 + frame * .22 + scrollProgress * .8;
    const ca = Math.cos(rx), sa = Math.sin(rx), cb = Math.cos(ry), sb = Math.sin(ry);
    const projected = points.map((p, i) => {
      const wobble = 1 + Math.sin(frame * 1.6 + p.phase) * .018;
      const x = p.x * wobble, y = p.y * wobble, z = p.z * wobble;
      const y1 = y * ca - z * sa, z1 = y * sa + z * ca;
      const x2 = x * cb + z1 * sb, z2 = -x * sb + z1 * cb;
      const perspective = 2.9 / (2.9 - z2 * .54);
      return { x: cx + x2 * scale * perspective, y: cy + y1 * scale * perspective, z: z2, r: (p.accent ? 2.5 : 1.25) * perspective, accent: p.accent, index: i };
    });
    // Draw restrained node connections based on the original spherical topology.
    const projectedByIndex = projected;
    ctx.lineWidth = .65;
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const dx = points[i].x - points[j].x, dy = points[i].y - points[j].y, dz = points[i].z - points[j].z;
        if (dx * dx + dy * dy + dz * dz < .12) {
          const a = projectedByIndex[i], b = projectedByIndex[j];
          const depth = (a.z + b.z + 2) / 4;
          ctx.strokeStyle = `rgba(40,55,44,${.08 + depth * .18})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    projected.sort((a, b) => a.z - b.z).forEach(p => {
      const alpha = .34 + (p.z + 1) * .32;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.accent ? `rgba(40,82,232,${alpha})` : `rgba(34,45,36,${alpha})`; ctx.fill();
      if (p.accent) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.8, 0, Math.PI * 2); ctx.fillStyle = `rgba(40,82,232,${alpha * .11})`; ctx.fill(); }
    });
    // Fine orbital ellipses give the sculpture a clear engineered frame.
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.28 + pointerX * .05); ctx.scale(1, .33); ctx.beginPath(); ctx.ellipse(0, 0, scale * 1.32, scale * 1.32, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(53,65,51,.19)'; ctx.lineWidth = .7; ctx.stroke();
    ctx.rotate(1.05); ctx.beginPath(); ctx.ellipse(0, 0, scale * 1.19, scale * 1.19, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(40,82,232,.17)'; ctx.stroke(); ctx.restore();
    requestAnimationFrame(draw);
  }
  draw();

  // Photo viewer is wired to documented local paths. Add the actual originals to public/images/achievements/.
  const photoItems = [
    { id: 'qualcomm', path: '/public/images/achievements/qualcomm/qualcomm-hapticguide-team.jpg', title: 'TOP 8 FINALIST — QUALCOMM MULTIVERSE HACKATHON', context: 'HapticGuide | Assistive Technology', style: 'placeholder-qualcomm' },
    { id: 'icpc', path: '/public/images/achievements/icpc/icpc-amritapuri-team.jpg', title: 'ICPC AMRITAPURI REGIONALIST', context: 'Team Three Pointers | Competitive Programming', style: 'placeholder-icpc' },
    { id: 'muj-hackx', path: '/public/images/achievements/muj-hackx/muj-hackx-team.jpg', title: 'TOP 10 FINALIST — MUJ HACKX 4.0', context: 'Unveil | Decentralized Blockchain Project', style: 'placeholder-muj' },
    { id: 'nsut', path: '/public/images/achievements/nsut/nsut-material-oracle-presentation.jpg', title: 'FINALIST & PRESENTER — AGENTIC AI HACKATHON', context: 'Material Oracle | Multi-Agent Systems', style: 'placeholder-nsut' }
  ];
  const lightbox = document.querySelector('.lightbox');
  const lightboxContent = document.querySelector('.lightbox-content');
  const lightboxCaption = document.querySelector('.lightbox-caption');
  let activePhoto = 0;
  function showPhoto(index) {
    activePhoto = (index + photoItems.length) % photoItems.length;
    const item = photoItems[activePhoto]; lightboxContent.replaceChildren();
    const img = new Image(); img.src = item.path; img.alt = `${item.title}. ${item.context}`; img.className = 'lightbox-image';
    img.onerror = () => {
      const tile = document.createElement('div'); tile.className = `photo-placeholder ${item.style}`;
      const mark = document.createElement('span'); mark.className = 'lightbox-missing'; mark.textContent = 'ORIGINAL PHOTO TO ADD';
      tile.append(mark); lightboxContent.replaceChildren(tile);
    };
    lightboxContent.append(img);
    lightboxCaption.textContent = `${item.title}  ·  ${item.context}  ·  ${activePhoto + 1} / ${photoItems.length}`;
  }
  document.querySelectorAll('.photo-tile').forEach(tile => tile.addEventListener('click', () => {
    activePhoto = photoItems.findIndex(p => p.id === tile.dataset.image); showPhoto(activePhoto); lightbox.hidden = false;
    document.querySelector('.lightbox-close').focus(); document.body.style.overflow = 'hidden';
  }));
  function closeLightbox() { lightbox.hidden = true; document.body.style.overflow = ''; }
  document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  document.querySelector('.lightbox-prev').addEventListener('click', () => showPhoto(activePhoto - 1));
  document.querySelector('.lightbox-next').addEventListener('click', () => showPhoto(activePhoto + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(activePhoto - 1);
    if (e.key === 'ArrowRight') showPhoto(activePhoto + 1);
  });

  const projectDialog = document.querySelector('.project-dialog');
  document.querySelectorAll('.project-open').forEach(button => button.addEventListener('click', () => {
    projectDialog.hidden = false; document.body.style.overflow = 'hidden'; document.querySelector('.project-dialog-close').focus();
  }));
  function closeProjectDialog() { projectDialog.hidden = true; document.body.style.overflow = ''; }
  document.querySelector('.project-dialog-close').addEventListener('click', closeProjectDialog);
  projectDialog.addEventListener('click', e => { if (e.target === projectDialog) closeProjectDialog(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !projectDialog.hidden) closeProjectDialog(); });
})();
