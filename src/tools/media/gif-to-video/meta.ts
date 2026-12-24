import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'gif-to-video',
  category: 'media',
  title: 'GIF to Video Converter',
  description:
    'Turn an animated GIF into an MP4 or WebM video with its original timing, looped as many times as you like, on any background.',
  intro:
    'Make a real video from an animated GIF, for the places that take videos but not GIFs: slides, video editors, social posts and messaging apps. Choose MP4 or WebM, the quality, and how many times the animation plays, so a one-second GIF can fill ten seconds. Several GIFs can be converted in one go.\n\nEvery frame stays on screen as long as it does when a browser plays the GIF, even when the delays differ from frame to frame. Video has no transparency here, so see-through areas are filled with a background colour you pick. The GIF is read and the video encoded on your own device.',
  keywords: [
    'gif to mp4',
    'gif to webm',
    'gif to movie',
    'convert gif to mp4',
    'animated gif',
    'gif to clip',
    'loop gif as video',
    'gif for powerpoint',
    'gif for instagram',
  ],
  related: [
    'media/video-to-gif',
    'media/images-to-video',
    'media/video-looper',
    'media/gif-frame-extractor',
    'image/gif-speed-changer',
    'media/compress-video',
  ],
  flags: { needsWorker: true },
  howItWorks: [
    'The GIF is decoded in the background, one whole picture at a time, each frame drawn over what the one before it left, so a long GIF does not fill the memory.',
    'A video has one steady frame rate and a GIF does not. The rate is chosen so that every delay is a whole number of video frames where that takes 50 a second or fewer; otherwise 50 is used and each change lands within a hundredth of a second of its place, without drifting.',
    'Each picture is drawn over the background colour and encoded by your browser: H.264 in MP4, or VP9 (VP8 where VP9 is missing) in WebM.',
  ],
  faq: [
    {
      q: 'Why did I get a WebM when I asked for an MP4?',
      a: 'Your browser has no H.264 encoder that a page can use at that size, so the video was written in the other format rather than not at all, and the result says so. Another browser may make the MP4.',
    },
    {
      q: 'Will the video loop by itself, like the GIF does?',
      a: 'No. Whether a video repeats is up to the player, not the file. Set how many times the GIF plays to make the video itself longer.',
    },
    {
      q: 'What happens to a transparent background?',
      a: 'It is filled with the background colour, white unless you change it. Pick the colour of the slide or page the video will sit on and it will blend in.',
    },
    {
      q: 'Does the picture change size?',
      a: 'Normally not. Video needs even sides, so a GIF with an odd width or height loses its last column or row of pixels. A GIF with a side over 3,840 pixels is scaled down, and one with a side under 16 pixels is enlarged.',
    },
    {
      q: 'Is there a limit?',
      a: 'Each GIF can be up to 100 MB and 4096 × 4096 pixels, the first 5,000 frames are read, and the finished video can last up to 10 minutes.',
    },
  ],
  accepts: {
    kinds: ['image/gif'],
    action: 'Convert to video',
    intent: 'convert',
    relevance: 60,
    bestFor: ['image/gif'],
    boostWhen: ['animated'],
    demoteWhen: ['static'],
  },
  produces: { kinds: ['video/mp4', 'video/webm'] },
  limits: { maxInputBytes: 100 * 1024 * 1024, maxFiles: 50, maxTotalBytes: 500 * 1024 * 1024 },
});
