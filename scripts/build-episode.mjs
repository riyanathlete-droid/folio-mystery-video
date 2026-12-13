/**
 * node scripts/build-episode.mjs            narrate both scripts and write timelines
 * node scripts/build-episode.mjs --fake-tts same, with silent audio (offline test)
 */
import {execFileSync} from 'node:child_process';
import {createWriteStream, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {parseScript} from './parse-script.mjs';
import {alignBlock, fitDuration} from './timing.mjs';

const FPS = 60;
const RATE = 48000;
const fake = process.argv.includes('--fake-tts');
const GEN = 'public/generated';
mkdirSync(GEN, {recursive: true});
mkdirSync('build', {recursive: true});
mkdirSync('public/stock', {recursive: true});

const ffmpeg = (...args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const seconds = (file) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());

ffmpeg('-f', 'lavfi', '-i', 'color=c=gray:s=512x512', '-vf', 'noise=alls=70:allf=u,format=gray', '-frames:v', '1', `${GEN}/grain.png`);

const narrate = (name, blocks) => {
  const jobs = blocks.map((b, i) => ({
    text: b.beats.map((x) => x.text).join(' '),
    mp3: `build/${name}-${i}.mp3`,
    json: `build/${name}-${i}.json`,
  }));
  if (fake) {
    for (const job of jobs) {
      const words = job.text.split(/\s+/).map((w, i) => ({text: w.replace(/^[^\w$]+|[^\w%]+$/g, ''), start: i * 0.4, end: i * 0.4 + 0.34}));
      writeFileSync(job.json, JSON.stringify(words));
      ffmpeg('-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', String(words.length * 0.4 + 0.1), job.mp3);
    }
  } else {
    writeFileSync(`build/${name}-jobs.json`, JSON.stringify(jobs));
    execFileSync('python3', ['scripts/tts.py', `build/${name}-jobs.json`], {stdio: 'inherit'});
  }
  return jobs.map((job) => {
    const spoken = JSON.parse(readFileSync(job.json, 'utf8'));
    // Trim the silence after the last word so our own pauses control the pacing.
    const duration = Math.min(seconds(job.mp3), spoken[spoken.length - 1].end + 0.25);
    return {mp3: job.mp3, spoken, duration};
  });
};

const build = (format, scriptPath, limits) => {
  const blocks = parseScript(scriptPath);
  const audio = narrate(format, blocks);
  const speech = audio.reduce((sum, a) => sum + a.duration, 0);
  const {gap, tempo, total} = fitDuration(speech, blocks.length - 1, limits);
  if (tempo !== 1) console.warn(`${format}: tempo adjusted to ${tempo.toFixed(3)} to hit the target length`);

  const beats = [];
  const words = [];
  const parts = [];
  let clock = 0;
  blocks.forEach((block, i) => {
    const {mp3, spoken, duration} = audio[i];
    const {tokens, starts} = alignBlock(block.beats, spoken, duration);
    const length = duration / tempo + (i < blocks.length - 1 ? gap : limits.tail);
    const wav = `build/${format}-${i}.wav`;
    ffmpeg('-i', mp3, '-af', `atrim=0:${duration},atempo=${tempo},apad`, '-t', length.toFixed(4), '-ar', String(RATE), '-ac', '2', wav);
    parts.push(`file '${format}-${i}.wav'`);
    block.beats.forEach((b, k) => {
      // The first beat of a block starts with the block, covering the pause before the voice.
      const at = k === 0 ? clock : clock + starts[k] / tempo;
      beats.push({type: b.type, args: b.args, start: Math.round(at * FPS)});
    });
    for (const t of tokens) words.push({t: t.t, s: Math.round((clock + t.s / tempo) * FPS), e: Math.round((clock + t.e / tempo) * FPS)});
    clock += length;
  });

  const durationInFrames = Math.round(clock * FPS);
  beats.forEach((b, i) => (b.end = i + 1 < beats.length ? beats[i + 1].start : durationInFrames));

  writeFileSync(`build/${format}-list.txt`, parts.join('\n'));
  ffmpeg('-f', 'concat', '-safe', '0', '-i', `build/${format}-list.txt`, '-c', 'copy', `build/${format}-voice.wav`);
  // A quiet synthesized drone sits under the voice; then loudness is normalised for YouTube.
  ffmpeg('-i', `build/${format}-voice.wav`, '-f', 'lavfi', '-i', `sine=frequency=55:sample_rate=${RATE}`, '-f', 'lavfi', '-i', `sine=frequency=82.4:sample_rate=${RATE}`,
    '-filter_complex', '[1:a]volume=0.09[a];[2:a]volume=0.05,tremolo=f=0.12:d=0.7[b];[0:a][a][b]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11',
    '-ar', String(RATE), `${GEN}/${format}.wav`);

  console.log(`${format}: ${(durationInFrames / FPS).toFixed(1)}s, ${beats.length} beats, speech ${speech.toFixed(1)}s (target ${total.toFixed(1)}s)`);
  return {format, fps: FPS, durationInFrames, audio: `generated/${format}.wav`, beats, words, stock: []};
};

/** Optional: a few free Pexels clips behind the graphics. Skipped without PEXELS_API_KEY. */
const fetchStock = async (orientation) => {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return [];
  const clips = [];
  for (const query of ['luxury boutique window', 'city street at night', 'old ledger paper', 'people waiting in line']) {
    try {
      const res = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&orientation=${orientation}&per_page=3`, {headers: {Authorization: key}});
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const video = (await res.json()).videos.find((v) => v.duration >= 6);
      const file = video?.video_files.filter((f) => f.file_type === 'video/mp4' && f.height).sort((a, b) => a.height - b.height).find((f) => f.height >= 720);
      if (!file) continue;
      const name = `stock/${orientation}-${video.id}.mp4`;
      await pipeline(Readable.fromWeb((await fetch(file.link)).body), createWriteStream(`public/${name}`));
      clips.push({file: name, frames: Math.floor((seconds(`public/${name}`) - 0.2) * FPS)});
    } catch (err) {
      console.warn(`Pexels "${query}" skipped: ${err.message}`);
    }
  }
  return clips;
};

const jobs = [
  ['long', 'script/long.md', {min: 480, max: 600, target: 545, minGap: 0.6, maxGap: 2.5, tail: 6}, 'landscape'],
  ['short', 'script/short.md', {min: 45, max: 55, target: 51, minGap: 0.2, maxGap: 0.6, tail: 1.2}, 'portrait'],
];
for (const [format, script, limits, orientation] of jobs) {
  // In fake mode the voice length is made up, so the real limits are not enforced.
  const timeline = build(format, script, fake ? {...limits, min: 0, max: 9999} : limits);
  timeline.stock = await fetchStock(orientation);
  writeFileSync(`${GEN}/${format}.json`, JSON.stringify({timeline}));
}
