import { describe, expect, it } from 'vitest';
import type { GifFrame } from '@/engines/gif-decode';
import { frameCount } from '@/engines/video-render';
import { chooseFrameRate, formatNotice, MAX_RATE, placePicture, planVideo } from './logic';

const gif = (delays: number[], width = 40, height = 30) => ({
  width,
  height,
  frames: delays.map((delayMs) => ({ delayMs }) as GifFrame),
});

/** How many video frames show each GIF frame, in order of appearance. */
function runs(delays: number[], plays = 1): [number, number][] {
  const plan = planVideo(gif(delays), plays);
  const out: [number, number][] = [];
  for (let i = 0; i < frameCount(plan.seconds, plan.frameRate); i += 1) {
    const index = plan.frameAt(i / plan.frameRate);
    const last = out.at(-1);
    if (last && last[0] === index) last[1] += 1;
    else out.push([index, 1]);
  }
  return out;
}

describe('chooseFrameRate', () => {
  it('fits every delay exactly where it can', () => {
    expect(chooseFrameRate([100, 100])).toBe(10);
    expect(chooseFrameRate([40, 80])).toBe(25);
    expect(chooseFrameRate([30, 30])).toBeCloseTo(33.333, 2);
    expect(chooseFrameRate([20])).toBe(50);
  });
  it('raises slow GIFs by whole steps', () => {
    expect(chooseFrameRate([1000, 2000])).toBe(10);
    expect(chooseFrameRate([5000])).toBe(10);
    expect(chooseFrameRate([150])).toBeCloseTo(13.333, 2);
  });
  it('stops at the fastest rate for uneven delays', () => {
    expect(chooseFrameRate([30, 40])).toBe(MAX_RATE);
    expect(chooseFrameRate([])).toBe(MAX_RATE);
  });
});

describe('planVideo', () => {
  it('holds each frame for its own delay', () => {
    expect(runs([100, 200, 300])).toEqual([
      [0, 1],
      [1, 2],
      [2, 3],
    ]);
  });
  it('shows delays under 20 ms for 100 ms, as browsers do', () => {
    expect(planVideo(gif([0, 10]), 1).seconds).toBeCloseTo(0.2);
  });
  it('repeats the GIF', () => {
    expect(planVideo(gif([100, 200]), 3).seconds).toBeCloseTo(0.9);
    expect(runs([100, 200], 2).map(([index]) => index)).toEqual([0, 1, 0, 1]);
  });
  it('never drops a frame or drifts when the rate cannot fit the delays', () => {
    const delays = Array.from({ length: 300 }, (_, i) => [30, 70, 20, 50][i % 4] as number);
    const shown = runs(delays);
    expect(shown.map(([index]) => index)).toEqual(delays.map((_, i) => i));
    let ideal = 0;
    let actual = 0;
    shown.forEach(([, count], i) => {
      ideal += delays[i] as number;
      actual += (count * 1000) / MAX_RATE;
      expect(Math.abs(actual - ideal)).toBeLessThanOrEqual(10.001);
    });
  });
  it('holds exact timing over many plays at a fractional rate', () => {
    expect(runs([30, 60, 30], 50).every(([i, n]) => n === (i === 1 ? 2 : i === 0 ? 1 : 1))).toBe(
      true,
    );
  });
  it('ends on the last frame', () => {
    expect(runs([30, 40, 20], 1).at(-1)?.[0]).toBe(2);
  });
  it('refuses stills and videos that are too long', () => {
    expect(() => planVideo(gif([100]), 1)).toThrow(/only one frame/);
    expect(() => planVideo(gif([60_000, 60_000]), 6)).toThrow(/more than 10 minutes/);
    expect(planVideo(gif([60_000, 60_000]), 5).seconds).toBe(600);
  });
});

describe('placePicture', () => {
  it('keeps the size, less the last pixel of an odd side', () => {
    expect(placePicture(480, 270)).toMatchObject({ width: 480, height: 270, x: 0, y: 0 });
    expect(placePicture(101, 75)).toEqual({
      width: 100,
      height: 74,
      x: 0,
      y: 0,
      drawWidth: 101,
      drawHeight: 75,
      enlarged: false,
    });
  });
  it('scales large GIFs down', () => {
    expect(placePicture(4096, 2048)).toMatchObject({ width: 3840, height: 1920, enlarged: false });
  });
  it('enlarges tiny ones by a whole number', () => {
    expect(placePicture(3, 2)).toMatchObject({ width: 24, height: 16, enlarged: true });
  });
  it('always gives even sides the encoder takes', () => {
    for (const [w, h] of [
      [1, 1],
      [4096, 1],
      [2000, 3],
      [15, 4096],
      [17, 17],
    ] as const) {
      const at = placePicture(w, h);
      for (const side of [at.width, at.height]) {
        expect(side % 2).toBe(0);
        expect(side).toBeGreaterThanOrEqual(16);
        expect(side).toBeLessThanOrEqual(3840);
      }
    }
    expect(placePicture(2000, 3)).toMatchObject({ height: 16, y: 6, drawHeight: 3 });
  });
});

describe('formatNotice', () => {
  it('speaks up only when the format changed', () => {
    expect(formatNotice('mp4', ['a.mp4'])).toBeNull();
    expect(formatNotice('mp4', ['a.webm'])?.detail).toMatch(/cannot write MP4.*WebM/);
  });
});
