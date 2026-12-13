import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, SANS, SERIF} from '../theme';

type P = {args: string[]; vertical: boolean};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const useIn = (delay = 0, damping = 16) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping}});
};
const widthOf = (v: boolean) => (v ? 940 : 1500);
const list = (s = '') => s.split(';').filter(Boolean);
const num = (s = '', key: string) => Number(new RegExp(`${key}=(\\d+)`).exec(s)?.[1] ?? 0);

const Rise: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({delay = 0, children, style}) => {
  const p = useIn(delay);
  return <div style={{opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 50}px)`, ...style}}>{children}</div>;
};
const Head: React.FC<{children: React.ReactNode; size?: number; color?: string}> = ({children, size = 72, color = C.cream}) => (
  <Rise style={{fontFamily: SERIF, fontWeight: 900, fontSize: size, color, textAlign: 'center', lineHeight: 1.12}}>{children}</Rise>
);
const Label: React.FC<{children: React.ReactNode; delay?: number}> = ({children, delay = 8}) => (
  <Rise delay={delay} style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: C.gold, textAlign: 'center', letterSpacing: 4, textTransform: 'uppercase'}}>{children}</Rise>
);
const Col: React.FC<{vertical: boolean; children: React.ReactNode; gap?: number}> = ({vertical, children, gap = 34}) => (
  <div style={{width: widthOf(vertical), display: 'flex', flexDirection: 'column', alignItems: 'center', gap}}>{children}</div>
);
const Rule: React.FC = () => {
  const p = useIn(10, 200);
  return <div style={{height: 5, width: 420 * p, background: C.gold, boxShadow: `0 0 24px ${C.gold}`}} />;
};

const Title: React.FC<P> = ({args, vertical}) => {
  const words = (args[0] ?? '').split(' ');
  const f = useCurrentFrame();
  return (
    <Col vertical={vertical}>
      <Label delay={0}>{args[1]}</Label>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px'}}>
        {words.map((w, i) => (
          <span key={i} style={{fontFamily: SERIF, fontWeight: 900, fontSize: vertical ? 100 : 108, color: i % 4 === 3 ? C.gold : C.cream,
            opacity: interpolate(f - i * 7, [0, 14], [0, 1], clamp), transform: `translateY(${interpolate(f - i * 7, [0, 14], [40, 0], clamp)}px)`}}>{w}</span>
        ))}
      </div>
      <Rule />
    </Col>
  );
};

const Chapter: React.FC<P> = ({args, vertical}) => (
  <Col vertical={vertical}>
    <Label delay={0}>{args[0]}</Label>
    <Head size={vertical ? 96 : 118}>{args[1]}</Head>
    <Rule />
  </Col>
);

const Keyhole: React.FC<P> = ({args, vertical}) => {
  const f = useCurrentFrame();
  return (
    <Col vertical={vertical} gap={20}>
      <svg width="440" height="480" viewBox="0 0 200 220">
        {[0, 1, 2].map((i) => (
          <circle key={i} cx="100" cy="100" r={((f * 0.5 + i * 33) % 100) + 50} fill="none" stroke={C.gold} strokeWidth="1" opacity={1 - ((f * 0.5 + i * 33) % 100) / 100} />
        ))}
        <path d="M100 30 a46 46 0 0 1 24 85 L142 200 H58 L76 115 A46 46 0 0 1 100 30Z" fill={C.deep} stroke={C.gold} strokeWidth="5" />
        <circle cx="100" cy="76" r={10 + Math.sin(f / 14) * 3} fill={C.cream} opacity="0.85" />
      </svg>
      <Head size={vertical ? 72 : 80}>{args[0]}</Head>
    </Col>
  );
};

const Person: React.FC<{x: number; y: number; s?: number; color?: string; phase?: number}> = ({x, y, s = 1, color = C.cream, phase = 0}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y + Math.sin((f + phase * 23) / 18) * 3}) scale(${s})`} fill={color}>
      <circle cx="0" cy="-104" r="19" />
      <path d="M-28 -20 Q-30 -82 0 -82 Q30 -82 28 -20 H16 L14 40 H3 L0 -10 L-3 40 H-14 L-16 -20Z" />
    </g>
  );
};

