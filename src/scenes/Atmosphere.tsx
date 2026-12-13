import React from 'react';
import {AbsoluteFill, Loop, OffthreadVideo, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';

/** Background: emerald, optional stock layer, ledger grid, dust motes, vignette, film grain. */
export const Atmosphere: React.FC<{seed: number; stock?: {file: string; frames: number}}> = ({seed, stock}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const drift = (f * 0.35) % 80;
  const grain = Math.floor(f / 4);
  return (
    <AbsoluteFill style={{backgroundColor: C.emerald, overflow: 'hidden'}}>
      {stock ? (
        <AbsoluteFill style={{opacity: 0.16, mixBlendMode: 'luminosity'}}>
          <Loop durationInFrames={stock.frames}>
            <OffthreadVideo muted src={staticFile(stock.file)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </Loop>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{
        opacity: 0.07,
        backgroundImage: `linear-gradient(${C.cream} 2px, transparent 2px), linear-gradient(90deg, ${C.gold} 1px, transparent 1px)`,
        backgroundSize: '80px 80px',
        transform: `translate(${-drift}px, ${-drift / 2}px) scale(1.15)`,
      }} />
      {new Array(28).fill(0).map((_, i) => {
        const x = random(`x${seed}-${i}`) * width;
        const y = (random(`y${seed}-${i}`) * height - f * (0.2 + random(`v${i}`) * 0.6) + height) % height;
        const s = 2 + random(`s${i}`) * 5;
        return <div key={i} style={{position: 'absolute', left: x + Math.sin((f + i * 30) / 70) * 24, top: y,
          width: s, height: s, borderRadius: s, background: C.gold, opacity: 0.18 + random(`o${i}`) * 0.3}} />;
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 35%, rgba(1,20,15,0.82) 100%)'}} />
      <AbsoluteFill style={{
        opacity: 0.09, mixBlendMode: 'overlay', backgroundImage: `url(${staticFile('generated/grain.png')})`,
        backgroundPosition: `${Math.floor(random(`gx${grain}`) * 512)}px ${Math.floor(random(`gy${grain}`) * 512)}px`,
      }} />
    </AbsoluteFill>
  );
};
