import { FONT_MONO, INK, INK_SOFT, PLACEHOLDER, WIREFRAME_BG } from '../../constants';
import { defineComponent } from './define';
import {
  Box,
  IconGlyph,
  PersonGlyph,
  PhotoGlyph,
  PlayGlyph,
  TextBlock,
  pBool,
  pNumber,
  pString
} from './common';

function sw(el: { strokeWidth: number }): number {
  return Math.max(0, el.strokeWidth);
}

export const videoDefinition = defineComponent({
  type: 'video',
  name: 'Video',
  category: 'Media',
  w: 360,
  h: 220,
  supportsText: true,
  keywords: ['player', 'movie', 'media'],
  defaults: { fill: '#1f2937', stroke: INK, strokeWidth: 0, radius: 8, fontSize: 12, textColor: '#ffffff', text: '' },
  props: { duration: '3:24', showControls: true },
  fields: [
    { key: 'duration', label: 'Duration', kind: 'text' },
    { key: 'showControls', label: 'Show controls', kind: 'boolean' }
  ],
  render: (el) => {
    const showControls = pBool(el, 'showControls', true);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <PlayGlyph cx={el.w / 2} cy={el.h / 2 - (showControls ? 8 : 0)} r={Math.min(30, Math.min(el.w, el.h) * 0.16)} color="#ffffff" />
        {el.text && <TextBlock x={16} y={showControls ? el.h - 58 : 16} w={el.w - 32} h={24} text={el.text} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} />}
        {showControls && (
          <g>
            <rect x={0} y={el.h - 34} width={el.w} height={34} rx={0} fill="#111827" opacity={0.55} />
            <line x1={16} y1={el.h - 20} x2={el.w - 16} y2={el.h - 20} stroke="#ffffff" strokeWidth={3} opacity={0.35} strokeLinecap="round" />
            <line x1={16} y1={el.h - 20} x2={el.w * 0.38} y2={el.h - 20} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
            <circle cx={el.w * 0.38} cy={el.h - 20} r={4} fill="#ffffff" />
            <polygon points={`${16},${el.h - 21} ${16},${el.h - 13} ${23},${el.h - 17}`} fill="#ffffff" />
            <TextBlock x={30} y={el.h - 34} w={el.w - 120} h={34} text="0:00" fontSize={10} fontFamily={FONT_MONO} color="#ffffff" vAlign="middle" />
            <TextBlock x={el.w - 78} y={el.h - 34} w={62} h={34} text={pString(el, 'duration', '3:24')} fontSize={10} fontFamily={FONT_MONO} color="#ffffff" align="right" vAlign="middle" />
            <path d={`M ${el.w - 40} ${el.h - 14} v -6 a 3 3 0 0 1 3 -3 h 5 a 3 3 0 0 1 3 3 v 6 z`} fill="none" stroke="#ffffff" strokeWidth={1.2} />
            <path d={`M ${el.w - 20} ${el.h - 14} h 5 M ${el.w - 20} ${el.h - 11} h 5`} stroke="#ffffff" strokeWidth={1.5} strokeLinecap="round" />
          </g>
        )}
      </g>
    );
  }
});

export const audioDefinition = defineComponent({
  type: 'audio',
  name: 'Audio',
  category: 'Media',
  w: 340,
  h: 80,
  supportsText: true,
  keywords: ['player', 'sound', 'podcast'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.2, radius: 8, fontSize: 12, text: 'Audio track' },
  props: { duration: '2:18', progress: 32 },
  fields: [
    { key: 'duration', label: 'Duration', kind: 'text' },
    { key: 'progress', label: 'Progress %', kind: 'number', min: 0, max: 100, step: 1 }
  ],
  render: (el) => {
    const progress = Math.max(0, Math.min(100, pNumber(el, 'progress', 32)));
    const bars = [0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.35, 0.65, 0.5, 0.85, 0.45, 0.7, 0.55, 0.8, 0.4, 0.6, 0.75, 0.5];
    const waveformX = 64;
    const waveformW = el.w - waveformX - 62;
    const slot = waveformW / bars.length;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <PlayGlyph cx={30} cy={el.h / 2} r={15} color={el.stroke} />
        {bars.map((bar, index) => {
          const barW = Math.max(2, slot * 0.5);
          const barH = Math.max(4, (el.h * 0.42) * bar);
          return (
            <rect
              key={index}
              x={waveformX + index * slot}
              y={el.h / 2 - barH / 2}
              width={barW}
              height={barH}
              rx={barW / 2}
              fill={index < Math.round((bars.length * progress) / 100) ? el.stroke : PLACEHOLDER}
            />
          );
        })}
        <TextBlock x={el.w - 58} y={0} w={50} h={el.h} text={pString(el, 'duration', '2:18')} fontSize={10} fontFamily={FONT_MONO} color={INK_SOFT} align="right" vAlign="middle" />
        {el.text && <TextBlock x={waveformX} y={8} w={waveformW} h={18} text={el.text} fontSize={10} fontFamily={el.fontFamily} color={el.textColor} opacity={0.8} />}
      </g>
    );
  }
});

