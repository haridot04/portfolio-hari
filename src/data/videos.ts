import aiAvatar from '../assets/projects/ai-avatar.jpg';
import electionSong from '../assets/projects/election-song.jpg';

// `number` is the video's address, wtfhari.com/video/<number>. It belongs to the video for good:
// never change or reuse one, or links people have shared will open the wrong video. A new video
// takes the next unused number. Next: 7.
//
// Each file has two copies made from Hari's original: <name>-full.mp4, with sound, for the popup
// and the video's own page, and <name>-tile.mp4, silent and lighter, for the tile. The street food
// original is only 720px wide, so its tile uses fleefood.mp4, the copy the creatives gallery uses.
// <name>-share.jpg is the picture shown when the link is shared.
export type Video = { number: number; label: string } & (
  | { kind: 'video'; name: string; width: number; height: number; small?: true }
  | { kind: 'youtube'; id: string; thumb: ImageMetadata }
);

// In page order. The first three fill the left column on desktop, and the last three the right.
export const videos: Video[] = [
  { number: 1, kind: 'video', name: 'bangalore', width: 1920, height: 1080, label: 'Bangalore: we came here with dreams' },
  { number: 2, kind: 'youtube', id: 'XVUPj55aumM', thumb: aiAvatar, label: 'The Kerala Story 2025, AI avatar video' },
  { number: 3, kind: 'video', name: 'output-final', width: 1080, height: 1920, label: 'Things I keep on my shelf and have zero uses' },
  { number: 4, kind: 'video', name: 'letsmoveout', width: 1080, height: 1920, label: 'letsmoveout.show: Ammu, are you awake?' },
  { number: 5, kind: 'video', name: 'fleefood', width: 720, height: 306, label: 'Street food being cooked', small: true },
  { number: 6, kind: 'youtube', id: 'eB-T68A4UJk', thumb: electionSong, label: 'Election song 2021-22, GEC Thrissur' },
];

/** The still for a video file. */
export const poster = (v: { name: string; small?: true }) => `/videos/${v.name}-${v.small ? 'still' : 'poster'}.webp`;

/** The widest a video is shown, so small files aren't stretched until they look soft. */
export const maxWidth = (width: number) => Math.min(1280, Math.round(width * 1.35));
