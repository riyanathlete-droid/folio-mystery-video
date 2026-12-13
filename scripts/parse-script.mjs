import {readFileSync} from 'node:fs';

/** A "## " heading starts a narration block; every cue line is one visual beat. */
export const parseScript = (path) => {
  const blocks = [];
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (line.startsWith('## ')) blocks.push({title: line.slice(3).trim(), beats: []});
    else if (line.startsWith('[VISUAL CUE:')) {
      const m = /^\[VISUAL CUE:\s*([^\]]+)\]\s*(.+)$/.exec(line.trim());
      if (!m || !blocks.length) throw new Error(`Bad cue line in ${path}: ${line}`);
      const [type, ...args] = m[1].split('|').map((s) => s.trim());
      blocks[blocks.length - 1].beats.push({type, args, text: m[2].trim()});
    }
  }
  return blocks;
};
