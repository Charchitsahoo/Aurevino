/**
 * Optional pre-rendered footage, scrubbed frame-by-frame by scroll.
 *
 * The journey ships with illustrated scenes. When real footage is ready (for example
 * a roaster drum or an espresso pour exported as a WebP image sequence into
 * /public/cinema/<name>/0001.webp …), add an entry here and the frames are drawn on
 * top of that scene's illustration, synced to the same timeline. Nothing loads
 * until the visitor gets close to the scene.
 */
export interface FrameSequence {
  /** URL of frame i (0-based) */
  src: (i: number) => string;
  count: number;
  /** timeline window (percent of the journey) the frames play across */
  start: number;
  end: number;
}

export const SEQUENCES: Partial<Record<"roast" | "espresso", FrameSequence>> = {
  // roast: { src: (i) => `/cinema/roast/${String(i + 1).padStart(4, "0")}.webp`, count: 120, start: 41, end: 51 },
  // espresso: { src: (i) => `/cinema/espresso/${String(i + 1).padStart(4, "0")}.webp`, count: 150, start: 53, end: 64 },
};

/** Draws the right frame of a sequence for a timeline time (percent). Loads lazily. */
export function createSequencePlayer(canvas: HTMLCanvasElement, seq: FrameSequence) {
  const ctx = canvas.getContext("2d")!;
  const frames: (HTMLImageElement | undefined)[] = new Array(seq.count);
  let loading = false;
  let last = -1;

  const load = () => {
    if (loading) return;
    loading = true;
    for (let i = 0; i < seq.count; i++) {
      const img = new Image();
      img.decoding = "async";
      img.src = seq.src(i);
      img.onload = () => {
        frames[i] = img;
        if (i === last) paint(i, true);
      };
    }
  };

  const paint = (i: number, force = false) => {
    if (i === last && !force) return;
    last = i;
    const img = frames[i];
    if (!img) return;
    const w = (canvas.width = canvas.clientWidth);
    const h = (canvas.height = canvas.clientHeight);
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight); // cover
    const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  };

  return (time: number) => {
    if (time > seq.start - 8 && time < seq.end + 4) load();
    if (time < seq.start || time > seq.end) return;
    const f = Math.round(((time - seq.start) / (seq.end - seq.start)) * (seq.count - 1));
    paint(Math.max(0, Math.min(seq.count - 1, f)));
  };
}
