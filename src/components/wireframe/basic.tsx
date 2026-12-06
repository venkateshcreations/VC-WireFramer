import { FONT_SKETCH, INK, MUTED, PLACEHOLDER, WIREFRAME_BG } from '../../constants';
import { measureLine } from '../../lib/text';
import type { WFElement } from '../../types';
import { defineComponent } from './define';
import {
  Box,
  IconGlyph,
  Line,
  PhotoGlyph,
  TextBlock,
  pBool,
  pNumber,
  pString
} from './common';

function strokeWidth(el: WFElement): number {
  return Math.max(0, el.strokeWidth);
}

export const textDefinition = defineComponent({
  type: 'text',
  name: 'Text',
  category: 'Basic',
  w: 160,
  h: 32,
  supportsText: true,
  keywords: ['label', 'copy', 'heading'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0, text: 'Text' },
  props: {},
  fields: [
    { key: 'fontSize', label: 'Font size', kind: 'number', min: 6, max: 200, step: 1 }
  ],
  render: (el) => (
    <TextBlock
      x={0}
      y={0}
      w={el.w}
      h={el.h}
      text={el.text || 'Text'}
      fontSize={el.fontSize}
      fontFamily={el.fontFamily}
      fontWeight={el.fontWeight}
      fontStyle={el.fontStyle}
      color={el.textColor}
      align={el.textAlign}
      lineHeight={el.lineHeight}
      letterSpacing={el.letterSpacing}
      vAlign="top"
    />
  )
});

export const richTextDefinition = defineComponent({
  type: 'richText',
  name: 'Rich text',
  category: 'Basic',
  w: 260,
  h: 90,
  supportsText: true,
  keywords: ['paragraph', 'copy'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0, fontSize: 14, lineHeight: 1.5, text: 'Rich text block' },
  render: (el) => (
    <TextBlock
      x={0}
      y={0}
      w={el.w}
      h={el.h}
      text={el.text}
      fontSize={el.fontSize}
      fontFamily={el.fontFamily}
      fontWeight={el.fontWeight}
      fontStyle={el.fontStyle}
      color={el.textColor}
      align={el.textAlign}
      lineHeight={el.lineHeight}
      letterSpacing={el.letterSpacing}
    />
  )
});

