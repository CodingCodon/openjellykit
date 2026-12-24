import { shownDelayMs, shownDurationMs, type GifFile } from '@/engines/gif-decode';
import { MAX_SIDE, MIN_SIDE } from '@/engines/video-render';
import { ToolError } from '@/lib/errors';
import { s } from './strings';

/** The most frames read from one file. */
export const MAX_FRAMES = 5000;
/** The longest video made. */
export const MAX_MINUTES = 10;
/** Browsers show no GIF frame for less than 20 ms, so 50 a second misses none. */
export const MAX_RATE = 50;
/** Some players handle slower videos badly; a slow GIF repeats its frames instead. */
export const MIN_RATE = 10;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * The frame rate that shows every delay as a whole number of video frames, raised by whole steps
 * to at least `MIN_RATE`. Where that would take more than `MAX_RATE`, `MAX_RATE`: each change is
 * then within half a video frame (10 ms) of its place.
 */
export function chooseFrameRate(delaysMs: readonly number[]): number {
  const step = delaysMs.reduce(gcd, 0);
  if (step <= 0 || 1000 / step > MAX_RATE) return MAX_RATE;
  return (1000 / step) * Math.ceil((MIN_RATE * step) / 1000);
}

/** Where the picture goes in the video. */
export type Placement = {
  /** The video's size: even sides the encoder takes. */
  width: number;
  height: number;
  x: number;
  y: number;
  drawWidth: number;
  drawHeight: number;
  /** Enlarged by a whole number: keep its pixels sharp. */
  enlarged: boolean;
};

/**
 * The GIF at its own size where the encoder takes it, losing the last column or row of an odd
 * side. Larger ones are scaled down; ones with a tiny side are enlarged by a whole number, and
 * centred on the background if they are too thin even then.
 */
export function placePicture(width: number, height: number): Placement {
  const longest = Math.max(width, height);
  const shortest = Math.min(width, height);
  let scale = 1;
  if (longest > MAX_SIDE) scale = MAX_SIDE / longest;
  else if (shortest < MIN_SIDE) {
    scale = Math.max(1, Math.min(Math.ceil(MIN_SIDE / shortest), Math.floor(MAX_SIDE / longest)));
  }
  const drawWidth = Math.max(1, Math.round(width * scale));
  const drawHeight = Math.max(1, Math.round(height * scale));
  const side = (drawn: number) => Math.max(MIN_SIDE, Math.floor(drawn / 2) * 2);
  const offset = (frame: number, drawn: number) => Math.max(0, Math.floor((frame - drawn) / 2));
  const frame = { width: side(drawWidth), height: side(drawHeight) };
  return {
    ...frame,
    x: offset(frame.width, drawWidth),
    y: offset(frame.height, drawHeight),
    drawWidth,
    drawHeight,
    enlarged: scale > 1,
  };
}

export type VideoPlan = {
  frameRate: number;
  seconds: number;
  placement: Placement;
  /** The GIF frame on show for the video frame that starts at `seconds`. */
  frameAt: (seconds: number) => number;
};

/** Timing and size of the video. Throws a `ToolError` for a still GIF or too long a video. */
export function planVideo(
  gif: Pick<GifFile, 'width' | 'height' | 'frames'>,
  plays: number,
): VideoPlan {
  if (gif.frames.length < 2) throw new ToolError(s.still);
  const delays = gif.frames.map((frame) => shownDelayMs(frame.delayMs));
  const ends: number[] = [];
  let onePlay = 0;
  for (const delay of delays) ends.push((onePlay += delay));
  const total = onePlay * Math.max(1, Math.round(plays));
  if (total > MAX_MINUTES * 60_000) {
    throw new ToolError(s.tooLong(MAX_MINUTES), { detail: s.tooLongDetail });
  }
  const frameRate = chooseFrameRate(delays);
  return {
    frameRate,
    seconds: total / 1000,
    placement: placePicture(gif.width, gif.height),
    frameAt: (seconds) => {
      // The middle of the video frame decides, so changes round to the nearest one. Rounded to
      // a microsecond: 0.1 + 0.2 must not land before 0.3.
      const middle = Math.round((seconds * 1000 + 500 / frameRate) * 1000) / 1000;
      if (middle >= total) return ends.length - 1;
      const time = middle % onePlay;
      let low = 0;
      let high = ends.length - 1;
      while (low < high) {
        const mid = (low + high) >> 1;
        if ((ends[mid] as number) > time) high = mid;
        else low = mid + 1;
      }
      return low;
    },
  };
}

/** A one-line summary of a GIF: frames, and one play's length as browsers show it. */
export function summarize(gif: GifFile): string {
  if (gif.capped) return s.summaryCapped(gif.frames.length);
  if (gif.truncated) return s.summaryDamaged(gif.frames.length);
  return s.summary(gif.frames.length, shownDurationMs(gif) / 1000);
}

/** What to say when some videos are not in the format asked for; null when all are. */
export function formatNotice(
  asked: 'mp4' | 'webm',
  names: readonly string[],
): { headline: string; detail: string } | null {
  if (names.every((name) => name.endsWith(`.${asked}`))) return null;
  const [from, to] = asked === 'mp4' ? [s.mp4, s.webm] : [s.webm, s.mp4];
  return { headline: s.made(names.length), detail: s.formatChanged(from, to) };
}
