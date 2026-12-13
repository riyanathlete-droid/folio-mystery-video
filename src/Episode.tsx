import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Atmosphere} from './scenes/Atmosphere';
import {BrandMark} from './scenes/BrandMark';
import {Captions} from './scenes/Captions';
import {BeatScene, TRANSITION_FRAMES} from './scenes/BeatScene';
import {C} from './theme';
import type {Timeline} from './types';

export const Episode: React.FC<{timeline: Timeline}> = ({timeline}) => (
  <AbsoluteFill style={{backgroundColor: C.emerald}}>
    {timeline.beats.map((beat, i) => (
      // Each beat stays on screen a little longer so the next one can wipe over it.
      <Sequence key={i} from={beat.start} durationInFrames={beat.end - beat.start + TRANSITION_FRAMES}>
        <BeatScene beat={beat} index={i} timeline={timeline} />
      </Sequence>
    ))}
    <Captions words={timeline.words} vertical={timeline.format === 'short'} />
    <BrandMark vertical={timeline.format === 'short'} />
    {timeline.audio ? <Audio src={staticFile(timeline.audio)} /> : null}
  </AbsoluteFill>
);