export const headingDefinition = defineComponent({
  type: 'heading',
  name: 'Heading',
  category: 'Basic',
  w: 280,
  h: 44,
  supportsText: true,
  keywords: ['title', 'h1', 'header'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0, fontSize: 28, fontWeight: 700, fontFamily: FONT_SKETCH, text: 'Heading' },
  fields: [{ key: 'level', label: 'Level', kind: 'select', options: [
    { value: '1', label: 'Heading 1' },
    { value: '2', label: 'Heading 2' },
    { value: '3', label: 'Heading 3' }
  ] }],
  props: { level: '1' },
  render: (el) => {
    const level = Number(pString(el, 'level', '1'));
    const sizes: Record<number, number> = { 1: 32, 2: 24, 3: 19 };
    return (
      <TextBlock
        x={0}
        y={0}
        w={el.w}
        h={el.h}
        text={el.text || 'Heading'}
        fontSize={level === 1 && el.fontSize === 28 ? sizes[1] : el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={el.fontWeight}
        fontStyle={el.fontStyle}
        color={el.textColor}
        align={el.textAlign}
        lineHeight={el.lineHeight}
      />
    );
  }
});

export const paragraphDefinition = defineComponent({
  type: 'paragraph',
  name: 'Paragraph',
  category: 'Basic',
  w: 320,
  h: 104,
  supportsText: true,
  keywords: ['body', 'copy', 'text'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0, fontSize: 14, lineHeight: 1.6, textColor: '#3b3e45' },
  render: (el) => (
    <TextBlock
      x={0}
      y={0}
      w={el.w}
      h={el.h}
      text={el.text || 'Write a paragraph of supporting copy here.'}
      fontSize={el.fontSize}
      fontFamily={el.fontFamily}
      fontWeight={el.fontWeight}
      fontStyle={el.fontStyle}
      color={el.textColor}
      align={el.textAlign}
      lineHeight={el.lineHeight}
      letterSpacing={el.letterSpacing}
    />
  )
});

export const labelDefinition = defineComponent({
  type: 'label',
  name: 'Label',
  category: 'Basic',
  w: 120,
  h: 22,
  supportsText: true,
  keywords: ['field', 'caption'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0, fontSize: 12, text: 'Label' },
  render: (el) => (
    <TextBlock
      x={0}
      y={0}
      w={el.w}
      h={el.h}
      text={el.text || 'Label'}
      fontSize={el.fontSize}
      fontFamily={el.fontFamily}
      fontWeight={el.fontWeight}
      fontStyle={el.fontStyle}
      color={el.textColor}
      align={el.textAlign}
      vAlign="middle"
    />
  )
});

export const linkDefinition = defineComponent({
  type: 'link',
  name: 'Link',
  category: 'Basic',
  w: 140,
  h: 24,
  supportsText: true,
  keywords: ['anchor', 'url'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0, fontSize: 14, textColor: '#2563eb', text: 'Link text' },
  render: (el) => (
    <g>
      <TextBlock
        x={0}
        y={0}
        w={el.w}
        h={el.h}
        text={el.text || 'Link text'}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={el.fontWeight}
        fontStyle={el.fontStyle}
        color={el.textColor}
        align={el.textAlign}
        vAlign="middle"
      />
      <line x1={0} y1={el.h - 3} x2={Math.min(el.w, measureLine(el.text || 'Link text', el.fontSize, el.fontFamily))} y2={el.h - 3} stroke={el.textColor} strokeWidth={1} />
    </g>
  )
});

export const iconDefinition = defineComponent({
  type: 'icon',
  name: 'Icon',
  category: 'Basic',
  w: 32,
  h: 32,
  supportsText: false,
  keywords: ['symbol', 'glyph'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0, textColor: INK },
  props: { icon: 'star', strokeWeight: 1.7 },
  fields: [{ key: 'icon', label: 'Icon', kind: 'select', options: [] }],
  render: (el) => (
    <IconGlyph
      name={pString(el, 'icon', 'star')}
      x={0}
      y={0}
      size={Math.min(el.w, el.h)}
      color={el.textColor}
      strokeWidth={pNumber(el, 'strokeWeight', 1.7)}
    />
  )
});

export const imageDefinition = defineComponent({
  type: 'image',
  name: 'Image',
  category: 'Basic',
  w: 220,
  h: 150,
  keywords: ['photo', 'picture', 'asset'],
  defaults: { fill: '#f4f5f6', stroke: '#8a9099', strokeWidth: 1.5, radius: 6 },
  props: { assetId: '', fit: 'cover' },
  fields: [{ key: 'fit', label: 'Fit', kind: 'select', options: [
    { value: 'cover', label: 'Cover' },
    { value: 'contain', label: 'Contain' }
  ] }],
  render: (el, ctx) => {
    const assetId = pString(el, 'assetId');
    const asset = assetId ? ctx.project.assets.find((item) => item.id === assetId) : undefined;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} radius={el.radius} />
        {asset ? (
          <image
            href={asset.dataUrl}
            x={2}
            y={2}
            width={Math.max(0, el.w - 4)}
            height={Math.max(0, el.h - 4)}
            preserveAspectRatio={pString(el, 'fit', 'cover') === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet'}
            style={{ pointerEvents: 'none' }}
          />
        ) : (
          <PhotoGlyph x={0} y={0} w={el.w} h={el.h} color="#9aa0a8" />
        )}
      </g>
    );
  }
});

