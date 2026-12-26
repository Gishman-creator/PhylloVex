import type { Kind } from '@/lib/data';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export function Mark({ size = 40, white }: { size?: number; white?: boolean }) {
  return (
    <Svg width={size * 0.88} height={size} viewBox="60 0 880 1000" accessibilityLabel="PhylloVex">
      <Path fill={white ? '#fff' : '#2A7246'} d="M500 42C565 92 648 127 753 148C648 199 556 285 500 380C437 271 339 194 244 148C337 133 436 93 500 42Z" />
      <Path fill={white ? '#fff' : '#1F5631'} d="M136 160C337 230 499 382 507 610C512 648 493 704 499 726C380 647 277 517 224 358C246 548 347 682 480 782C438 811 397 838 343 854C147 707 59 442 136 160Z" />
      <Path fill={white ? '#D3E593' : '#738B3D'} d="M865 160C933 400 896 771 498 950C454 925 434 918 391 889C594 827 772 582 774 380C739 509 637 658 551 726C577 631 569 535 529 446C601 307 700 224 865 160Z" />
    </Svg>
  );
}

/** An insect for pests and a germ for diseases, the same pictures as on the website. */
export function KindIcon({ kind, size = 18 }: { kind: Kind; size?: number }) {
  const color = kind === 'pest' ? '#9b2f5f' : '#1b5c9e';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" aria-hidden>
      {kind === 'pest' ? (
        <><Rect x={8} y={7} width={8} height={13} rx={4} /><Path d="M12 11v9M8.5 3.5 10 7M15.5 3.5 14 7M3 13h5M16 13h5M4 7l4 3M20 7l-4 3M4 20l4-3M20 20l-4-3" /></>
      ) : (
        <><Circle cx={12} cy={12} r={5.5} /><Path d="M12 6.5V3M12 21v-3.5M6.5 12H3M21 12h-3.5M8 8 5.6 5.6M18.4 18.4 16 16M16 8l2.4-2.4M5.6 18.4 8 16" /><G fill={color} stroke="none"><Circle cx={12} cy={2.6} r={1.7} /><Circle cx={12} cy={21.4} r={1.7} /><Circle cx={2.6} cy={12} r={1.7} /><Circle cx={21.4} cy={12} r={1.7} /><Circle cx={5.3} cy={5.3} r={1.7} /><Circle cx={18.7} cy={18.7} r={1.7} /><Circle cx={18.7} cy={5.3} r={1.7} /><Circle cx={5.3} cy={18.7} r={1.7} /></G></>
      )}
    </Svg>
  );
}