const Store: React.FC<P> = ({args, vertical}) => {
  const queue = num(args[1], 'queue');
  const door = useIn(4, 200);
  return (
    <Col vertical={vertical} gap={12}>
      <Head size={vertical ? 70 : 66}>{args[0]}</Head>
      <svg width={vertical ? 940 : 1150} viewBox="0 0 1000 520">
        <rect x="40" y="40" width="560" height="420" fill={C.deep} stroke={C.gold} strokeWidth="6" />
        <rect x="40" y="40" width="560" height="62" fill={C.gold} />
        <text x="320" y="83" textAnchor="middle" fontFamily={SERIF} fontWeight="900" fontSize="34" letterSpacing="14" fill={C.deep}>MAISON</text>
        <rect x="70" y="135" width="330" height="290" fill={C.cream} opacity={0.12 + 0.1 * door} stroke={C.gold} strokeWidth="3" />
        <path d="M205 330 q30 -70 60 0 M190 330 h90 v60 h-90z" fill="none" stroke={C.gold} strokeWidth="6" />
        <rect x="430" y="135" width="140" height="325" fill="none" stroke={C.gold} strokeWidth="5" />
        <circle cx="445" cy="300" r="7" fill={C.gold} />
        <path d="M0 462 H1000" stroke={C.gold} strokeWidth="4" />
        {queue > 0 ? <>
          <path d="M625 398 Q690 440 755 398 T885 398" fill="none" stroke={C.gold} strokeWidth="10" />
          {[625, 755, 885].map((x) => <path key={x} d={`M${x} 390 V462`} stroke={C.gold} strokeWidth="9" />)}
        </> : null}
        {new Array(queue).fill(0).map((_, i) => <Person key={i} x={680 + i * (queue > 4 ? 56 : 82)} y={418} s={1.05} phase={i} />)}
        <Person x={595} y={418} s={1.3} color="#0B1512" />
        <circle cx="595" cy="300" r="7" fill={C.gold} />
      </svg>
    </Col>
  );
};

const Room: React.FC<P> = ({args, vertical}) => {
  const people = num(args[1], 'people');
  return (
    <Col vertical={vertical} gap={12}>
      <Head size={vertical ? 70 : 66}>{args[0]}</Head>
      <svg width={vertical ? 940 : 1150} viewBox="0 0 1000 520">
        <path d="M0 0 L230 90 H770 L1000 0 M0 520 L230 370 H770 L1000 520 M230 90 V370 M770 90 V370" fill="none" stroke={C.gold} strokeWidth="3" opacity="0.7" />
        {[330, 500, 670].map((x, i) => (
          <g key={x}>
            <path d={`M${x - 14} 90 L${x - 66} 300 H${x + 66} L${x + 14} 90Z`} fill={C.cream} opacity={i === 1 ? 0.2 : 0.07} />
            <rect x={x - 40} y="300" width="80" height="70" fill={C.deep} stroke={C.gold} strokeWidth="3" />
          </g>
        ))}
        <path d="M466 262 h68 v38 h-68z M482 262 q18 -34 36 0" fill="none" stroke={C.cream} strokeWidth="6" />
        {new Array(people).fill(0).map((_, i) => <Person key={i} x={180 + i * 640} y={450} s={1.1} phase={i} />)}
      </svg>
    </Col>
  );
};