export const imagePlaceholderDefinition = defineComponent({
  type: 'imagePlaceholder',
  name: 'Image placeholder',
  category: 'Basic',
  w: 220,
  h: 150,
  supportsText: true,
  keywords: ['photo', 'picture', 'asset'],
  defaults: { fill: '#f4f5f6', stroke: '#8a9099', strokeWidth: 1.5, radius: 6, fontSize: 12, textColor: MUTED, text: 'Image' },
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} radius={el.radius} strokeDasharray="5 4" />
      <Line x1={0} y1={0} x2={el.w} y2={el.h} stroke={el.stroke} strokeWidth={1} dash="4 4" opacity={0.5} />
      <Line x1={el.w} y1={0} x2={0} y2={el.h} stroke={el.stroke} strokeWidth={1} dash="4 4" opacity={0.5} />
      <PhotoGlyph x={0} y={0} w={el.w} h={el.h * 0.7} color="#9aa0a8" />
      <TextBlock
        x={0}
        y={el.h * 0.7}
        w={el.w}
        h={el.h * 0.3}
        text={el.text || 'Image'}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={el.fontWeight}
        color={el.textColor}
        align="center"
        vAlign="middle"
      />
    </g>
  )
});

export const linesDefinition = defineComponent({
  type: 'lines',
  name: 'Text lines',
  category: 'Basic',
  w: 220,
  h: 54,
  keywords: ['placeholder', 'lorem', 'paragraph'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0 },
  props: { count: 4 },
  fields: [{ key: 'count', label: 'Lines', kind: 'number', min: 1, max: 12, step: 1 }],
  render: (el) => {
    const count = Math.max(1, pNumber(el, 'count', 4));
    const gap = el.h / count;
    return (
      <g stroke={PLACEHOLDER} strokeWidth={Math.max(1.4, el.h / count / 5)} strokeLinecap="round">
        {Array.from({ length: count }, (_, i) => (
          <line key={i} x1={0} y1={gap * i + gap * 0.4} x2={i === count - 1 ? el.w * 0.62 : el.w} y2={gap * i + gap * 0.4} />
        ))}
      </g>
    );
  }
});

export const dividerDefinition = defineComponent({
  type: 'divider',
  name: 'Divider',
  category: 'Basic',
  w: 260,
  h: 2,
  keywords: ['line', 'separator', 'rule'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.5 },
  props: { orientation: 'horizontal', style: 'solid' },
  fields: [
    { key: 'orientation', label: 'Orientation', kind: 'select', options: [
      { value: 'horizontal', label: 'Horizontal' },
      { value: 'vertical', label: 'Vertical' }
    ] },
    { key: 'style', label: 'Style', kind: 'select', options: [
      { value: 'solid', label: 'Solid' },
      { value: 'dashed', label: 'Dashed' },
      { value: 'dotted', label: 'Dotted' }
    ] }
  ],
  render: (el) => {
    const vertical = pString(el, 'orientation', 'horizontal') === 'vertical';
    return (
      <line
        x1={vertical ? el.w / 2 : 0}
        y1={vertical ? 0 : el.h / 2}
        x2={vertical ? el.w / 2 : el.w}
        y2={vertical ? el.h : el.h / 2}
        stroke={el.stroke}
        strokeWidth={strokeWidth(el)}
        strokeLinecap="round"
        strokeDasharray={pString(el, 'style') === 'dashed' ? '6 4' : pString(el, 'style') === 'dotted' ? '1.5 3' : undefined}
      />
    );
  }
});

export const hlineDefinition = defineComponent({
  type: 'hline',
  name: 'Horizontal line',
  category: 'Basic',
  w: 240,
  h: 8,
  keywords: ['line', 'rule', 'separator'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.5 },
  render: (el) => (
    <line x1={0} y1={el.h / 2} x2={el.w} y2={el.h / 2} stroke={el.stroke} strokeWidth={strokeWidth(el)} strokeLinecap="round" />
  ),
  supportsText: false
});

