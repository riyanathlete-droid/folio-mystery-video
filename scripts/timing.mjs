/**
 * Map the narrator's word timestamps back onto the written script, so captions keep
 * punctuation and each visual beat starts on its first spoken word.
 */
export const alignBlock = (beats, spoken, duration) => {
  const text = beats.map((b) => b.text).join(' ');
  const lower = text.toLowerCase();
  const tokens = [...text.matchAll(/\S+/g)].map((m) => ({t: m[0], at: m.index, end: m.index + m[0].length, s: null, e: null}));
  let cursor = 0;
  for (const word of spoken) {
    const at = lower.indexOf(word.text.toLowerCase(), cursor);
    if (at < 0 || at - cursor > 60) continue; // the voice sometimes rewrites a symbol or number
    cursor = at + word.text.length;
    for (const token of tokens) {
      if (token.end <= at || token.at >= cursor) continue;
      token.s = token.s ?? word.start;
      token.e = word.end;
    }
  }
  const missed = tokens.filter((t) => t.s === null).length;
  if (missed > tokens.length * 0.1) throw new Error(`Caption alignment failed: ${missed} of ${tokens.length} words unmatched`);
  // Fill any gaps between the neighbouring timestamps.
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].s !== null) continue;
    let j = i;
    while (j < tokens.length && tokens[j].s === null) j++;
    const from = i ? tokens[i - 1].e : 0;
    const to = j < tokens.length ? tokens[j].s : duration;
    for (let k = i; k < j; k++) {
      tokens[k].s = from + ((to - from) * (k - i)) / (j - i);
      tokens[k].e = from + ((to - from) * (k - i + 1)) / (j - i);
    }
  }
  let offset = 0;
  const starts = beats.map((b) => {
    const first = tokens.find((t) => t.at >= offset);
    offset += b.text.length + 1;
    return first.s;
  });
  return {tokens, starts};
};

/**
 * Choose the pause between blocks (and, only if needed, a small tempo change)
 * so the finished audio lands inside [min, max] seconds.
 */
export const fitDuration = (speech, gaps, {min, max, target, minGap, maxGap, tail}) => {
  let gap = gaps ? Math.min(maxGap, Math.max(minGap, (target - speech - tail) / gaps)) : 0;
  let tempo = 1;
  let total = speech + gap * gaps + tail;
  if (total > max - 1) {
    gap = minGap;
    tempo = Math.max(1, speech / (max - 2 - gap * gaps - tail));
  } else if (total < min + 1) {
    gap = maxGap;
    tempo = Math.min(1, speech / (min + 2 - gap * gaps - tail));
  }
  total = speech / tempo + gap * gaps + tail;
  if (tempo < 0.9 || tempo > 1.12 || total < min || total > max) {
    throw new Error(`Cannot fit ${speech.toFixed(1)}s of speech into ${min}-${max}s; edit the script length`);
  }
  return {gap, tempo, total};
};
