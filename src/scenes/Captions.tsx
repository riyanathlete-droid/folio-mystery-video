import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SANS} from '../theme';
import type {Word} from '../types';

/** Groups words into short pages and highlights the word being spoken. */
export const paginate = (words: Word[], maxWords: number) => {
  const pages: Word[][] = [];
  let page: Word[] = [];
  words.forEach((w, i) => {
    page.push(w);
    const next = words[i + 1];
    if (page.length >= maxWords || /[.!?]["”]?$/.test(w.t) || !next || next.s - w.e > 24) {
      pages.push(page);
      page = [];
    }
  });
  return pages;
};

export const Captions: React.FC<{words: Word[]; vertical: boolean}> = ({words, vertical}) => {
  const f = useCurrentFrame();
  const {width} = useVideoConfig();
  const pages = React.useMemo(() => paginate(words, vertical ? 3 : 7), [words, vertical]);
  const idx = pages.findIndex((p, i) => f >= p[0].s && f < (pages[i + 1]?.[0].s ?? p[p.length - 1].e + 30));
  if (idx < 0) return null;
  // Safe zones: the Short keeps clear of the bottom UI (about 450px) and the right-hand button rail.
  const box: React.CSSProperties = vertical
    ? {left: 90, right: 150, top: 1290}
    : {left: width * 0.1, right: width * 0.1, bottom: 84};
  return (
    <div style={{position: 'absolute', ...box, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px 16px'}}>
      {pages[idx].map((w, i) => {
        const next = pages[idx][i + 1];
        const on = f >= w.s && f < (next ? next.s : w.e + 30);
        return (
          <span key={i} style={{
            fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 66 : 46, lineHeight: 1.2, padding: '0 10px', borderRadius: 10,
            color: on ? C.deep : C.cream, background: on ? C.gold : 'transparent',
            textShadow: on ? 'none' : '0 3px 14px rgba(0,0,0,0.9)',
          }}>{w.t}</span>
        );
      })}
    </div>
  );
};