export const vlineDefinition = defineComponent({
  type: 'vline',
  name: 'Vertical line',
  category: 'Basic',
  w: 8,
  h: 180,
  keywords: ['line', 'rule', 'separator'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.5 },
  render: (el) => (
    <line x1={el.w / 2} y1={0} x2={el.w / 2} y2={el.h} stroke={el.stroke} strokeWidth={strokeWidth(el)} strokeLinecap="round" />
  ),
  supportsText: false
});

export const rectangleDefinition = defineComponent({
  type: 'rectangle',
  name: 'Rectangle',
  category: 'Basic',
  w: 160,
  h: 100,
  keywords: ['box', 'shape'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 4 },
  render: (el) => <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} radius={el.radius} />,
  supportsText: false
});

export const ellipseDefinition = defineComponent({
  type: 'ellipse',
  name: 'Ellipse',
  category: 'Basic',
  w: 120,
  h: 120,
  keywords: ['circle', 'oval', 'shape'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5 },
  render: (el) => (
    <ellipse
      cx={el.w / 2}
      cy={el.h / 2}
      rx={Math.max(0, el.w / 2 - strokeWidth(el) / 2)}
      ry={Math.max(0, el.h / 2 - strokeWidth(el) / 2)}
      fill={el.fill === 'transparent' ? 'none' : el.fill}
      stroke={el.stroke}
      strokeWidth={strokeWidth(el)}
    />
  )
});

export const triangleDefinition = defineComponent({
  type: 'triangle',
  name: 'Triangle',
  category: 'Basic',
  w: 120,
  h: 100,
  keywords: ['shape', 'arrow'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5 },
  props: { direction: 'up' },
  fields: [{ key: 'direction', label: 'Direction', kind: 'select', options: [
    { value: 'up', label: 'Up' },
    { value: 'down', label: 'Down' },
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' }
  ] }],
  render: (el) => {
    const dir = pString(el, 'direction', 'up');
    let points = `${el.w / 2},0 ${el.w},${el.h} 0,${el.h}`;
    if (dir === 'down') points = `0,0 ${el.w},0 ${el.w / 2},${el.h}`;
    if (dir === 'left') points = `${el.w},0 ${el.w},${el.h} 0,${el.h / 2}`;
    if (dir === 'right') points = `0,0 ${el.w},${el.h / 2} 0,${el.h}`;
    return <polygon points={points} fill={el.fill === 'transparent' ? 'none' : el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} strokeLinejoin="round" />;
  }
});

export const polygonDefinition = defineComponent({
  type: 'polygon',
  name: 'Polygon',
  category: 'Basic',
  w: 120,
  h: 110,
  keywords: ['shape', 'hexagon', 'pentagon'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5 },
  props: { sides: 6 },
  fields: [{ key: 'sides', label: 'Sides', kind: 'number', min: 3, max: 12, step: 1 }],
  render: (el) => {
    const count = Math.max(3, Math.round(pNumber(el, 'sides', 6)));
    const cx = el.w / 2;
    const cy = el.h / 2;
    const rx = el.w / 2 - 1;
    const ry = el.h / 2 - 1;
    const pts: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
      pts.push(`${cx + Math.cos(angle) * rx},${cy + Math.sin(angle) * ry}`);
    }
    return <polygon points={pts.join(' ')} fill={el.fill === 'transparent' ? 'none' : el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} strokeLinejoin="round" />;
  }
});

