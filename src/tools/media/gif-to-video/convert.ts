/** Making the video in the browser: pictures decoded in a worker, one at a time, as drawn. */
import { readGif } from '@/engines/gif-decode';
import { releaseCanvas } from '@/engines/image-canvas';
import { renderVideo } from '@/engines/video-render';
import { baseName, context2d, createCanvas, readBytes, type OutputFile } from '@/lib/files';
import { code } from '@/lib/strings';
import { createWorkerClient, transfer } from '@/lib/worker';
import type { FramesWorkerApi } from './frames.worker';
import { MAX_FRAMES, planVideo } from './logic';
import type { Options } from './options';
import { s } from './strings';

export type ConvertContext = {
  signal: AbortSignal;
  progress: (fraction: number | null, label?: string) => void;
};

export async function gifToVideo(
  file: File,
  options: Options,
  { signal, progress }: ConvertContext,
): Promise<OutputFile> {
  progress(null, s.reading);
  const bytes = await readBytes(file);
  signal.throwIfAborted();
  const gif = readGif(bytes, { maxFrames: MAX_FRAMES });
  const plan = planVideo(gif, options.plays);
  const { placement } = plan;
  // A worker of its own: it holds this GIF between calls, and goes when the video is made.
  const worker = createWorkerClient<FramesWorkerApi>(
    () => new Worker(new URL('./frames.worker.ts', import.meta.url), { type: 'module' }),
    { idleMs: 0 },
  );
  const canvas = createCanvas(gif.width, gif.height);
  try {
    const picture = context2d(canvas);
    await worker.run((api) => api.open(transfer(bytes, [bytes.buffer as ArrayBuffer])), signal);
    let shown = -1;
    let label: string = s.encoding;
    const { blob, report } = await renderVideo({
      width: placement.width,
      height: placement.height,
      frameRate: plan.frameRate,
      seconds: plan.seconds,
      container: options.format,
      quality: options.quality,
      signal,
      onStart: ({ method, seconds }) => {
        if (method === 'record') label = s.recording(seconds);
        progress(0, label);
      },
      onProgress: (fraction) => progress(fraction, label),
      draw: async (context, time) => {
        const index = plan.frameAt(time);
        if (index !== shown) {
          const rgba = await worker.run((api) => api.picture(index), signal);
          picture.putImageData(
            new ImageData(rgba as Uint8ClampedArray<ArrayBuffer>, gif.width, gif.height),
            0,
            0,
          );
          shown = index;
        }
        context.fillStyle = options.background;
        context.fillRect(0, 0, placement.width, placement.height);
        context.imageSmoothingEnabled = !placement.enlarged;
        context.imageSmoothingQuality = 'high';
        context.drawImage(
          canvas,
          placement.x,
          placement.y,
          placement.drawWidth,
          placement.drawHeight,
        );
      },
    });
    return { name: code`${baseName(file.name)}.${report.extension}`, blob };
  } finally {
    worker.terminate();
    releaseCanvas(canvas);
  }
}
