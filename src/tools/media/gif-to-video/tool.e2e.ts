import type { Page } from '@playwright/test';
import { bytesSource, readMediaContainer } from '@/engines/media-container';
import {
  askEncodersInPage,
  capabilitiesFromAnswers,
  decideOutput,
  probeVideoInPage,
  renderProbeCandidates,
  type Container,
} from '@/engines/video-render';
import { expect, openTool, savedFile, test, watchPage } from '@e2e/support';

test.describe.configure({ timeout: 90_000 });

/** What this browser, asked the tool's own questions, will do. Nothing is assumed about any. */
async function expected(page: Page, container: Container, frameRate: number) {
  const candidates = renderProbeCandidates({ width: 64, height: 32, frameRate, channels: 0 });
  const answers = await page.evaluate(askEncodersInPage, candidates);
  return decideOutput({ container, sound: false }, capabilitiesFromAnswers(candidates, answers));
}

/**
 * A 64 × 32 GIF of full frames, each with its left half one palette colour and its right half
 * transparent (index 3). Literal LZW codes only, a clear code before each pair, so it needs no
 * encoder. Palette: red, blue, green, white.
 */
function makeGif(frames: { colour: number; delayCs: number }[]): Buffer {
  const bytes: number[] = [...Buffer.from('GIF89a'), 64, 0, 32, 0, 0xf1, 0, 0];
  bytes.push(255, 0, 0, 0, 0, 255, 0, 255, 0, 255, 255, 255);
  for (const { colour, delayCs } of frames) {
    // Disposal 2 (clear), transparent index 3.
    bytes.push(0x21, 0xf9, 4, 0x09, delayCs, 0, 3, 0);
    bytes.push(0x2c, 0, 0, 0, 0, 64, 0, 32, 0, 0, 2);
    const data: number[] = [];
    let datum = 0;
    let bits = 0;
    const put = (value: number) => {
      datum |= value << bits;
      bits += 3;
      while (bits >= 8) {
        data.push(datum & 0xff);
        datum >>>= 8;
        bits -= 8;
      }
    };
    for (let i = 0; i < 64 * 32; i += 2) {
      const index = i % 64 < 32 ? colour : 3;
      put(4);
      put(index);
      put(index);
    }
    put(5);
    if (bits > 0) data.push(datum & 0xff);
    for (let i = 0; i < data.length; i += 255) {
      const block = data.slice(i, i + 255);
      bytes.push(block.length, ...block);
    }
    bytes.push(0);
  }
  bytes.push(0x3b);
  return Buffer.from(bytes);
}

const isRed = ([r = 0, g = 0, b = 0]: number[]) => r > 150 && g < 100 && b < 100;
const isBlue = ([r = 0, g = 0, b = 0]: number[]) => b > 150 && r < 100 && g < 100;
const isWhite = (rgb: number[]) => rgb.every((v) => v > 215);

async function add(page: Page, name: string, buffer: Buffer) {
  await page.locator('input[type="file"]').setInputFiles({ name, mimeType: 'image/gif', buffer });
}

for (const container of ['mp4', 'webm'] as const) {
  test(`makes a ${container} with the GIF’s timing, repeated, on the background`, async ({
    page,
  }) => {
    const watch = watchPage(page);
    await openTool(page, 'media/gif-to-video');
    // Red for 0.2 s then blue for 0.6 s, twice: 1.6 s, ending on blue.
    const gif = makeGif([
      { colour: 0, delayCs: 20 },
      { colour: 1, delayCs: 60 },
    ]);
    await add(page, 'dots.gif', gif);
    await expect(page.getByText('2 frames, 0.8 s')).toBeVisible();
    if (container === 'webm') await page.getByText('WebM', { exact: true }).click();
    await page.getByRole('textbox', { name: 'Times to play' }).fill('2');
    const decision = await expected(page, container, 10);
    await page.getByRole('button', { name: 'Convert to video' }).click();
    if (decision.kind === 'refuse') {
      await expect(page.getByText('This browser cannot make video files.')).toBeVisible();
      return;
    }
    const save = page.getByRole('button', { name: /^Save dots\./ }).first();
    await expect(save).toBeVisible({ timeout: 40_000 });
    if (decision.container !== container) {
      await expect(page.getByText(/This browser cannot write .* video here/).first()).toBeVisible();
    }
    const { name, bytes } = await savedFile(page, () => save.click());
    expect(name).toBe(`dots.${decision.container}`);
    const info = await readMediaContainer(bytesSource(new Uint8Array(bytes)));
    expect(info.tracks.map((track) => track.kind)).toEqual(['video']);
    expect(info.tracks[0]).toMatchObject({ width: 64, height: 32 });
    if (decision.kind === 'encode') {
      expect(Math.abs((info.durationSeconds ?? 0) - 1.6)).toBeLessThan(0.11);
    }
    const points: [number, number][] = [
      [0.25, 0.5],
      [0.75, 0.5],
    ];
    const seen = await page.evaluate(probeVideoInPage, {
      base64: bytes.toString('base64'),
      type:
        decision.container === 'mp4'
          ? 'video/mp4; codecs="avc1.42E01E"'
          : 'video/webm; codecs="vp8"',
      points,
    });
    if (seen.canPlay) {
      const [left = [], right = []] = seen.samples;
      expect(isBlue(left) || isRed(left), `left ${left.join()}`).toBe(true);
      expect(isWhite(right), `right ${right.join()}`).toBe(true);
    }
    watch.assertClean();
  });
}

test('refuses a GIF that does not move', async ({ page }) => {
  await openTool(page, 'media/gif-to-video');
  await add(page, 'still.gif', makeGif([{ colour: 0, delayCs: 10 }]));
  await page.getByRole('button', { name: 'Convert to video' }).click();
  await expect(page.getByText(/only one frame/).first()).toBeVisible();
});