export const freeformDefinition = defineComponent({
  type: 'freeform',
  name: 'Freeform',
  category: 'Basic',
  w: 140,
  h: 110,
  keywords: ['shape', 'blob', 'cloud'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5 },
  render: (el) => (
    <path
      d={`M ${el.w * 0.12} ${el.h * 0.55} C ${el.w * 0.02} ${el.h * 0.25}, ${el.w * 0.28} ${el.h * 0.02}, ${el.w * 0.5} ${el.h * 0.12} C ${el.w * 0.72} ${el.h * 0.02}, ${el.w * 0.98} ${el.h * 0.22}, ${el.w * 0.9} ${el.h * 0.48} C ${el.w * 1.02} ${el.h * 0.72}, ${el.w * 0.8} ${el.h * 0.98}, ${el.w * 0.56} ${el.h * 0.9} C ${el.w * 0.34} ${el.h * 1.02}, ${el.w * 0.06} ${el.h * 0.82}, ${el.w * 0.12} ${el.h * 0.55} Z`}
      fill={el.fill === 'transparent' ? 'none' : el.fill}
      stroke={el.stroke}
      strokeWidth={strokeWidth(el)}
      strokeLinejoin="round"
    />
  )
});

export const arrowDefinition = defineComponent({
  type: 'arrow',
  name: 'Arrow',
  category: 'Basic',
  w: 140,
  h: 48,
  keywords: ['connector', 'direction'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.8 },
  props: { direction: 'right' },
  fields: [{ key: 'direction', label: 'Direction', kind: 'select', options: [
    { value: 'right', label: 'Right' },
    { value: 'left', label: 'Left' },
    { value: 'down', label: 'Down' },
    { value: 'up', label: 'Up' }
  ] }],
  render: (el) => {
    const dir = pString(el, 'direction', 'right');
    const sw = strokeWidth(el);
    if (dir === 'left' || dir === 'right') {
      const y = el.h / 2;
      const start = dir === 'right' ? 0 : el.w;
      const end = dir === 'right' ? el.w : 0;
      const head = Math.min(12, el.w * 0.25) * (dir === 'right' ? 1 : -1);
      return (
        <g>
          <Line x1={start} y1={y} x2={end} y2={y} stroke={el.stroke} strokeWidth={sw} />
          <polyline points={`${end - head},${y - head * 0.6} ${end},${y} ${end - head},${y + head * 0.6}`} fill="none" stroke={el.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    }
    const x = el.w / 2;
    const start = dir === 'down' ? 0 : el.h;
    const end = dir === 'down' ? el.h : 0;
    const head = Math.min(12, el.h * 0.25) * (dir === 'down' ? 1 : -1);
    return (
      <g>
        <Line x1={x} y1={start} x2={x} y2={end} stroke={el.stroke} strokeWidth={sw} />
        <polyline points={`${x - head * 0.6},${end - head} ${x},${end} ${x + head * 0.6},${end - head}`} fill="none" stroke={el.stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }
});

export const calloutDefinition = defineComponent({
  type: 'callout',
  name: 'Callout',
  category: 'Basic',
  w: 240,
  h: 110,
  supportsText: true,
  keywords: ['note', 'annotation', 'hint'],
  defaults: { fill: '#fff8dc', stroke: INK, strokeWidth: 1.5, radius: 8, fontSize: 13, text: 'Callout note' },
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} radius={el.radius} />
      <path d={`M 20 ${el.h - 1} L 34 ${el.h - 1} L 22 ${el.h - 12}`} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} strokeLinejoin="round" />
      <TextBlock
        x={12}
        y={12}
        w={el.w - 24}
        h={el.h - 24}
        text={el.text || 'Callout note'}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={el.fontWeight}
        color={el.textColor}
        lineHeight={el.lineHeight}
        vAlign="middle"
      />
    </g>
  )
});

export const stickyNoteDefinition = defineComponent({
  type: 'sticky',
  name: 'Sticky note',
  category: 'Basic',
  w: 180,
  h: 150,
  supportsText: true,
  keywords: ['note', 'postit', 'yellow'],
  defaults: { fill: '#fff59d', stroke: '#d4c34a', strokeWidth: 1.2, fontSize: 15, fontFamily: FONT_SKETCH, text: 'Sticky note' },
  render: (el) => (
    <g>
      <polygon
        points={`0,0 ${el.w},0 ${el.w},${el.h * 0.82} ${el.w * 0.82},${el.h} 0,${el.h}`}
        fill={el.fill}
        stroke={el.stroke}
        strokeWidth={strokeWidth(el)}
        strokeLinejoin="round"
      />
      <path d={`M ${el.w * 0.82} ${el.h} L ${el.w * 0.82} ${el.h * 0.82} L ${el.w} ${el.h * 0.82}`} fill="none" stroke={el.stroke} strokeWidth={strokeWidth(el)} opacity={0.6} />
      <TextBlock
        x={14}
        y={12}
        w={el.w - 28}
        h={el.h - 26}
        text={el.text || 'Sticky note'}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={el.fontWeight}
        color={el.textColor}
        lineHeight={el.lineHeight}
        align={el.textAlign}
      />
    </g>
  )
});

export const speechBubbleDefinition = defineComponent({
  type: 'speech',
  name: 'Speech bubble',
  category: 'Basic',
  w: 220,
  h: 100,
  supportsText: true,
  keywords: ['comment', 'message', 'chat'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, fontSize: 14, text: 'Speech bubble' },
  render: (el) => {
    const tail = 16;
    const bodyH = el.h - tail;
    return (
      <g>
        <path
          d={`M 10 0 H ${el.w - 10} Q ${el.w} 0 ${el.w} 10 V ${bodyH - 10} Q ${el.w} ${bodyH} ${el.w - 10} ${bodyH} H 42 L 30 ${el.h} L 28 ${bodyH} H 10 Q 0 ${bodyH} 0 ${bodyH - 10} V 10 Q 0 0 10 0 Z`}
          fill={el.fill}
          stroke={el.stroke}
          strokeWidth={strokeWidth(el)}
          strokeLinejoin="round"
        />
        <TextBlock
          x={12}
          y={10}
          w={el.w - 24}
          h={bodyH - 20}
          text={el.text || 'Speech bubble'}
          fontSize={el.fontSize}
          fontFamily={el.fontFamily}
          fontWeight={el.fontWeight}
          color={el.textColor}
          lineHeight={el.lineHeight}
          align={el.textAlign}
          vAlign="middle"
        />
      </g>
    );
  }
});

export const thoughtBubbleDefinition = defineComponent({
  type: 'thought',
  name: 'Thought bubble',
  category: 'Basic',
  w: 220,
  h: 110,
  supportsText: true,
  keywords: ['comment', 'cloud', 'think'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, fontSize: 14, text: 'Thought bubble' },
  render: (el) => (
    <g>
      <ellipse cx={el.w / 2} cy={el.h * 0.38} rx={el.w / 2 - 1} ry={el.h * 0.34} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} />
      <ellipse cx={el.w * 0.25} cy={el.h * 0.86} rx={9} ry={7} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} />
      <ellipse cx={el.w * 0.15} cy={el.h * 0.97} rx={5} ry={4} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} />
      <TextBlock
        x={16}
        y={el.h * 0.1}
        w={el.w - 32}
        h={el.h * 0.56}
        text={el.text || 'Thought bubble'}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={el.fontWeight}
        color={el.textColor}
        lineHeight={el.lineHeight}
        align={el.textAlign}
        vAlign="middle"
      />
    </g>
  )
});

