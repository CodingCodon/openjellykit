import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

/** The tool's options. Kept here, free of React, so a preset route can be checked against them. */
export const fields = {
  format: field.segmented(s.format, { mp4: s.mp4, webm: s.webm }, 'mp4', { help: s.formatHelp }),
  quality: field.segmented(
    s.quality,
    { small: s.small, standard: s.standard, high: s.high },
    'standard',
  ),
  plays: field.number(s.plays, 1, { min: 1, max: 100, step: 1, help: s.playsHelp }),
  background: field.color(s.background, '#ffffff', { help: s.backgroundHelp }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
