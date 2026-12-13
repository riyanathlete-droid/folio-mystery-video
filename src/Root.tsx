import React from 'react';
import {Composition} from 'remotion';
import {Episode} from './Episode';
import type {Timeline} from './types';

const placeholder: Timeline = {
  format: 'long',
  fps: 60,
  durationInFrames: 600,
  audio: null,
  stock: [],
  words: [],
  beats: [{type: 'title', args: ['FOLIO MYSTERY', 'Run scripts/build-episode.mjs first'], start: 0, end: 600}],
};

const meta = ({props}: {props: {timeline: Timeline}}) => ({
  durationInFrames: props.timeline.durationInFrames,
  fps: props.timeline.fps,
});

export const Root: React.FC = () => (
  <>
    <Composition id="LongEpisode" component={Episode} width={1920} height={1080} fps={60}
      durationInFrames={600} defaultProps={{timeline: placeholder}} calculateMetadata={meta} />
    <Composition id="LinkedShort" component={Episode} width={1080} height={1920} fps={60}
      durationInFrames={600} defaultProps={{timeline: {...placeholder, format: 'short' as const}}} calculateMetadata={meta} />
  </>
);
