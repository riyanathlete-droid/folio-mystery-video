export type Word = {t: string; s: number; e: number};
export type Beat = {type: string; args: string[]; start: number; end: number};
export type Timeline = {
  format: 'long' | 'short';
  fps: number;
  durationInFrames: number;
  audio: string | null;
  beats: Beat[];
  words: Word[];
  stock: {file: string; frames: number}[];
};