export const annotationDefinition = defineComponent({
  type: 'annotation',
  name: 'Annotation',
  category: 'Basic',
  w: 220,
  h: 60,
  supportsText: true,
  keywords: ['note', 'red', 'comment'],
  defaults: { fill: 'transparent', stroke: '#dc2626', strokeWidth: 1.5, fontSize: 14, textColor: '#dc2626', text: 'Annotation', radius: 4 },
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} radius={el.radius} strokeDasharray="7 4" />
      <TextBlock
        x={10}
        y={0}
        w={el.w - 20}
        h={el.h}
        text={el.text || 'Annotation'}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={el.fontWeight}
        fontStyle={el.fontStyle}
        color={el.textColor}
        lineHeight={el.lineHeight}
        align={el.textAlign}
        vAlign="middle"
      />
    </g>
  )
});

export const connectorDefinition = defineComponent({
  type: 'connector',
  name: 'Connector',
  category: 'Basic',
  w: 160,
  h: 2,
  keywords: ['line', 'flow', 'arrow'],
  defaults: { fill: 'transparent', stroke: '#6b7280', strokeWidth: 1.6 },
  props: { endArrow: true, startArrow: false, style: 'straight' },
  fields: [
    { key: 'endArrow', label: 'End arrow', kind: 'boolean' },
    { key: 'startArrow', label: 'Start arrow', kind: 'boolean' },
    { key: 'style', label: 'Style', kind: 'select', options: [
      { value: 'straight', label: 'Straight' },
      { value: 'elbow', label: 'Elbow' }
    ] }
  ],
  render: (el) => {
    const y = el.h / 2;
    const arrow = Math.min(10, el.w * 0.2);
    return (
      <g fill="none" stroke={el.stroke} strokeWidth={strokeWidth(el)} strokeLinecap="round" strokeLinejoin="round">
        <line x1={0} y1={y} x2={el.w} y2={y} />
        {pBool(el, 'endArrow', true) && (
          <polyline points={`${el.w - arrow},${y - arrow * 0.55} ${el.w},${y} ${el.w - arrow},${y + arrow * 0.55}`} />
        )}
        {pBool(el, 'startArrow') && (
          <polyline points={`${arrow},${y - arrow * 0.55} 0,${y} ${arrow},${y + arrow * 0.55}`} />
        )}
      </g>
    );
  }
});