const Queue: React.FC<P> = ({args, vertical}) => {
  const n = num(args[1], 'n') || 5;
  const behind = num(args[1], 'behind');
  const f = useCurrentFrame();
  const total = n + behind;
  const step = 900 / Math.max(total, 6);
  return (
    <Col vertical={vertical}>
      <Head>{args[0]}</Head>
      <svg width={vertical ? 940 : 1300} viewBox="0 0 1000 260">
        <rect x="10" y="30" width="60" height="200" fill="none" stroke={C.gold} strokeWidth="5" />
        {new Array(total).fill(0).map((_, i) => {
          const p = interpolate(f - i * 8, [0, 18], [0, 1], clamp);
          const isBehind = behind > 0 && i >= n;
          const you = behind > 0 && i === n - 1;
          return (
            <g key={i} opacity={p} transform={`translate(${(1 - p) * 90} 0)`}>
              <Person x={115 + i * step} y={188} s={1.1} phase={i} color={you ? C.gold : isBehind ? C.cream : '#9DB5A9'} />
              {you ? <text x={115 + i * step} y={34} textAnchor="middle" fontFamily={SANS} fontWeight="800" fontSize="26" fill={C.gold}>YOU</text> : null}
            </g>
          );
        })}
        <path d="M0 232 H1000" stroke={C.gold} strokeWidth="4" />
      </svg>
    </Col>
  );
};

const Stat: React.FC<P> = ({args, vertical}) => {
  const f = useCurrentFrame();
  const raw = args[0] ?? '';
  const m = /^(\D*)([\d,.]+)(.*)$/.exec(raw);
  let shown = raw;
  // Count up plain numbers; ranges and words are shown as written.
  if (m && !m[3].includes('-')) {
    const target = Number(m[2].replace(/,/g, ''));
    const v = target * interpolate(f, [0, 34], [0, 1], clamp);
    const decimals = m[2].split('.')[1]?.length ?? 0;
    shown = m[1] + v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals}) + m[3];
  }
  const pop = useIn(0, 11);
  return (
    <Col vertical={vertical}>
      <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: raw.length > 7 ? (vertical ? 160 : 230) : (vertical ? 220 : 300), color: C.gold,
        transform: `scale(${0.6 + 0.4 * pop})`, textShadow: `0 0 60px ${C.gold}66`, fontVariantNumeric: 'lining-nums tabular-nums'}}>{shown}</div>
      <Rule />
      <Label>{args[1]}</Label>
    </Col>
  );
};

const Chart: React.FC<P> = ({args, vertical}) => {
  const values = (args[1] ?? '').split(',').map(Number);
  const max = Math.max(...values);
  const f = useCurrentFrame();
  const draw = interpolate(f, [6, 100], [0, 1], clamp);
  const w = 900 / values.length;
  const y = (v: number) => 400 - (v / max) * 340;
  const d = values.map((v, i) => `${i ? 'V' + y(v) : `M50 ${y(v)}`} H${50 + (i + 1) * w}`).join(' ');
  const showValues = max < 20; // real prices are labelled; illustrative curves are not
  return (
    <Col vertical={vertical}>
      <Head size={56}>{args[0]}</Head>
      <svg width={vertical ? 940 : 1200} viewBox="0 0 1000 440">
        {[60, 145, 230, 315, 400].map((g) => <path key={g} d={`M50 ${g} H950`} stroke={C.cream} opacity="0.15" strokeWidth="2" />)}
        <path d={d} fill="none" stroke={C.gold} strokeWidth="10" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        {showValues ? values.map((v, i) => draw >= (i + 0.5) / values.length ? (
          <text key={i} x={50 + (i + 0.5) * w} y={y(v) - 20} textAnchor="middle" fontFamily={SANS} fontWeight="700" fontSize="28" fill={C.cream}>{v}</text>
        ) : null) : <text x="950" y="434" textAnchor="end" fontFamily={SANS} fontSize="20" fill={C.cream} opacity="0.7">Illustrative, not measured data</text>}
      </svg>
    </Col>
  );
};