export const galleryDefinition = defineComponent({
  type: 'gallery',
  name: 'Gallery',
  category: 'Media',
  w: 420,
  h: 280,
  supportsText: true,
  keywords: ['images', 'grid', 'photos'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.2, radius: 8, fontSize: 13, text: 'Gallery' },
  props: { columns: 3, count: 6 },
  fields: [
    { key: 'columns', label: 'Columns', kind: 'number', min: 2, max: 6, step: 1 },
    { key: 'count', label: 'Images', kind: 'number', min: 2, max: 12, step: 1 }
  ],
  render: (el) => {
    const columns = Math.max(2, Math.min(6, pNumber(el, 'columns', 3)));
    const count = Math.max(2, Math.min(12, pNumber(el, 'count', 6)));
    const headerH = 40;
    const gap = 8;
    const rows = Math.ceil(count / columns);
    const cellW = (el.w - 24 - gap * (columns - 1)) / columns;
    const cellH = (el.h - headerH - 12 - gap * (rows - 1)) / rows;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={14} y={10} w={el.w - 28} h={22} text={el.text || 'Gallery'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} />
        {Array.from({ length: count }, (_, index) => {
          const col = index % columns;
          const row = Math.floor(index / columns);
          const x = 12 + col * (cellW + gap);
          const y = headerH + row * (cellH + gap);
          return (
            <g key={index}>
              <rect x={x} y={y} width={cellW} height={cellH} rx={4} fill="#f3f4f6" stroke="#dfe2e6" strokeWidth={1} />
              <PhotoGlyph x={x} y={y} w={cellW} h={cellH} color="#aab0b8" />
            </g>
          );
        })}
      </g>
    );
  }
});

export const thumbnailDefinition = defineComponent({
  type: 'thumbnail',
  name: 'Thumbnail',
  category: 'Media',
  w: 200,
  h: 150,
  supportsText: true,
  keywords: ['image', 'preview', 'cover'],
  defaults: { fill: '#f3f4f6', stroke: '#8a9099', strokeWidth: 1.2, radius: 6, fontSize: 11, textColor: INK, text: 'Preview' },
  props: { showPlay: false },
  fields: [{ key: 'showPlay', label: 'Show play icon', kind: 'boolean' }],
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <PhotoGlyph x={0} y={0} w={el.w} h={el.h * 0.72} color="#aab0b8" />
      <line x1={0} y1={el.h * 0.72} x2={el.w} y2={el.h * 0.72} stroke={el.stroke} strokeWidth={1} opacity={0.5} />
      <TextBlock x={10} y={el.h * 0.72} w={el.w - 20} h={el.h * 0.28} text={el.text || 'Preview'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
      {pBool(el, 'showPlay', false) && <PlayGlyph cx={el.w / 2} cy={el.h * 0.36} r={Math.min(22, el.h * 0.16)} color={el.stroke} />}
    </g>
  )
});

export const avatarDefinition = defineComponent({
  type: 'avatar',
  name: 'Avatar',
  category: 'Media',
  w: 56,
  h: 56,
  supportsText: false,
  keywords: ['user', 'profile', 'person'],
  defaults: { fill: '#eef0f2', stroke: '#c7cbd1', strokeWidth: 1.2, radius: 28, fontSize: 12, textColor: INK },
  props: { status: 'online' },
  fields: [{ key: 'status', label: 'Status', kind: 'select', options: [
    { value: 'online', label: 'Online' },
    { value: 'away', label: 'Away' },
    { value: 'offline', label: 'Offline' }
  ] }],
  render: (el) => {
    const r = Math.min(el.w, el.h) / 2;
    const status = pString(el, 'status', 'online');
    const statusColor = status === 'online' ? '#22c55e' : status === 'away' ? '#f59e0b' : '#9ca3af';
    return (
      <g>
        <circle cx={el.w / 2} cy={el.h / 2} r={Math.max(0, r - 1)} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} />
        <PersonGlyph cx={el.w / 2} cy={el.h / 2 + r * 0.08} r={r * 0.62} color="#9aa0a8" />
        {status !== 'offline' && (
          <g>
            <circle cx={el.w - r * 0.24} cy={el.h - r * 0.24} r={r * 0.2} fill={WIREFRAME_BG} />
            <circle cx={el.w - r * 0.24} cy={el.h - r * 0.24} r={r * 0.13} fill={statusColor} />
          </g>
        )}
      </g>
    );
  }
});

