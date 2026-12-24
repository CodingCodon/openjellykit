import { formatDuration, formatNumber, pluralize } from '@/lib/format';
import { defineStrings } from '@/lib/strings';

/** Every word this tool shows. Use them as s.<key>; lint rejects text written anywhere else. */
export const s = defineStrings('media/gif-to-video', {
  format: 'Format',
  mp4: 'MP4',
  webm: 'WebM',
  formatHelp: 'MP4 plays almost everywhere.',
  quality: 'Quality',
  small: 'Smaller file',
  standard: 'Standard',
  high: 'Higher',
  plays: 'Times to play',
  playsHelp: 'Repeats the GIF inside the video, to make a short one last longer.',
  background: 'Background',
  backgroundHelp: 'Shown where the GIF is transparent.',
  action: 'Convert to video',
  dropTitle: 'Drop animated GIFs here',
  dropHint: 'Each GIF becomes one MP4 or WebM video.',
  reading: 'Reading the GIF',
  encoding: 'Encoding the video',
  recording: (seconds: number) =>
    `Recording in real time: this takes ${formatDuration(seconds)}. Keep this tab in front.`,
  summary: (frames: number, seconds: number) =>
    `${pluralize(frames, 'frame')}, ${formatNumber(seconds, 2)} s`,
  summaryDamaged: (frames: number) =>
    `Damaged near the end: ${pluralize(frames, 'frame')} can be read`,
  summaryCapped: (frames: number) => `Very long: the first ${formatNumber(frames)} frames are used`,
  still: 'This GIF has only one frame, so there is no animation to turn into a video.',
  tooLong: (minutes: number) => `The video would last more than ${minutes} minutes.`,
  tooLongDetail: 'Set it to play fewer times, or use a shorter GIF.',
  made: (count: number) => `Made ${pluralize(count, 'video')}`,
  formatChanged: (asked: string, made: string) =>
    `This browser cannot write ${asked} video here, so ${made} was used instead.`,
});