const Bars: React.FC<P> = ({args, vertical}) => {
  const items = list(args[1]).map((s) => s.split(':') as [string, string]);
  const max = Math.max(...items.map((i) => Number(i[1])));
  const grow = useIn(8, 200);
  // Values are printed only where they are real figures (prices, sales).
  const real = max < 20 || max > 1000;
  return (
    <Col vertical={vertical}>
      <Head size={56}>{args[0]}</Head>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: vertical ? 50 : 100, height: 460}}>
        {items.map(([label, value], i) => (
          <div key={label} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: vertical ? 250 : 300}}>
            {real ? <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 52, color: C.cream}}>{Number(value).toLocaleString('en-US')}</div> : null}
            <div style={{width: '70%', height: (Number(value) / max) * 300 * grow, background: i === items.length - 1 ? C.gold : C.cream, borderRadius: '10px 10px 0 0'}} />
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.cream, textAlign: 'center', minHeight: 76}}>{label}</div>
          </div>
        ))}
      </div>
    </Col>
  );
};

const Jar: React.FC<P> = ({args, vertical}) => {
  const counts = [num(args[1], 'left'), num(args[1], 'right')];
  const f = useCurrentFrame();
  return (
    <Col vertical={vertical}>
      <Head>{args[0]}</Head>
      <svg width={vertical ? 940 : 1100} viewBox="0 0 800 430">
        {counts.map((count, j) => (
          <g key={j} transform={`translate(${60 + j * 400} 0)`}>
            <rect x="50" y="14" width="180" height="34" rx="8" fill={C.gold} />
            <path d="M40 60 H240 Q272 80 272 130 V390 Q272 420 242 420 H38 Q8 420 8 390 V130 Q8 80 40 60Z" fill="rgba(245,241,230,0.08)" stroke={C.cream} strokeWidth="5" />
            {new Array(count).fill(0).map((_, i) => {
              const drop = interpolate(f - i * 5 - j * 14, [0, 16], [0, 1], clamp);
              return (
                <g key={i} opacity={drop} transform={`translate(${82 + (i % 2) * 114} ${378 - Math.floor(i / 2) * 64 - (1 - drop) * 120})`}>
                  <circle r="31" fill="#B98A4A" />
                  <path d="M-12 -8h9v9h-9z M8 4h9v9h-9z M-6 12h8v8h-8z M4 -18h8v8h-8z" fill="#4A2F18" />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </Col>
  );
};

const Gauge: React.FC<P> = ({args, vertical}) => {
  const value = Number(args[1]);
  const p = useIn(6, 12);
  const f = useCurrentFrame();
  const angle = -90 + (value / 100) * 180 * p + Math.sin(f / 9) * 1.5;
  return (
    <Col vertical={vertical}>
      <svg width="820" viewBox="0 0 400 230">
        <path d="M30 200 A170 170 0 0 1 370 200" fill="none" stroke={C.cream} strokeOpacity="0.2" strokeWidth="30" />
        <path d="M30 200 A170 170 0 0 1 370 200" fill="none" stroke={C.gold} strokeWidth="30" pathLength={100} strokeDasharray={`${value * p} 100`} />
        {new Array(11).fill(0).map((_, i) => <path key={i} d="M200 52 V66" stroke={C.cream} strokeWidth="3" transform={`rotate(${-90 + i * 18} 200 200)`} />)}
        <path d="M196 200 L200 50 L204 200Z" fill={C.cream} transform={`rotate(${angle} 200 200)`} />
        <circle cx="200" cy="200" r="16" fill={C.gold} />
      </svg>
      <Head size={vertical ? 80 : 92}>{args[0]}</Head>
      <Label>Illustrative gauge</Label>
    </Col>
  );
};

const Card: React.FC<{vertical: boolean; children: React.ReactNode}> = ({vertical, children}) => {
  const p = useIn(0, 15);
  return (
    <div style={{width: vertical ? 880 : 1180, background: C.cream, borderRadius: 18, padding: vertical ? 56 : 70, border: `6px solid ${C.gold}`,
      boxShadow: '0 40px 90px rgba(0,0,0,0.55)', transform: `translateX(${(1 - p) * 700}px) rotate(${(1 - p) * 8 - 0.8}deg)`, color: C.deep}}>{children}</div>
  );
};

const Dossier: React.FC<P> = ({args, vertical}) => (
  <Card vertical={vertical}>
    <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: 8, color: '#7A5F10'}}>CASE FILE</div>
    <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: vertical ? 92 : 110, lineHeight: 1.1, margin: '18px 0'}}>{args[0]}</div>
    <Rule />
    <Rise delay={18} style={{fontFamily: SANS, fontWeight: 700, fontSize: vertical ? 44 : 50, marginTop: 26}}>{args[1]}</Rise>
  </Card>
);

const Rows: React.FC<{vertical: boolean; heading: string; items: string[]; marker: string}> = ({vertical, heading, items, marker}) => (
  <Card vertical={vertical}>
    <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: vertical ? 62 : 70, borderBottom: `4px solid ${C.gold}`, paddingBottom: 18}}>{heading}</div>
    {items.map((item, i) => (
      <Rise key={item} delay={12 + i * 26} style={{display: 'flex', gap: 24, alignItems: 'center', fontFamily: SANS, fontWeight: 700,
        fontSize: vertical ? 42 : 46, padding: '18px 0', borderBottom: '2px solid rgba(6,78,59,0.2)'}}>
        <span style={{color: '#7A5F10', fontFamily: SERIF, fontWeight: 900}}>{marker || i + 1}</span>{item}
      </Rise>
    ))}
  </Card>
);
const Checklist: React.FC<P> = ({args, vertical}) => <Rows vertical={vertical} heading={args[0]} items={list(args[1])} marker="◆" />;
const Ledger: React.FC<P> = ({args, vertical}) => <Rows vertical={vertical} heading={args[0]} items={list(args[1])} marker="" />;

const Equation: React.FC<P> = ({args, vertical}) => (
  <Col vertical={vertical} gap={44}>
    {list(args[0]).map((line, i, all) => (
      <Rise key={line} delay={i * 40} style={{fontFamily: SERIF, fontWeight: 900, fontSize: vertical ? 68 : 88, textAlign: 'center',
        color: i === all.length - 1 ? C.gold : C.cream, fontVariantNumeric: 'lining-nums'}}>{line}</Rise>
    ))}
    <Rule />
  </Col>
);

const Quote: React.FC<P> = ({args, vertical}) => (
  <Col vertical={vertical}>
    <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 220, color: C.gold, lineHeight: 0.6}}>“</div>
    <Head size={vertical ? 80 : 92}>{args[0]}</Head>
    <Rule />
    <Label delay={16}>{args[1]}</Label>
  </Col>
);

