// ---------- Blossoms on the branch ----------
const NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById('branch');

function el(name, attrs, parent) {
  const e = document.createElementNS(NS, name);
  for (const key in attrs) e.setAttribute(key, attrs[key]);
  parent.appendChild(e);
  return e;
}

// each flower: [x, y, size]
const flowers = [
  [40, 44, 0.9], [88, 62, 1.2], [140, 82, 0.8], [174, 126, 1.1], [205, 88, 1],
  [262, 74, 1.25], [325, 22, 1.1], [300, 42, 0.7], [355, 50, 0.9], [402, 55, 1]
];

flowers.forEach(([x, y, s], i) => {
  const g = el('g', { transform: `translate(${x} ${y}) scale(${s}) rotate(${i * 23})` }, svg);
  for (let k = 0; k < 5; k++) {
    el('path', {
      d: 'M0 0C-14-7-14-23-4-22L0-18L4-22C14-23 14-7 0 0Z',
      transform: `rotate(${k * 72})`,
      fill: 'var(--petal)',
      stroke: 'var(--petal-deep)',
      'stroke-width': 1
    }, g);
  }
  el('circle', { r: 4, fill: 'var(--rose)' }, g);
});

// ---------- Falling cherry blossoms ----------
const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
let W, H;

function resize() {
  const d = window.devicePixelRatio || 1;
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * d;
  canvas.height = H * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
resize();
addEventListener('resize', resize);

const rand = Math.random;
const blossoms = Array.from({ length: 28 }, () => ({
  x: rand() * innerWidth,
  y: rand() * innerHeight,
  size: 5 + rand() * 5,
  speed: 18 + rand() * 28,
  phase: rand() * 7,
  angle: rand() * 7,
  spin: rand() * 2 - 1,
  color: rand() < 0.5 ? '#fff0f5' : '#ee8fae'
}));

function draw(t, dt) {
  ctx.clearRect(0, 0, W, H);

  for (const b of blossoms) {
    b.y += b.speed * dt;
    b.x += (Math.sin(t + b.phase) * 24 + 8) * dt;
    b.angle += b.spin * dt;

    if (b.y > H + 20) {
      b.y = -20;
      b.x = rand() * W;
    }
    if (b.x > W + 20) b.x = -20;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = b.color;
    ctx.strokeStyle = '#ee8fae';
    ctx.lineWidth = Math.max(0.5, b.size * 0.07);

    // Draw five rounded petals around the blossom's center.
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.moveTo(0, -b.size * 0.12);
      ctx.bezierCurveTo(
        -b.size * 0.22, -b.size * 0.35,
        -b.size * 0.36, -b.size * 0.88,
        0, -b.size
      );
      ctx.bezierCurveTo(
        b.size * 0.36, -b.size * 0.88,
        b.size * 0.22, -b.size * 0.35,
        0, -b.size * 0.12
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Blossom center
    ctx.beginPath();
    ctx.arc(0, 0, b.size * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = '#b83a66';
    ctx.fill();

    ctx.restore();
  }
}

if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  draw(0, 0);
} else {
  let last = performance.now();
  (function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    draw(now / 1000, dt);
    requestAnimationFrame(loop);
  })(last);
}