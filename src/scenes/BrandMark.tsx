import React from 'react';
import {C, SANS} from '../theme';

/** Open ledger book + rising step chart + keyhole. */
export const BrandMark: React.FC<{vertical: boolean}> = ({vertical}) => (
  <div style={{position: 'absolute', top: vertical ? 200 : 44, left: vertical ? 56 : 56, display: 'flex', alignItems: 'center', gap: 16}}>
    <svg width="84" height="84" viewBox="0 0 100 100">
      <path d="M50 30 C38 20 20 20 8 26 V82 C22 76 38 78 50 86 C62 78 78 76 92 82 V26 C80 20 62 20 50 30Z"
        fill="rgba(3,43,33,0.85)" stroke={C.gold} strokeWidth="4" strokeLinejoin="round" />
      <path d="M50 30 V86" stroke={C.gold} strokeWidth="3" />
      <path d="M14 68 H22 V58 H31 V48 H40" fill="none" stroke={C.cream} strokeWidth="4" />
      <circle cx="71" cy="48" r="9" fill={C.gold} />
      <path d="M67 53 L63 70 H79 L75 53Z" fill={C.gold} />
    </svg>
    <div style={{fontFamily: SANS, fontWeight: 800, color: C.cream, fontSize: 22, letterSpacing: 5, lineHeight: 1.3}}>
      FOLIO<br /><span style={{color: C.gold}}>MYSTERY</span>
    </div>
  </div>
);
