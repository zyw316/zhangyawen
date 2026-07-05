const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cursor = document.querySelector('.cursor');
const cards = document.querySelectorAll('.card');

const monoVideo = document.querySelector('.mono-video');
const monoVideoWindow = document.querySelector('.project-video');
if (monoVideo && monoVideoWindow) {
  const loopEnd = Number(monoVideo.dataset.loopEnd) || 10;
  const revealVideo = () => {
    monoVideoWindow.hidden = false;
    monoVideoWindow.classList.add('is-ready');
    if (reduced) {
      monoVideo.pause();
      monoVideo.currentTime = 0;
    } else {
      monoVideo.play().catch(() => {
        monoVideoWindow.hidden = true;
      });
    }
  };
  const hideVideo = () => {
    monoVideoWindow.hidden = true;
    monoVideo.pause();
  };
  monoVideo.addEventListener('loadeddata', revealVideo, { once: true });
  monoVideo.addEventListener('timeupdate', () => {
    if (!reduced && monoVideo.currentTime >= Math.min(loopEnd, monoVideo.duration || loopEnd)) {
      monoVideo.currentTime = 0;
      monoVideo.play().catch(() => {});
    }
  });
  monoVideo.addEventListener('error', hideVideo);
  monoVideo.querySelectorAll('source').forEach((source) => source.addEventListener('error', () => {
    source.dataset.failed = 'true';
    if ([...monoVideo.querySelectorAll('source')].every((item) => item.dataset.failed === 'true')) hideVideo();
  }));
}

const sereinVideo = document.querySelector('.serein-loop-video');
const sereinVideoWindow = document.querySelector('.serein-video');
if (sereinVideo && sereinVideoWindow) {
  const loopEnd = Number(sereinVideo.dataset.loopEnd) || 10;
  const revealVideo = () => {
    sereinVideoWindow.hidden = false;
    sereinVideoWindow.classList.add('is-ready');
    if (reduced) {
      sereinVideo.pause();
      sereinVideo.currentTime = 0;
    } else {
      sereinVideo.play().catch(() => { sereinVideoWindow.hidden = true; });
    }
  };
  const hideVideo = () => {
    sereinVideoWindow.hidden = true;
    sereinVideo.pause();
  };
  sereinVideo.addEventListener('loadeddata', revealVideo, { once: true });
  sereinVideo.addEventListener('timeupdate', () => {
    if (!reduced && sereinVideo.currentTime >= Math.min(loopEnd, sereinVideo.duration || loopEnd)) {
      sereinVideo.currentTime = 0;
      sereinVideo.play().catch(() => {});
    }
  });
  sereinVideo.addEventListener('error', hideVideo);
  sereinVideo.querySelectorAll('source').forEach((source) => source.addEventListener('error', hideVideo));
}

