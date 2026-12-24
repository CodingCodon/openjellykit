import { composeGif, readGif, type ComposedFrame, type GifFile } from '@/engines/gif-decode';
import { exposeWorker, transfer } from '@/lib/worker';
import { MAX_FRAMES } from './logic';

/** One GIF per worker, decoded forwards as its frames are asked for. */
let gif: GifFile | null = null;
let frames: Iterator<ComposedFrame, void> | null = null;
let next = 0;

function open(bytes: Uint8Array): void {
  gif = readGif(bytes, { maxFrames: MAX_FRAMES });
  frames = null;
}

/** The whole picture at `index`, as RGBA. Going back (another play) decodes from the start. */
function picture(index: number): Uint8ClampedArray {
  if (!gif) throw new Error('open first');
  if (!frames || index < next) {
    frames = composeGif(gif);
    next = 0;
  }
  for (;;) {
    const step = frames.next();
    if (step.done) throw new RangeError('frame');
    next = step.value.index + 1;
    if (step.value.index === index) {
      return transfer(step.value.rgba, [step.value.rgba.buffer]);
    }
  }
}

const api = { open, picture };
export type FramesWorkerApi = typeof api;
exposeWorker(api);
