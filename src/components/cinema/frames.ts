/*
 * Keeps the scroll video smooth.
 * All frames are downloaded as small files, but only the ones near the current
 * position are decoded, away from the main thread, and the rest are released.
 */
const AHEAD = 14; // decoded frames kept on each side of the current one
const PARALLEL = 6; // downloads at the same time

export function createFrames(url: (index: number) => string, count: number, onProgress: (done: number) => void, onReady: () => void) {
  const files: (Blob | undefined)[] = [];
  const pictures = new Map<number, ImageBitmap>();
  const decoding = new Set<number>();
  let centre = 0;
  let done = 0;
  let next = 0;
  let stopped = false;
  let started = false;

  const near = (i: number) => Math.abs(i - centre) <= AHEAD;

  function decode(i: number) {
    const file = files[i];
    if (!file || pictures.has(i) || decoding.has(i)) return;
    decoding.add(i);
    createImageBitmap(file)
      .then((picture) => {
        if (stopped || !near(i)) return picture.close();
        pictures.set(i, picture);
        onReady();
      })
      .catch(() => {})
      .finally(() => decoding.delete(i));
  }

  function focus(index: number) {
    centre = index;
    pictures.forEach((picture, i) => {
      if (near(i)) return;
      picture.close();
      pictures.delete(i);
    });
    // closest first
    for (let step = 0; step <= AHEAD; step++) {
      if (index + step < count) decode(index + step);
      if (step && index - step >= 0) decode(index - step);
    }
  }

  async function download() {
    while (!stopped && next < count) {
      const i = next++;
      try {
        const response = await fetch(url(i));
        if (response.ok) files[i] = await response.blob();
      } catch {
        // a missing frame is covered by its neighbours
      }
      if (stopped) return;
      onProgress(++done);
      if (near(i)) decode(i);
    }
  }

  return {
    start() {
      if (started) return;
      started = true;
      for (let n = 0; n < PARALLEL; n++) download();
    },
    focus,
    /* the wanted picture, or the closest one that is ready */
    get(index: number) {
      for (let step = 0; step < count; step++) {
        const picture = pictures.get(index - step) ?? pictures.get(index + step);
        if (picture) return picture;
      }
    },
    dispose() {
      stopped = true;
      pictures.forEach((picture) => picture.close());
      pictures.clear();
    },
  };
}
