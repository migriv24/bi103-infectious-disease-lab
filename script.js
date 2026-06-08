/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   FLOATING CELL BACKGROUND
   (matches BI 103 portfolio Frutiger-Aero feel)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const CELLS = [
  { x: '10%', y: '18%', s: 95,  d: 28, del: 0,  rgb: '255,107,107' }, // red — parasite
  { x: '78%', y: '8%',  s: 60,  d: 22, del: 3,  rgb: '217,130,26'  }, // amber — pathogen
  { x: '48%', y: '52%', s: 115, d: 32, del: 7,  rgb: '230,57,70'   }, // crimson
  { x: '6%',  y: '68%', s: 80,  d: 20, del: 11, rgb: '255,170,90'  }, // warm
  { x: '70%', y: '62%', s: 65,  d: 26, del: 5,  rgb: '255,217,61'  }, // yellow
  { x: '58%', y: '85%', s: 90,  d: 30, del: 9,  rgb: '91,184,196'  }, // teal — outcome
  { x: '28%', y: '38%', s: 105, d: 24, del: 15, rgb: '255,107,107' }, // red
];

const field = document.createElement('div');
field.id = 'cell-field';
document.body.prepend(field);

CELLS.forEach(c => {
  const el = document.createElement('div');
  el.className = 'bg-cell';
  Object.assign(el.style, {
    left:   c.x,
    top:    c.y,
    width:  c.s + 'px',
    height: c.s + 'px',
    '--d':   c.d + 's',
    '--del': c.del + 's',
    '--col-rgb': c.rgb,
  });
  field.appendChild(el);
});


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   SIGNAL WAVE CANVAS (ambient pulses)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const sigCanvas = document.createElement('canvas');
sigCanvas.id = 'signal-canvas';
document.body.prepend(sigCanvas);
const sigCtx = sigCanvas.getContext('2d');
let signals = [];

function resizeSig() {
  sigCanvas.width  = window.innerWidth;
  sigCanvas.height = window.innerHeight;
}
resizeSig();
window.addEventListener('resize', resizeSig);

const SIG_COLORS = ['255,107,107', '217,130,26', '230,57,70', '255,217,61', '91,184,196'];

function spawnSignal(x, y, rgb, maxR) {
  signals.push({ x, y, r: 2, maxR: maxR || (28 + Math.random() * 42), life: 1.0, rgb });
}
function scheduleSignal() {
  const delay = 240 + Math.random() * 420;
  setTimeout(() => {
    spawnSignal(
      Math.random() * window.innerWidth,
      Math.random() * window.innerHeight,
      SIG_COLORS[Math.floor(Math.random() * SIG_COLORS.length)]
    );
    scheduleSignal();
  }, delay);
}
scheduleSignal();

function animateSignals() {
  requestAnimationFrame(animateSignals);
  sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
  signals = signals.filter(s => s.life > 0.02);
  for (const s of signals) {
    s.r += 0.75;
    s.life = Math.max(0, 1 - s.r / s.maxR);
    sigCtx.beginPath();
    sigCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    sigCtx.strokeStyle = `rgba(${s.rgb},${s.life * 0.34})`;
    sigCtx.lineWidth = 1.6 * s.life + 0.4;
    sigCtx.stroke();
  }
}
animateSignals();


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   SPACEBAR SWARM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
window.addEventListener('keydown', e => {
  if (e.code !== 'Space') return;
  const tag = document.activeElement.tagName;
  if (['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT'].includes(tag)) return;
  e.preventDefault();
  const count = 50 + Math.floor(Math.random() * 25);
  for (let i = 0; i < count; i++) {
    spawnSignal(
      Math.random() * window.innerWidth,
      Math.random() * window.innerHeight,
      Math.random() > 0.5 ? '230,57,70' : '217,130,26',
      35 + Math.random() * 55
    );
  }
});


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ROTATING PATHOGEN MODEL
   60 hand-rendered frames, looped
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const pCanvas = document.getElementById('pathogen-canvas');
if (pCanvas) {
  const pCtx        = pCanvas.getContext('2d');
  const FRAME_COUNT = 60;
  const FPS         = 24;
  const FRAME_MS    = 1000 / FPS;
  const frames      = [];
  let currentFrame  = 0;
  let lastTime      = 0;
  let started       = false;

  for (let i = 1; i <= FRAME_COUNT; i++) {
    const img = new Image();
    img.src = `images/pathogen/${String(i).padStart(4, '0')}.png`;
    img.onload = () => {
      if (!started) { started = true; requestAnimationFrame(drawFrame); }
    };
    frames.push(img);
  }

  function drawFrame(ts) {
    requestAnimationFrame(drawFrame);
    if (ts - lastTime < FRAME_MS) return;
    lastTime = ts;
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    const img = frames[currentFrame];
    if (img && img.complete && img.naturalWidth > 0) {
      pCtx.drawImage(img, 0, 0, pCanvas.width, pCanvas.height);
    }
    currentFrame = (currentFrame + 1) % FRAME_COUNT;
  }
}


/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   NAV ACTIVE STATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const navLinks = document.querySelectorAll('#main-nav a');
const sections = document.querySelectorAll('main section[id]');

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      navLinks.forEach(a => a.classList.remove('active'));
      const link = document.querySelector(`#main-nav a[href="#${entry.target.id}"]`);
      if (link) link.classList.add('active');
    }
  }
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => observer.observe(s));