if (!reduced && matchMedia('(pointer:fine)').matches) {
  window.addEventListener('pointermove', (e) => {
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
  });
  cards.forEach((card) => {
    const visual = card.querySelector('.visual');
    card.addEventListener('mouseenter', () => cursor.classList.add('show'));
    card.addEventListener('mouseleave', () => {
      cursor.classList.remove('show');
      visual.style.transform = '';
    });
    card.addEventListener('mousemove', (e) => {
      const r = visual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      visual.style.transform = `perspective(900px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg) scale(.985)`;
    });
  });
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible'));
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

const filterButtons = document.querySelectorAll('.filters button');
const projects = document.querySelectorAll('.project');
filterButtons.forEach((button) => button.addEventListener('click', () => {
  filterButtons.forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  const filter = button.dataset.filter;
  projects.forEach((project, i) => {
    const visible = filter === 'all' || project.dataset.category === filter;
    project.animate(
      [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(14px)' }],
      { duration: 180, fill: 'forwards' }
    ).finished.then(() => {
      project.classList.toggle('filtered', !visible);
      if (visible) project.animate(
        [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 500, delay: i * 45, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'forwards' }
      );
    });
  });
}));

document.querySelectorAll('[data-menu-filter]').forEach((item) => {
  item.addEventListener('click', () => {
    const target = document.querySelector(`.filters button[data-filter="${item.dataset.menuFilter}"]`);
    setTimeout(() => target?.click(), 450);
  });
});

const modal = document.querySelector('.modal');
const accents = ['#bed7ff','#fc8d68','#d6d0c8','#194a38','#c4c8bd','#dfc8ff'];
cards.forEach((card, i) => card.addEventListener('click', () => {
  const project = card.closest('.project');
  modal.querySelector('.modal-title').textContent = project.dataset.title;
  modal.querySelector('.modal-year').textContent = `${project.dataset.category.toUpperCase()} — ${project.dataset.year}`;
  modal.querySelector('.modal-desc').textContent = project.dataset.desc;
  modal.style.setProperty('--accent', accents[i]);
  modal.showModal();
  requestAnimationFrame(() => modal.classList.add('open'));
}));
document.querySelector('.modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
modal.addEventListener('cancel', (e) => { e.preventDefault(); closeModal(); });
function closeModal() {
  modal.classList.remove('open');
  setTimeout(() => modal.close(), 420);
}

const heroCanvas = document.querySelector('.hero-canvas');
const dragCards = [...document.querySelectorAll('.drag-card')];
let topLayer = dragCards.length;
let mobileLayout = matchMedia('(max-width: 800px)').matches;

function layoutCards(reset = false) {
  if (!heroCanvas) return;
  const canvas = heroCanvas.getBoundingClientRect();
  const isMobile = matchMedia('(max-width: 800px)').matches;

  dragCards.forEach((card, index) => {
    const widthPercent = Number(card.dataset[isMobile ? 'mw' : 'w']);
    card.style.setProperty('--card-width', `${widthPercent}%`);
    card.style.zIndex ||= card.dataset.z || String(index + 1);
    card.dataset.baseZ ||= card.style.zIndex;

    if (reset || card.dataset.normalX === undefined) {
      card.dataset.normalX = String(Number(card.dataset[isMobile ? 'mx' : 'x']) / 100);
      card.dataset.normalY = String(Number(card.dataset[isMobile ? 'my' : 'y']) / 100);
    }

    const maxX = Math.max(0, canvas.width - card.offsetWidth);
    const maxY = Math.max(0, canvas.height - card.offsetHeight);
    const x = Math.min(maxX, Math.max(0, Number(card.dataset.normalX) * canvas.width));
    const y = Math.min(maxY, Math.max(0, Number(card.dataset.normalY) * canvas.height));
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.dataset.normalX = String(canvas.width ? x / canvas.width : 0);
    card.dataset.normalY = String(canvas.height ? y / canvas.height : 0);
  });
}

function bringForward(card) {
  topLayer += 1;
  card.style.zIndex = String(topLayer);
  card.dataset.baseZ = String(topLayer);
}

dragCards.forEach((card) => {
  let activePointer = null;
  let originX = 0;
  let originY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let moved = false;

  card.addEventListener('pointerenter', () => {
    card.style.zIndex = String(topLayer + 1);
  });

  card.addEventListener('pointerleave', () => {
    if (!card.classList.contains('is-dragging')) {
      card.style.zIndex = card.dataset.baseZ;
    }
  });

  card.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    activePointer = event.pointerId;
    originX = card.offsetLeft;
    originY = card.offsetTop;
    pointerX = event.clientX;
    pointerY = event.clientY;
    moved = false;
    card.classList.add('is-dragging');
    card.setPointerCapture(activePointer);
    event.preventDefault();
  });

  card.addEventListener('pointermove', (event) => {
    if (event.pointerId !== activePointer || !card.hasPointerCapture(activePointer)) return;
    const dx = event.clientX - pointerX;
    const dy = event.clientY - pointerY;
    if (Math.hypot(dx, dy) > 5) moved = true;
    const maxX = Math.max(0, heroCanvas.clientWidth - card.offsetWidth);
    const maxY = Math.max(0, heroCanvas.clientHeight - card.offsetHeight);
    const x = Math.min(maxX, Math.max(0, originX + dx));
    const y = Math.min(maxY, Math.max(0, originY + dy));
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.dataset.normalX = String(heroCanvas.clientWidth ? x / heroCanvas.clientWidth : 0);
    card.dataset.normalY = String(heroCanvas.clientHeight ? y / heroCanvas.clientHeight : 0);
    event.preventDefault();
  });

  const finishDrag = (event, wasCancelled = false) => {
    if (event.pointerId !== activePointer) return;
    if (card.hasPointerCapture(activePointer)) card.releasePointerCapture(activePointer);
    card.classList.remove('is-dragging');
    if (!moved && !wasCancelled) bringForward(card);
    else card.style.zIndex = card.matches(':hover') ? String(topLayer + 1) : card.dataset.baseZ;
    activePointer = null;
  };

  card.addEventListener('pointerup', finishDrag);
  card.addEventListener('pointercancel', (event) => finishDrag(event, true));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      bringForward(card);
      return;
    }
    const steps = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
    if (!steps[event.key]) return;
    event.preventDefault();
    const [dx, dy] = steps[event.key];
    const maxX = Math.max(0, heroCanvas.clientWidth - card.offsetWidth);
    const maxY = Math.max(0, heroCanvas.clientHeight - card.offsetHeight);
    const x = Math.min(maxX, Math.max(0, card.offsetLeft + dx));
    const y = Math.min(maxY, Math.max(0, card.offsetTop + dy));
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.dataset.normalX = String(x / heroCanvas.clientWidth);
    card.dataset.normalY = String(y / heroCanvas.clientHeight);
  });
});

Promise.all(dragCards.map((card) => card.querySelector('img').decode().catch(() => {}))).then(() => layoutCards(true));
window.addEventListener('resize', () => {
  const nextMobileLayout = matchMedia('(max-width: 800px)').matches;
  const crossedBreakpoint = nextMobileLayout !== mobileLayout;
  mobileLayout = nextMobileLayout;
  layoutCards(crossedBreakpoint);
}, { passive: true });