const Cta: React.FC<P> = ({args, vertical}) => {
  const f = useCurrentFrame();
  return (
    <Col vertical={vertical}>
      <Head size={vertical ? 100 : 120} color={C.gold}>{args[0]}</Head>
      <Label>{args[1]}</Label>
      <Rise delay={20} style={{marginTop: 30, background: C.gold, color: C.deep, fontFamily: SANS, fontWeight: 800, fontSize: 48, padding: '24px 60px', borderRadius: 60}}>
        <span style={{display: 'inline-block', transform: `scale(${1 + Math.sin(f / 10) * 0.04})`}}>SUBSCRIBE</span>
      </Rise>
    </Col>
  );
};

const REGISTRY: Record<string, React.FC<P>> = {
  title: Title, chapter: Chapter, keyhole: Keyhole, store: Store, room: Room, queue: Queue, stat: Stat, chart: Chart, bars: Bars,
  jar: Jar, gauge: Gauge, quote: Quote, dossier: Dossier, checklist: Checklist, ledger: Ledger, equation: Equation, cta: Cta,
};

export const Graphic: React.FC<P & {type: string}> = ({type, args, vertical}) => {
  const Component = REGISTRY[type];
  if (!Component) throw new Error(`Unknown visual cue type: ${type}`);
  return <Component args={args} vertical={vertical} />;
};
