'use client';

import { readGif } from '@/engines/gif-decode';
import { oneAtATime } from '@/engines/image-canvas';
import { readBytes } from '@/lib/files';
import { FileConverterShell } from '@/shells';
import { formatNotice, MAX_FRAMES, summarize } from './logic';
import { fields } from './options';
import { s } from './strings';

const describe = oneAtATime(async (file: File): Promise<string | undefined> => {
  try {
    return summarize(readGif(await readBytes(file), { maxFrames: MAX_FRAMES }));
  } catch {
    // The conversion says what is wrong with the file, in full.
    return undefined;
  }
});

export default function GifToVideo() {
  return (
    <FileConverterShell
      fields={fields}
      thumbnails
      actionLabel={s.action}
      dropTitle={s.dropTitle}
      dropHint={s.dropHint}
      zipName="videos.zip"
      describe={describe}
      headline={({ outputs, options }) =>
        formatNotice(
          options.format,
          outputs.map((output) => output.name),
        )
      }
      convert={async (file, options, context) => {
        const { gifToVideo } = await import('./convert');
        return gifToVideo(file, options, context);
      }}
    />
  );
}