export const bracketDefinition = defineComponent({
  type: 'bracket',
  name: 'Bracket',
  category: 'Basic',
  w: 40,
  h: 120,
  keywords: ['brace', 'group', 'annotation'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.5 },
  props: { direction: 'left' },
  fields: [{ key: 'direction', label: 'Direction', kind: 'select', options: [
    { value: 'left', label: 'Left' },
    { value: 'right', label: 'Right' },
    { value: 'up', label: 'Up' },
    { value: 'down', label: 'Down' }
  ] }],
  render: (el) => {
    const dir = pString(el, 'direction', 'left');
    const sw = strokeWidth(el);
    if (dir === 'left' || dir === 'right') {
      const x = dir === 'left' ? el.w * 0.6 : el.w * 0.4;
      const tip = dir === 'left' ? 0 : el.w;
      return (
        <path
          d={`M ${x} 0 H ${tip + (dir === 'left' ? 10 : -10)} Q ${tip} 0 ${tip} 10 V ${el.h / 2 - 10} Q ${tip} ${el.h / 2} ${dir === 'left' ? x : x} ${el.h / 2} Q ${tip} ${el.h / 2} ${tip} ${el.h / 2 + 10} V ${el.h - 10} Q ${tip} ${el.h} ${tip + (dir === 'left' ? 10 : -10)} ${el.h} H ${x}`}
          transform={dir === 'left' ? `scale(-1 1) translate(${-el.w} 0)` : undefined}
          fill="none"
          stroke={el.stroke}
          strokeWidth={sw}
          strokeLinecap="round"
        />
      );
    }
    return (
      <path
        d={`M 0 ${el.h * 0.4} H ${el.w / 2 - 10} Q ${el.w / 2} ${el.h * 0.4} ${el.w / 2} ${el.h * 0.4 - 10} V 0 M ${el.w / 2} ${el.h * 0.4} Q ${el.w / 2} ${el.h * 0.4} ${el.w / 2 + 10} ${el.h * 0.4} H ${el.w}`}
        transform={dir === 'up' ? 'scale(1 -1) translate(0 -' + el.h + ')' : undefined}
        fill="none"
        stroke={el.stroke}
        strokeWidth={sw}
        strokeLinecap="round"
      />
    );
  }
});

