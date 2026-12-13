import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Atmosphere} from './Atmosphere';
import {Graphic} from './graphics';
import {CAMERA, TRANSITIONS} from './motion';
import {C} from '../theme';
import type {Beat, Timeline} from '../types';

export const TRANSITION_FRAMES = 20;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const BeatScene: React.FC<{beat: Beat; index: number; timeline: Timeline}> = ({beat, index, timeline}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const vertical = timeline.format === 'short';
  const length = beat.end - beat.start;
  const t = interpolate(f, [0, length + TRANSITION_FRAMES], [0, 1], clamp);
  const enter = spring({frame: f, fps, config: {damping: 200}, durationInFrames: TRANSITION_FRAMES});

  // Camera
  const move = CAMERA[beat.type] ?? 'kenburns';
  let scale = 1, x = 0, y = 0;
  if (move === 'aperture') scale = interpolate(spring({frame: f, fps, config: {damping: 18, mass: 0.9}}), [0, 1], [0.4, 1.0]) + t * 0.15;
  if (move === 'kenburns') { scale = 1.0 + t * 0.08; x = (index % 2 ? 1 : -1) * t * 30; }
  if (move === 'pushin') scale = 0.94 + t * 0.12;
  if (move === 'parallax') { x = interpolate(t, [0, 1], [36, -36]); scale = 1.02; }
  if (move === 'shake') {
    const k = interpolate(f, [14, 40], [1, 0], clamp) * (f > 14 ? 1 : 0);
    x = Math.sin(f * 2.3) * 16 * k; y = Math.cos(f * 3.1) * 10 * k; scale = 1 + t * 0.07;
  }
  // Long beats get a second "shot" so nothing holds for more than about 4 seconds.
  if (f > 240) scale *= 1 + 0.07 * spring({frame: f - 240, fps, config: {damping: 14}});

  // Incoming transition
  const kind = index === 0 ? 'none' : TRANSITIONS[index % TRANSITIONS.length];
  const style: React.CSSProperties = {};
  if (kind === 'keyhole') style.clipPath = `circle(${enter * 120}% at 50% 45%)`;
  if (kind === 'sweep') style.clipPath = `inset(0 ${(1 - enter) * 100}% 0 0)`;
  if (kind === 'pageflip') {
    style.transformOrigin = 'left center';
    style.transform = `perspective(2400px) rotateY(${(1 - enter) * -92}deg)`;
  }

  const stock = timeline.stock.length ? timeline.stock[Math.floor(index / 4) % timeline.stock.length] : undefined;
  return (
    <AbsoluteFill style={style}>
      <Atmosphere seed={index} stock={stock} />
      <AbsoluteFill style={{
        // Graphics live above the caption band.
        top: vertical ? 280 : 120, bottom: vertical ? 680 : 220, justifyContent: 'center', alignItems: 'center',
        transform: `translate(${x}px, ${y}px) scale(${scale * (vertical ? 1 : 0.92)})`,
      }}>
        <Graphic type={beat.type} args={beat.args} vertical={vertical} />
      </AbsoluteFill>
      {kind === 'sweep' && enter < 0.999 ? (
        <div style={{position: 'absolute', top: 0, bottom: 0, left: `${enter * 100}%`, width: 8, background: C.gold, boxShadow: `0 0 50px 16px ${C.gold}88`}} />
      ) : null}
      {kind === 'keyhole' && enter < 0.999 ? (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <svg width="400" height="520" viewBox="0 0 100 130" style={{transform: `scale(${0.4 + enter * 6})`, opacity: 1 - enter}}>
            <path d="M50 10 a30 30 0 0 1 15 56 L76 120 H24 L35 66 A30 30 0 0 1 50 10Z" fill="none" stroke={C.gold} strokeWidth="2.5" />
          </svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