export const mapDefinition = defineComponent({
  type: 'map',
  name: 'Map',
  category: 'Media',
  w: 380,
  h: 260,
  supportsText: true,
  keywords: ['location', 'geo', 'place'],
  defaults: { fill: '#eef1e7', stroke: INK, strokeWidth: 1.2, radius: 8, fontSize: 12, text: 'Map' },
  props: { label: 'San Francisco, CA' },
  fields: [{ key: 'label', label: 'Location label', kind: 'text' }],
  render: (el) => {
    const roads = [
      `M 0 ${el.h * 0.32} C ${el.w * 0.28} ${el.h * 0.26}, ${el.w * 0.55} ${el.h * 0.42}, ${el.w} ${el.h * 0.34}`,
      `M ${el.w * 0.18} 0 C ${el.w * 0.24} ${el.h * 0.3}, ${el.w * 0.14} ${el.h * 0.62}, ${el.w * 0.3} ${el.h}`,
      `M 0 ${el.h * 0.7} L ${el.w * 0.42} ${el.h * 0.64} L ${el.w * 0.68} ${el.h * 0.82} L ${el.w} ${el.h * 0.72}`,
      `M ${el.w * 0.66} 0 L ${el.w * 0.6} ${el.h * 0.3} L ${el.w * 0.72} ${el.h * 0.56} L ${el.w * 0.68} ${el.h}`
    ];
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <rect x={el.w * 0.06} y={el.h * 0.42} width={el.w * 0.18} height={el.h * 0.16} rx={3} fill="#e3e8d6" />
        <rect x={el.w * 0.42} y={el.h * 0.1} width={el.w * 0.2} height={el.h * 0.14} rx={3} fill="#e3e8d6" />
        <rect x={el.w * 0.48} y={el.h * 0.5} width={el.w * 0.24} height={el.h * 0.18} rx={3} fill="#e3e8d6" />
        {roads.map((road, index) => (
          <path key={index} d={road} fill="none" stroke="#ffffff" strokeWidth={index === 0 ? 7 : 4} strokeLinecap="round" />
        ))}
        <path d={`M ${el.w * 0.3} 0 C ${el.w * 0.36} ${el.h * 0.3}, ${el.w * 0.3} ${el.h * 0.6}, ${el.w * 0.44} ${el.h}`} fill="none" stroke="#bcd7ea" strokeWidth={5} opacity={0.9} />
        <g transform={`translate(${el.w * 0.56} ${el.h * 0.46})`}>
          <path d="M 0 12 C -9 2, -9 -10, 0 -10 C 9 -10, 9 2, 0 12 Z" fill="#e11d48" />
          <circle cx={0} cy={-2} r={3.2} fill="#ffffff" />
        </g>
        <rect x={12} y={12} width={Math.min(el.w - 24, 170)} height={30} rx={6} fill={WIREFRAME_BG} opacity={0.92} />
        <TextBlock x={22} y={12} w={Math.min(el.w - 44, 150)} h={30} text={pString(el, 'label', el.text || 'Map')} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
        <g opacity={0.55}>
          <rect x={el.w - 40} y={el.h - 64} width={26} height={26} rx={4} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={1} />
          <text x={el.w - 27} y={el.h - 46} textAnchor="middle" fontSize={16} fontFamily={el.fontFamily} fill={el.textColor}>+</text>
          <rect x={el.w - 40} y={el.h - 34} width={26} height={26} rx={4} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={1} />
          <text x={el.w - 27} y={el.h - 15} textAnchor="middle" fontSize={16} fontFamily={el.fontFamily} fill={el.textColor}>−</text>
        </g>
      </g>
    );
  }
});

export const documentDefinition = defineComponent({
  type: 'document',
  name: 'Document',
  category: 'Media',
  w: 200,
  h: 250,
  supportsText: true,
  keywords: ['file', 'paper', 'page'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 3, fontSize: 11, text: 'Document title' },
  props: { pages: 2 },
  fields: [{ key: 'pages', label: 'Pages', kind: 'number', min: 1, max: 20, step: 1 }],
  render: (el) => {
    const pageCount = Math.max(1, pNumber(el, 'pages', 2));
    const offset = Math.min(5, pageCount);
    return (
      <g>
        {Array.from({ length: offset - 1 }, (_, index) => (
          <rect key={index} x={3 + index * 2} y={3 + index * 2} width={el.w - 6} height={el.h - 6} rx={el.radius} fill="#f1f2f4" stroke="#c7cbd1" strokeWidth={1} />
        ))}
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <path d={`M ${el.w - 26} 0 L ${el.w} 26 L ${el.w - 26} 26 Z`} fill="#eceef0" stroke={el.stroke} strokeWidth={1} />
        <TextBlock x={16} y={20} w={el.w - 40} h={34} text={el.text || 'Document title'} fontSize={el.fontSize + 2} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} />
        <TextBlock x={16} y={56} w={el.w - 32} h={16} text="PDF · 2 pages" fontSize={9} fontFamily={FONT_MONO} color={INK_SOFT} />
        {Array.from({ length: 7 }, (_, index) => (
          <rect
            key={index}
            x={16}
            y={86 + index * 15}
            width={(el.w - 32) * (index === 6 ? 0.55 : 0.92 - (index % 3) * 0.08)}
            height={6}
            rx={3}
            fill={PLACEHOLDER}
          />
        ))}
        <g opacity={0.6}>
          <IconGlyph name="fileText" x={el.w - 34} y={el.h - 34} size={16} color={INK_SOFT} />
        </g>
      </g>
    );
  }
});

export const mediaDefinitions = [
  videoDefinition,
  audioDefinition,
  galleryDefinition,
  thumbnailDefinition,
  avatarDefinition,
  mapDefinition,
  documentDefinition
];
