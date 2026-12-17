/**
 * A persistent field of coffee beans drawn on one canvas, floating in depth in front
 * of every scene. It is redrawn only when scroll progress or the mouse changes, so it
 * never animates on its own and costs nothing while the page is still.
 */

/** How dense the bean field is at each point of the journey (progress, opacity). */
const DEFAULT_ENVELOPE: [number, number][] = [
  [0, 0.9], [0.1, 1], [0.16, 0.9], [0.23, 0.55], [0.27, 0], [0.41, 0], [0.46, 0.65],
  [0.52, 0.9], [0.555, 0], [0.66, 0], [0.7, 0.22], [0.77, 0.22], [0.8, 0], [1, 0],
];

function envelopeAt(ENVELOPE: [number, number][], p: number) {
  for (let i = 1; i < ENVELOPE.length; i++) {
    const [x1, y1] = ENVELOPE[i];
    if (p <= x1) {
      const [x0, y0] = ENVELOPE[i - 1];
      return y0 + ((p - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return 0;
}

function makeSprite(blur: number) {
  const w = 96, h = 132;
  const c = document.createElement("canvas");
  c.width = w + 40;
  c.height = h + 40;
  const g = c.getContext("2d")!;
  if (blur) g.filter = `blur(${blur}px)`;
  g.translate(c.width / 2, c.height / 2);
  const grad = g.createRadialGradient(-14, -22, 4, 0, 0, 70);
  grad.addColorStop(0, "#8f5e39");
  grad.addColorStop(0.45, "#5a3520");
  grad.addColorStop(1, "#1f1109");
  g.fillStyle = grad;
  g.beginPath();
  g.ellipse(0, 0, w / 2 - 4, h / 2 - 4, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#140a04";
  g.lineWidth = 8;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-5, -54);
  g.bezierCurveTo(22, -22, -22, 22, 5, 54);
  g.stroke();
  g.fillStyle = "rgba(255,235,210,0.14)";
  g.beginPath();
  g.ellipse(-18, -26, 9, 19, 0.2, 0, Math.PI * 2);
  g.fill();
  return c;
}

interface B { x: number; y: number; z: number; rot: number; spin: number; size: number }

export function createBeanField(canvas: HTMLCanvasElement, count = 26, envelope: [number, number][] = DEFAULT_ENVELOPE) {
  const ctx = canvas.getContext("2d")!;
  const sharp = makeSprite(0);
  const soft = makeSprite(6);
  const DEPTH = 10;
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const beans: B[] = Array.from({ length: count }, () => ({
    x: (rand() * 2 - 1) * 1.3,
    y: (rand() * 2 - 1) * 0.8,
    z: rand() * DEPTH,
    rot: rand() * Math.PI * 2,
    spin: (rand() * 2 - 1) * 9,
    size: 0.6 + rand() * 0.6,
  }));

  let w = 0, h = 0, dpr = 1;
  let progress = 0, mx = 0, my = 0, raf = 0;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    draw();
  };

  const draw = () => {
    raf = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const env = envelopeAt(envelope, progress);
    if (env <= 0.001) return;
    const camZ = progress * 46;
    const f = Math.min(w, h) * 0.55;
    // far to near so near beans paint on top
    const list = beans
      .map((b) => {
        const rel = (((b.z - camZ) % DEPTH) + DEPTH) % DEPTH + 0.35;
        return { b, rel };
      })
      .sort((a, b) => b.rel - a.rel);
    for (const { b, rel } of list) {
      const s = 1 / rel;
      const px = w / 2 + (b.x * w * 0.45 + mx * 40) * s;
      const py = h / 2 + (b.y * h * 0.5 + my * 28) * s;
      const size = (f / 900) * 70 * b.size * s;
      if (size < 2 || px < -size * 2 || px > w + size * 2 || py < -size * 2 || py > h + size * 2) continue;
      // fade in from the distance and out as it passes the lens
      const depthAlpha = Math.min(1, (DEPTH - rel) / 2.5) * Math.min(1, (rel - 0.35) / 0.4);
      const a = env * Math.max(0, depthAlpha);
      if (a <= 0.01) continue;
      const sprite = rel < 1 || rel > 6.5 ? soft : sharp;
      const scale = (size / 132) * dpr;
      ctx.globalAlpha = a;
      ctx.setTransform(scale, 0, 0, scale, px * dpr, py * dpr);
      ctx.rotate(b.rot + progress * b.spin);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
    }
    ctx.globalAlpha = 1;
  };

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener("resize", resize);

  return {
    setProgress(p: number) {
      progress = p;
      schedule();
    },
    setMouse(x: number, y: number) {
      mx = x;
      my = y;
      schedule();
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