export const commentPinDefinition = defineComponent({
  type: 'commentPin',
  name: 'Comment pin',
  category: 'Basic',
  w: 32,
  h: 40,
  supportsText: true,
  keywords: ['comment', 'pin', 'feedback'],
  defaults: { fill: '#f59e0b', stroke: '#b45309', strokeWidth: 1.2, fontSize: 13, textColor: '#ffffff', text: '1' },
  render: (el) => (
    <g>
      <path d={`M ${el.w / 2} ${el.h} L ${el.w / 2 - 7} ${el.h - 12} H ${el.w / 2 + 7} Z`} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} strokeLinejoin="round" />
      <circle cx={el.w / 2} cy={el.w / 2} r={Math.min(el.w, el.h) / 2 - 1} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} />
      <TextBlock
        x={0}
        y={0}
        w={el.w}
        h={el.w}
        text={el.text || '1'}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={700}
        color={el.textColor}
        align="center"
        vAlign="middle"
      />
    </g>
  )
});

export const numberPinDefinition = defineComponent({
  type: 'numberPin',
  name: 'Number pin',
  category: 'Basic',
  w: 26,
  h: 26,
  supportsText: true,
  keywords: ['step', 'number', 'badge'],
  defaults: { fill: INK, stroke: INK, strokeWidth: 1, fontSize: 12, textColor: '#ffffff', text: '1' },
  render: (el) => (
    <g>
      <circle cx={el.w / 2} cy={el.h / 2} r={Math.min(el.w, el.h) / 2 - 1} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} />
      <TextBlock
        x={0}
        y={0}
        w={el.w}
        h={el.h}
        text={el.text || '1'}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={700}
        color={el.textColor}
        align="center"
        vAlign="middle"
      />
    </g>
  )
});

export const highlightDefinition = defineComponent({
  type: 'highlight',
  name: 'Highlight',
  category: 'Basic',
  w: 180,
  h: 34,
  keywords: ['marker', 'emphasis'],
  defaults: { fill: '#fef08a', stroke: 'transparent', strokeWidth: 0, radius: 4, opacity: 0.75 },
  render: (el) => <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={strokeWidth(el)} radius={el.radius} opacity={el.opacity} />,
  supportsText: false
});

export const sectionLabelDefinition = defineComponent({
  type: 'sectionLabel',
  name: 'Section label',
  category: 'Basic',
  w: 180,
  h: 24,
  supportsText: true,
  keywords: ['caption', 'group label', 'eyebrow'],
  defaults: { fill: 'transparent', stroke: '#9aa0a8', strokeWidth: 1, fontSize: 10, textColor: '#6b7280', text: 'SECTION', letterSpacing: 1.6 },
  render: (el) => (
    <g>
      <TextBlock
        x={0}
        y={0}
        w={el.w}
        h={el.h - 4}
        text={(el.text || 'SECTION').toUpperCase()}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        fontWeight={600}
        color={el.textColor}
        letterSpacing={el.letterSpacing || 1.6}
        vAlign="middle"
      />
      <line x1={0} y1={el.h - 1} x2={el.w} y2={el.h - 1} stroke={el.stroke} strokeWidth={strokeWidth(el)} />
    </g>
  )
});

export const basicDefinitions = [
  textDefinition,
  richTextDefinition,
  headingDefinition,
  paragraphDefinition,
  labelDefinition,
  linkDefinition,
  iconDefinition,
  imageDefinition,
  imagePlaceholderDefinition,
  linesDefinition,
  dividerDefinition,
  hlineDefinition,
  vlineDefinition,
  rectangleDefinition,
  ellipseDefinition,
  triangleDefinition,
  polygonDefinition,
  freeformDefinition,
  arrowDefinition,
  calloutDefinition,
  stickyNoteDefinition,
  speechBubbleDefinition,
  thoughtBubbleDefinition,
  annotationDefinition,
  connectorDefinition,
  bracketDefinition,
  commentPinDefinition,
  numberPinDefinition,
  highlightDefinition,
  sectionLabelDefinition
];
