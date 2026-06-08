/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ROTATING PATHOGEN MODEL (hero)
   60 hand-rendered frames, looped
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const canvas = document.getElementById('pathogen-canvas');
if (canvas) {
  const ctx         = canvas.getContext('2d');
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
      if (!started) { started = true; requestAnimationFrame(draw); }
    };
    frames.push(img);
  }

  function draw(ts) {
    requestAnimationFrame(draw);
    if (ts - lastTime < FRAME_MS) return;
    lastTime = ts;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const img = frames[currentFrame];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
    currentFrame = (currentFrame + 1) % FRAME_COUNT;
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   SCROLL REVEAL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const revealables = document.querySelectorAll(
  '.panel, .case-lede, .compare-table, #closing p'
);
const revObserver = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) {
      e.target.classList.add('in-view');
      revObserver.unobserve(e.target);
    }
  }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
revealables.forEach(el => revObserver.observe(el));

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   SPACEBAR SWARM — drifting motes
   (a light nod to vectors + droplets)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const swarm = document.createElement('canvas');
swarm.id = 'swarm-canvas';
Object.assign(swarm.style, {
  position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '40',
});
document.body.appendChild(swarm);
const sctx = swarm.getContext('2d');
let motes = [];

function sizeSwarm() { swarm.width = innerWidth; swarm.height = innerHeight; }
sizeSwarm();
addEventListener('resize', sizeSwarm);

const MOTE_COLORS = ['182,64,46', '31,111,120', '201,169,106'];

addEventListener('keydown', (e) => {
  if (e.code !== 'Space') return;
  const tag = document.activeElement.tagName;
  if (['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT'].includes(tag)) return;
  e.preventDefault();
  for (let i = 0; i < 70; i++) {
    motes.push({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: 2 + Math.random() * 4,
      vx: (Math.random() - 0.5) * 1.6,
      vy: (Math.random() - 0.5) * 1.6,
      life: 1,
      rgb: MOTE_COLORS[Math.floor(Math.random() * MOTE_COLORS.length)],
    });
  }
});

function animateSwarm() {
  requestAnimationFrame(animateSwarm);
  sctx.clearRect(0, 0, swarm.width, swarm.height);
  motes = motes.filter(m => m.life > 0.02);
  for (const m of motes) {
    m.x += m.vx; m.y += m.vy; m.vy += 0.004;
    m.life -= 0.006;
    sctx.beginPath();
    sctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    sctx.fillStyle = `rgba(${m.rgb}, ${m.life * 0.7})`;
    sctx.fill();
  }
}
animateSwarm();
