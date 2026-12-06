import { FONT_MONO, FONT_SKETCH, INK, INK_SOFT, PLACEHOLDER, WIREFRAME_BG } from '../../constants';
import type { WFElement } from '../../types';
import { defineComponent } from './define';
import {
  Box,
  CheckGlyph,
  Chevron,
  IconGlyph,
  StarGlyph,
  TextBlock,
  pLines,
  pNumber,
  pString
} from './common';

function sw(el: WFElement): number {
  return Math.max(0, el.strokeWidth);
}

function parseValues(raw: string, fallback: number[]): number[] {
  const parsed = raw
    .split(/[\s,;]+/)
    .map((value) => Number.parseFloat(value))
    .filter((value) => Number.isFinite(value));
  return parsed.length ? parsed : fallback;
}
 
export const tableDefinition = defineComponent({
  type: 'table',
  name: 'Table',
  category: 'Data',
  w: 520,
  h: 220,
  supportsText: false,
  keywords: ['grid', 'rows', 'columns'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.2, radius: 4, fontSize: 11, textColor: INK },
  props: { headers: 'Name,Status,Date,Amount', rows: 5, columns: 4 },
  fields: [
    { key: 'headers', label: 'Headers (comma separated)', kind: 'text' },
    { key: 'rows', label: 'Rows', kind: 'number', min: 2, max: 12, step: 1 },
    { key: 'columns', label: 'Columns', kind: 'number', min: 2, max: 8, step: 1 }
  ],
  render: (el) => {
    const headers = pString(el, 'headers', 'Name,Status,Date,Amount').split(',').map((h) => h.trim());
    const rows = Math.max(2, pNumber(el, 'rows', 5));
    const columns = Math.max(2, Math.min(8, pNumber(el, 'columns', headers.length || 4)));
    const headerH = 30;
    const rowH = (el.h - headerH) / rows;
    const colW = el.w / columns;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <rect x={1} y={1} width={el.w - 2} height={headerH - 1} rx={el.radius - 1} fill="#f1f3f5" />
        {Array.from({ length: columns }, (_, c) => (
          <g key={c}>
            {c > 0 && <line x1={c * colW} y1={0} x2={c * colW} y2={el.h} stroke="#dfe2e6" strokeWidth={1} />}
            <TextBlock x={c * colW + 10} y={0} w={colW - 20} h={headerH} text={headers[c] ?? `Column ${c + 1}`} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
          </g>
        ))}
        {Array.from({ length: rows }, (_, r) => (
          <g key={r}>
            <line x1={0} y1={headerH + r * rowH} x2={el.w} y2={headerH + r * rowH} stroke="#dfe2e6" strokeWidth={1} />
            {Array.from({ length: columns }, (_, c) => (
              <rect key={c} x={c * colW + 10} y={headerH + r * rowH + rowH / 2 - 4} width={Math.max(16, colW * (0.25 + ((r + c) % 4) * 0.12))} height={7} rx={3.5} fill={PLACEHOLDER} opacity={0.7} />
            ))}
          </g>
        ))}
      </g>
    );
  }
});

export const dataGridDefinition = defineComponent({
  type: 'dataGrid',
  name: 'Data grid',
  category: 'Data',
  w: 560,
  h: 280,
  supportsText: false,
  keywords: ['table', 'filters', 'records'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.2, radius: 5, fontSize: 11, textColor: INK },
  props: { rows: 6 },
  fields: [{ key: 'rows', label: 'Rows', kind: 'number', min: 2, max: 12, step: 1 }],
  render: (el) => {
    const rows = Math.max(2, pNumber(el, 'rows', 6));
    const toolbarH = 40;
    const headerH = 28;
    const rowH = (el.h - toolbarH - headerH) / rows;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={12} y={0} w={el.w - 180} h={toolbarH} text="Records" fontSize={13} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
        <rect x={el.w - 154} y={10} width={88} height={22} rx={4} fill="#f1f3f5" stroke="#d1d5db" strokeWidth={1} />
        <TextBlock x={el.w - 146} y={10} w={72} h={22} text="Filter" fontSize={10} fontFamily={el.fontFamily} color={INK_SOFT} vAlign="middle" />
        <rect x={el.w - 58} y={10} width={48} height={22} rx={4} fill={INK} />
        <TextBlock x={el.w - 58} y={10} w={48} h={22} text="+ New" fontSize={10} fontFamily={el.fontFamily} color="#ffffff" align="center" vAlign="middle" />
        <line x1={0} y1={toolbarH} x2={el.w} y2={toolbarH} stroke={el.stroke} strokeWidth={1} />
        <rect x={1} y={toolbarH + 1} width={el.w - 2} height={headerH - 1} fill="#f8f9fa" />
        <rect x={10} y={toolbarH + 7} width={13} height={13} rx={2} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={1.2} />
        {['Name', 'Owner', 'Status', 'Updated'].map((header, index) => (
          <TextBlock key={header} x={38 + index * (el.w - 48) / 4} y={toolbarH} w={(el.w - 48) / 4 - 8} h={headerH} text={header} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
        ))}
        {Array.from({ length: rows }, (_, r) => (
          <g key={r}>
            <line x1={0} y1={toolbarH + headerH + r * rowH} x2={el.w} y2={toolbarH + headerH + r * rowH} stroke="#e5e7eb" strokeWidth={1} />
            <rect x={10} y={toolbarH + headerH + r * rowH + rowH / 2 - 6} width={13} height={13} rx={2} fill={WIREFRAME_BG} stroke="#c7cbd1" strokeWidth={1} />
            {Array.from({ length: 4 }, (_, c) => (
              <g key={c}>
                {c === 2 ? (
                  <g>
                    <rect x={38 + c * (el.w - 48) / 4} y={toolbarH + headerH + r * rowH + rowH / 2 - 9} width={58} height={18} rx={9} fill={r % 3 === 0 ? '#dcfce7' : r % 3 === 1 ? '#fef3c7' : '#e0e7ff'} />
                    <TextBlock x={38 + c * (el.w - 48) / 4} y={toolbarH + headerH + r * rowH + rowH / 2 - 9} w={58} h={18} text={r % 3 === 0 ? 'Active' : r % 3 === 1 ? 'Pending' : 'Draft'} fontSize={9} fontFamily={el.fontFamily} color={INK_SOFT} align="center" vAlign="middle" />
                  </g>
                ) : c === 1 ? (
                  <g>
                    <circle cx={38 + c * (el.w - 48) / 4 + 8} cy={toolbarH + headerH + r * rowH + rowH / 2} r={7} fill="#d1d5db" />
                    <rect x={38 + c * (el.w - 48) / 4 + 20} y={toolbarH + headerH + r * rowH + rowH / 2 - 4} width={Math.min(70, (el.w - 48) / 4 - 28)} height={7} rx={3.5} fill={PLACEHOLDER} />
                  </g>
                ) : (
                  <rect x={38 + c * (el.w - 48) / 4} y={toolbarH + headerH + r * rowH + rowH / 2 - 4} width={(el.w - 48) / 4 * (c === 0 ? 0.62 : 0.42)} height={7} rx={3.5} fill={PLACEHOLDER} />
                )}
              </g>
            ))}
          </g>
        ))}
      </g>
    );
  }
});

export const listDefinition = defineComponent({
  type: 'list',
  name: 'List',
  category: 'Data',
  w: 320,
  h: 260,
  supportsText: false,
  keywords: ['rows', 'items', 'menu'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.2, radius: 5, fontSize: 12, textColor: INK },
  props: { items: 'First list item\nSecond list item\nThird list item\nFourth list item', rows: 4, showAvatar: true },
  fields: [
    { key: 'items', label: 'Items (one per line)', kind: 'textarea' },
    { key: 'rows', label: 'Rows', kind: 'number', min: 2, max: 8, step: 1 },
    { key: 'showAvatar', label: 'Show avatars', kind: 'boolean' }
  ],
  render: (el) => {
    const items = pLines(el, 'items', ['First list item', 'Second list item', 'Third list item', 'Fourth list item']);
    const rows = Math.max(2, Math.min(items.length, pNumber(el, 'rows', 4)));
    const rowH = (el.h - 2) / rows;
    const showAvatar = el.props.showAvatar !== false;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        {Array.from({ length: rows }, (_, index) => (
          <g key={index}>
            {showAvatar && <circle cx={24} cy={index * rowH + rowH / 2 + 1} r={Math.min(13, rowH * 0.3)} fill="#e5e7eb" stroke="#c7cbd1" strokeWidth={1} />}
            <TextBlock x={showAvatar ? 46 : 14} y={index * rowH + 1} w={el.w - (showAvatar ? 76 : 44)} h={rowH - 4} text={items[index] ?? `Item ${index + 1}`} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
            <IconGlyph name="chevronRight" x={el.w - 22} y={index * rowH + rowH / 2 - 6} size={12} color={INK_SOFT} />
            {index < rows - 1 && <line x1={showAvatar ? 46 : 12} y1={(index + 1) * rowH} x2={el.w - 12} y2={(index + 1) * rowH} stroke="#e5e7eb" strokeWidth={1} />}
          </g>
        ))}
      </g>
    );
  }
});

export const numberedListDefinition = defineComponent({
  type: 'numberedList',
  name: 'Numbered list',
  category: 'Data',
  w: 300,
  h: 200,
  supportsText: false,
  keywords: ['steps', 'ordered', 'items'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.3, fontSize: 12, textColor: INK },
  props: { items: 'First step\nSecond step\nThird step\nFourth step' },
  fields: [{ key: 'items', label: 'Items (one per line)', kind: 'textarea' }],
  render: (el) => {
    const items = pLines(el, 'items', ['First step', 'Second step', 'Third step', 'Fourth step']);
    const rowH = el.h / Math.max(1, items.length);
    return (
      <g>
        {items.map((item, index) => (
          <g key={index}>
            <circle cx={11} cy={index * rowH + rowH / 2} r={10} fill={el.fill === 'transparent' ? 'none' : el.fill} stroke={el.stroke} strokeWidth={sw(el)} />
            <text x={11} y={index * rowH + rowH / 2 + 4} textAnchor="middle" fontSize={10} fontFamily={el.fontFamily} fill={el.textColor}>{index + 1}</text>
            <TextBlock x={30} y={index * rowH} w={el.w - 30} h={rowH} text={item} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
          </g>
        ))}
      </g>
    );
  }
});

export const bulletListDefinition = defineComponent({
  type: 'bulletList',
  name: 'Bullet list',
  category: 'Data',
  w: 300,
  h: 170,
  supportsText: false,
  keywords: ['bullets', 'unordered', 'items'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.3, fontSize: 12, textColor: INK },
  props: { items: 'First bullet point\nSecond bullet point\nThird bullet point', bullet: 'dot' },
  fields: [
    { key: 'items', label: 'Items (one per line)', kind: 'textarea' },
    { key: 'bullet', label: 'Bullet style', kind: 'select', options: [
      { value: 'dot', label: 'Dot' },
      { value: 'check', label: 'Check' },
      { value: 'dash', label: 'Dash' }
    ] }
  ],
  render: (el) => {
    const items = pLines(el, 'items', ['First bullet point', 'Second bullet point', 'Third bullet point']);
    const rowH = el.h / Math.max(1, items.length);
    const bullet = pString(el, 'bullet', 'dot');
    return (
      <g>
        {items.map((item, index) => (
          <g key={index}>
            {bullet === 'check' ? (
              <CheckGlyph x={8} y={index * rowH + rowH / 2} size={6} color={el.stroke} />
            ) : bullet === 'dash' ? (
              <line x1={2} y1={index * rowH + rowH / 2} x2={12} y2={index * rowH + rowH / 2} stroke={el.stroke} strokeWidth={1.6} strokeLinecap="round" />
            ) : (
              <circle cx={7} cy={index * rowH + rowH / 2} r={3} fill={el.stroke} />
            )}
            <TextBlock x={24} y={index * rowH} w={el.w - 24} h={rowH} text={item} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
          </g>
        ))}
      </g>
    );
  }
});

function chartFrame(el: WFElement, title: string) {
  return (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <TextBlock x={16} y={12} w={el.w - 32} h={22} text={title} fontSize={13} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} />
    </g>
  );
}

export const chartPlaceholderDefinition = defineComponent({
  type: 'chartPlaceholder',
  name: 'Chart placeholder',
  category: 'Data',
  w: 320,
  h: 220,
  supportsText: true,
  keywords: ['chart', 'graph', 'placeholder'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 6, fontSize: 13, text: 'Chart title' },
  render: (el) => {
    const chartTop = 44;
    const chartBottom = el.h - 30;
    const chartLeft = 40;
    const chartRight = el.w - 20;
    return (
      <g>
        {chartFrame(el, el.text || 'Chart title')}
        <line x1={chartLeft} y1={chartTop} x2={chartLeft} y2={chartBottom} stroke={INK_SOFT} strokeWidth={1.2} />
        <line x1={chartLeft} y1={chartBottom} x2={chartRight} y2={chartBottom} stroke={INK_SOFT} strokeWidth={1.2} />
        <polyline
          points={Array.from({ length: 6 }, (_, i) => {
            const x = chartLeft + ((chartRight - chartLeft) * i) / 5;
            const y = chartBottom - (chartBottom - chartTop) * (0.25 + ((i * 7) % 5) * 0.14);
            return `${x},${y}`;
          }).join(' ')}
          fill="none"
          stroke={el.stroke}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {Array.from({ length: 5 }, (_, i) => (
          <line key={i} x1={chartLeft} y1={chartTop + ((chartBottom - chartTop) * i) / 4} x2={chartRight} y2={chartTop + ((chartBottom - chartTop) * i) / 4} stroke="#eceef0" strokeWidth={1} />
        ))}
        <TextBlock x={8} y={chartTop - 8} w={30} h={16} text="100" fontSize={9} fontFamily={el.fontFamily} color={INK_SOFT} />
        <TextBlock x={8} y={chartBottom - 8} w={30} h={16} text="0" fontSize={9} fontFamily={el.fontFamily} color={INK_SOFT} />
      </g>
    );
  }
});

export const barChartDefinition = defineComponent({
  type: 'barChart',
  name: 'Bar chart',
  category: 'Data',
  w: 360,
  h: 240,
  supportsText: true,
  keywords: ['chart', 'bars', 'analytics'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 6, fontSize: 13, text: 'Monthly revenue' },
  props: { values: '32,48,26,64,52,76,44' },
  fields: [{ key: 'values', label: 'Values (comma separated)', kind: 'text' }],
  render: (el) => {
    const values = parseValues(pString(el, 'values', '32,48,26,64,52,76,44'), [32, 48, 26, 64, 52, 76, 44]);
    const max = Math.max(...values, 1);
    const top = 48;
    const bottom = el.h - 28;
    const left = 32;
    const width = el.w - left - 16;
    const slot = width / values.length;
    return (
      <g>
        {chartFrame(el, el.text || 'Monthly revenue')}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={left} y1={top + ((bottom - top) * i) / 3} x2={el.w - 16} y2={top + ((bottom - top) * i) / 3} stroke="#eceef0" strokeWidth={1} />
        ))}
        {values.map((value, index) => {
          const h = ((bottom - top) * value) / max;
          return (
            <g key={index}>
              <rect x={left + slot * index + slot * 0.18} y={bottom - h} width={slot * 0.64} height={h} rx={2} fill={el.stroke} opacity={0.24 + (index % 4) * 0.16} />
              <TextBlock x={left + slot * index} y={bottom + 4} w={slot} h={16} text={['M', 'T', 'W', 'T', 'F', 'S', 'S'][index] ?? String(index + 1)} fontSize={9} fontFamily={el.fontFamily} color={INK_SOFT} align="center" />
            </g>
          );
        })}
        <line x1={left} y1={bottom} x2={el.w - 16} y2={bottom} stroke={el.stroke} strokeWidth={1.2} />
      </g>
    );
  }
});

export const lineChartDefinition = defineComponent({
  type: 'lineChart',
  name: 'Line chart',
  category: 'Data',
  w: 380,
  h: 240,
  supportsText: true,
  keywords: ['chart', 'trend', 'analytics'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 6, fontSize: 13, text: 'Weekly traffic' },
  props: { values: '24,38,30,52,46,68,60,82' },
  fields: [{ key: 'values', label: 'Values (comma separated)', kind: 'text' }],
  render: (el) => {
    const values = parseValues(pString(el, 'values', '24,38,30,52,46,68,60,82'), [24, 38, 30, 52, 46, 68, 60, 82]);
    const max = Math.max(...values, 1);
    const top = 48;
    const bottom = el.h - 28;
    const left = 34;
    const right = el.w - 18;
    const points = values.map((value, index) => {
      const x = left + ((right - left) * index) / Math.max(1, values.length - 1);
      const y = bottom - ((bottom - top) * value) / max;
      return { x, y };
    });
    const pathLine = points.map((point) => `${point.x},${point.y}`).join(' ');
    const area = `${left},${bottom} ${pathLine} ${right},${bottom}`;
    return (
      <g>
        {chartFrame(el, el.text || 'Weekly traffic')}
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={left} y1={top + ((bottom - top) * i) / 3} x2={right} y2={top + ((bottom - top) * i) / 3} stroke="#eceef0" strokeWidth={1} />
        ))}
        <polygon points={area} fill={el.stroke} opacity={0.09} />
        <polyline points={pathLine} fill="none" stroke={el.stroke} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((point, index) => (
          <circle key={index} cx={point.x} cy={point.y} r={2.6} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={1.5} />
        ))}
        <line x1={left} y1={bottom} x2={right} y2={bottom} stroke={el.stroke} strokeWidth={1.2} />
      </g>
    );
  }
});

export const pieChartDefinition = defineComponent({
  type: 'pieChart',
  name: 'Pie chart',
  category: 'Data',
  w: 300,
  h: 220,
  supportsText: true,
  keywords: ['chart', 'donut', 'share'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 6, fontSize: 12, text: 'Traffic sources' },
  props: { values: '45,30,25', labels: 'Direct\nSearch\nSocial' },
  fields: [
    { key: 'values', label: 'Values (comma separated)', kind: 'text' },
    { key: 'labels', label: 'Labels (one per line)', kind: 'textarea' }
  ],
  render: (el) => {
    const values = parseValues(pString(el, 'values', '45,30,25'), [45, 30, 25]);
    const total = values.reduce((sum, value) => sum + value, 0) || 1;
    const labels = pLines(el, 'labels', ['Direct', 'Search', 'Social']);
    const cx = el.w * 0.34;
    const cy = el.h * 0.56;
    const radius = Math.min(el.w * 0.26, el.h * 0.26);
    let angle = -Math.PI / 2;
    const colors = ['#2b2d33', '#6b7280', '#c7cbd1', '#9aa0a8', '#e5e7eb'];
    return (
      <g>
        {chartFrame(el, el.text || 'Traffic sources')}
        {values.map((value, index) => {
          const sweep = (value / total) * Math.PI * 2;
          const x1 = cx + Math.cos(angle) * radius;
          const y1 = cy + Math.sin(angle) * radius;
          const x2 = cx + Math.cos(angle + sweep) * radius;
          const y2 = cy + Math.sin(angle + sweep) * radius;
          const large = sweep > Math.PI ? 1 : 0;
          const path = `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z`;
          angle += sweep;
          return <path key={index} d={path} fill={colors[index % colors.length]} stroke={WIREFRAME_BG} strokeWidth={1.5} />;
        })}
        <circle cx={cx} cy={cy} r={radius * 0.48} fill={el.fill} />
        <TextBlock x={cx - radius * 0.4} y={cy - 10} w={radius * 0.8} h={20} text="100%" fontSize={13} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} align="center" vAlign="middle" />
        {labels.slice(0, 5).map((label, index) => (
          <g key={index}>
            <rect x={el.w * 0.64} y={el.h * 0.38 + index * 22} width={10} height={10} rx={2} fill={colors[index % colors.length]} />
            <TextBlock x={el.w * 0.64 + 16} y={el.h * 0.38 + index * 22 - 4} w={el.w * 0.32} h={18} text={label} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
          </g>
        ))}
      </g>
    );
  }
});

export const progressDefinition = defineComponent({
  type: 'progress',
  name: 'Progress bar',
  category: 'Data',
  w: 260,
  h: 42,
  supportsText: true,
  keywords: ['loading', 'percent', 'status'],
  defaults: { fill: '#e5e7eb', stroke: INK, strokeWidth: 1, radius: 4, fontSize: 11, text: 'Progress' },
  props: { value: 64, showLabel: true },
  fields: [
    { key: 'value', label: 'Value %', kind: 'number', min: 0, max: 100, step: 1 },
    { key: 'showLabel', label: 'Show label', kind: 'boolean' }
  ],
  render: (el) => {
    const value = Math.max(0, Math.min(100, pNumber(el, 'value', 64)));
    const label = el.text || pString(el, 'label', 'Progress');
    const barY = 20;
    const barH = Math.max(6, el.h - barY - 4);
    return (
      <g>
        <TextBlock x={0} y={0} w={el.w - 40} h={18} text={label} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} />
        {el.props.showLabel !== false && <TextBlock x={el.w - 40} y={0} w={40} h={18} text={`${Math.round(value)}%`} fontSize={el.fontSize} fontFamily={el.fontFamily} color={INK_SOFT} align="right" />}
        <rect x={0} y={barY} width={el.w} height={barH} rx={barH / 2} fill={el.fill} />
        <rect x={0} y={barY} width={(el.w * value) / 100} height={barH} rx={barH / 2} fill={el.stroke} />
      </g>
    );
  }
});

export const ratingDefinition = defineComponent({
  type: 'rating',
  name: 'Rating',
  category: 'Data',
  w: 140,
  h: 26,
  supportsText: false,
  keywords: ['stars', 'review', 'score'],
  defaults: { fill: 'transparent', stroke: '#f59e0b', strokeWidth: 1, fontSize: 12, textColor: INK_SOFT },
  props: { value: 4, max: 5, showValue: true },
  fields: [
    { key: 'value', label: 'Rating', kind: 'number', min: 0, max: 10, step: 1 },
    { key: 'max', label: 'Stars', kind: 'number', min: 1, max: 10, step: 1 },
    { key: 'showValue', label: 'Show value', kind: 'boolean' }
  ],
  render: (el) => {
    const max = Math.max(1, Math.min(10, pNumber(el, 'max', 5)));
    const value = Math.max(0, Math.min(max, pNumber(el, 'value', 4)));
    const size = Math.min(13, el.h / 2);
    const gap = size * 2.4;
    return (
      <g>
        {Array.from({ length: max }, (_, i) => (
          <g key={i} transform={`translate(${i * gap + size} ${el.h / 2})`}>
            <StarGlyph cx={0} cy={0} r={size} filled={i < value} color={el.stroke} />
          </g>
        ))}
        {el.props.showValue !== false && <TextBlock x={max * gap + 8} y={0} w={Math.max(24, el.w - max * gap - 8)} h={el.h} text={`${value}.0`} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />}
      </g>
    );
  }
});

export const statCardDefinition = defineComponent({
  type: 'statCard',
  name: 'Stat card',
  category: 'Data',
  w: 200,
  h: 110,
  supportsText: true,
  keywords: ['metric', 'number', 'dashboard'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 8, fontSize: 12, text: 'Active users' },
  props: { value: '12,483', delta: '+8.2%', up: true },
  fields: [
    { key: 'value', label: 'Value', kind: 'text' },
    { key: 'delta', label: 'Change', kind: 'text' },
    { key: 'up', label: 'Positive', kind: 'boolean' }
  ],
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <TextBlock x={16} y={14} w={el.w - 32} h={18} text={el.text || 'Active users'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={INK_SOFT} />
      <TextBlock x={16} y={36} w={el.w - 32} h={34} text={pString(el, 'value', '12,483')} fontSize={26} fontFamily={FONT_SKETCH} fontWeight={700} color={el.textColor} />
      <TextBlock x={16} y={el.h - 28} w={el.w - 32} h={18} text={`${pString(el, 'delta', '+8.2%')} vs last week`} fontSize={10} fontFamily={el.fontFamily} color={el.props.up === false ? '#dc2626' : '#059669'} />
      <path d={`M ${el.w - 30} 24 h 14 M ${el.w - 23} 17 v 14`} stroke="#059669" strokeWidth={1.2} opacity={el.props.up === false ? 0 : 0.6} />
    </g>
  )
});

export const kpiCardDefinition = defineComponent({
  type: 'kpiCard',
  name: 'KPI card',
  category: 'Data',
  w: 240,
  h: 130,
  supportsText: true,
  keywords: ['metric', 'sparkline', 'dashboard'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 8, fontSize: 12, text: 'Conversion rate' },
  props: { value: '4.8%', trend: '12,18,14,24,22,30,28,38' },
  fields: [
    { key: 'value', label: 'Value', kind: 'text' },
    { key: 'trend', label: 'Trend values', kind: 'text' }
  ],
  render: (el) => {
    const values = parseValues(pString(el, 'trend', '12,18,14,24,22,30,28,38'), [12, 18, 14, 24, 22, 30, 28, 38]);
    const max = Math.max(...values, 1);
    const chartW = el.w - 32;
    const chartH = 34;
    const points = values.map((value, index) => `${16 + (chartW * index) / Math.max(1, values.length - 1)},${el.h - 16 - (chartH * value) / max}`).join(' ');
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={16} y={12} w={el.w - 32} h={18} text={el.text || 'Conversion rate'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={INK_SOFT} />
        <TextBlock x={16} y={32} w={el.w - 32} h={32} text={pString(el, 'value', '4.8%')} fontSize={24} fontFamily={FONT_SKETCH} fontWeight={700} color={el.textColor} />
        <polyline points={points} fill="none" stroke={el.stroke} strokeWidth={1.8} strokeLinejoin="round" />
      </g>
    );
  }
});

export const dashboardWidgetDefinition = defineComponent({
  type: 'dashboardWidget',
  name: 'Dashboard widget',
  category: 'Data',
  w: 300,
  h: 200,
  supportsText: true,
  keywords: ['card', 'chart', 'dashboard'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 8, fontSize: 13, text: 'Widget title' },
  props: { value: '2,940' },
  fields: [{ key: 'value', label: 'Value', kind: 'text' }],
  render: (el) => {
    const bars = [0.35, 0.55, 0.42, 0.7, 0.5, 0.82, 0.66];
    const base = el.h - 20;
    const top = 88;
    const slot = (el.w - 32) / bars.length;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={16} y={12} w={el.w - 32} h={20} text={el.text || 'Widget title'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} />
        <TextBlock x={16} y={36} w={el.w - 32} h={32} text={pString(el, 'value', '2,940')} fontSize={24} fontFamily={FONT_SKETCH} fontWeight={700} color={el.textColor} />
        <IconGlyph name="trend" x={el.w - 40} y={16} size={18} color={INK_SOFT} />
        {bars.map((bar, index) => (
          <rect key={index} x={16 + slot * index + slot * 0.2} y={top + (base - top) * (1 - bar)} width={slot * 0.6} height={(base - top) * bar} rx={2} fill={el.stroke} opacity={0.2 + index * 0.08} />
        ))}
        <line x1={16} y1={base} x2={el.w - 16} y2={base} stroke={el.stroke} strokeWidth={1} opacity={0.5} />
      </g>
    );
  }
});

export const timelineDefinition = defineComponent({
  type: 'timeline',
  name: 'Timeline',
  category: 'Data',
  w: 320,
  h: 260,
  supportsText: false,
  keywords: ['events', 'activity', 'history'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.4, fontSize: 11, textColor: INK },
  props: { items: 'Project created\nDesign reviewed\nPrototype shared\nFeedback received' },
  fields: [{ key: 'items', label: 'Events (one per line)', kind: 'textarea' }],
  render: (el) => {
    const items = pLines(el, 'items', ['Project created', 'Design reviewed', 'Prototype shared', 'Feedback received']);
    const rowH = el.h / Math.max(1, items.length);
    return (
      <g>
        <line x1={12} y1={8} x2={12} y2={el.h - 8} stroke="#d1d5db" strokeWidth={2} />
        {items.map((item, index) => (
          <g key={index}>
            <circle cx={12} cy={index * rowH + rowH / 2} r={5} fill={index === 0 ? el.stroke : WIREFRAME_BG} stroke={el.stroke} strokeWidth={1.5} />
            <TextBlock x={30} y={index * rowH + 4} w={el.w - 42} h={rowH * 0.5} text={item} fontSize={el.fontSize + 1} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} />
            <TextBlock x={30} y={index * rowH + rowH * 0.5 + 2} w={el.w - 42} h={rowH * 0.4} text="Today · 10:24 AM" fontSize={9} fontFamily={FONT_MONO} color={INK_SOFT} />
          </g>
        ))}
      </g>
    );
  }
});

export const calendarDefinition = defineComponent({
  type: 'calendar',
  name: 'Calendar',
  category: 'Data',
  w: 320,
  h: 260,
  supportsText: true,
  keywords: ['month', 'date', 'schedule'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 7, fontSize: 11, textColor: INK, text: 'June 2026' },
  props: { startDay: 1 },
  fields: [{ key: 'startDay', label: 'Starting weekday', kind: 'number', min: 0, max: 6, step: 1 }],
  render: (el) => {
    const top = 44;
    const cols = 7;
    const rows = 5;
    const cellW = (el.w - 16) / cols;
    const cellH = (el.h - top - 8) / rows;
    const startDay = Math.max(0, Math.min(6, pNumber(el, 'startDay', 1)));
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={14} y={10} w={el.w - 80} h={24} text={el.text || 'June 2026'} fontSize={14} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
        <Chevron x={el.w - 50} y={22} size={4} direction="left" color={INK_SOFT} />
        <Chevron x={el.w - 26} y={22} size={4} direction="right" color={INK_SOFT} />
        {days.map((day, index) => (
          <TextBlock key={index} x={8 + index * cellW} y={top - 4} w={cellW} h={14} text={day} fontSize={9} fontFamily={el.fontFamily} fontWeight={700} color={INK_SOFT} align="center" />
        ))}
        {Array.from({ length: 35 }, (_, i) => {
          const dayNumber = i - startDay + 1;
          if (dayNumber < 1 || dayNumber > 30) return null;
          const col = i % cols;
          const row = Math.floor(i / cols);
          const isToday = dayNumber === 12;
          return (
            <g key={i}>
              {isToday && <rect x={8 + col * cellW} y={top + 12 + row * cellH} width={cellW - 3} height={cellH - 3} rx={5} fill={el.stroke} />}
              <TextBlock
                x={8 + col * cellW}
                y={top + 12 + row * cellH}
                w={cellW - 3}
                h={cellH - 3}
                text={String(dayNumber)}
                fontSize={10}
                fontFamily={el.fontFamily}
                color={isToday ? '#ffffff' : el.textColor}
                align="center"
                vAlign="middle"
              />
            </g>
          );
        })}
      </g>
    );
  }
});

export const dataSummaryDefinition = defineComponent({
  type: 'dataSummary',
  name: 'Data summary',
  category: 'Data',
  w: 360,
  h: 90,
  supportsText: false,
  keywords: ['metrics', 'stats', 'summary'],
  defaults: { fill: WIREFRAME_BG, stroke: '#d1d5db', strokeWidth: 1.2, radius: 6, fontSize: 11, textColor: INK },
  props: { labels: 'Orders\nRevenue\nRefunds', values: '128\n$8,420\n3' },
  fields: [
    { key: 'labels', label: 'Labels (one per line)', kind: 'textarea' },
    { key: 'values', label: 'Values (one per line)', kind: 'textarea' }
  ],
  render: (el) => {
    const labels = pLines(el, 'labels', ['Orders', 'Revenue', 'Refunds']);
    const values = pLines(el, 'values', ['128', '$8,420', '3']);
    const colW = el.w / Math.max(1, labels.length);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        {labels.map((label, index) => (
          <g key={index}>
            {index > 0 && <line x1={index * colW} y1={14} x2={index * colW} y2={el.h - 14} stroke={el.stroke} strokeWidth={1} />}
            <TextBlock x={index * colW + 12} y={16} w={colW - 24} h={18} text={label} fontSize={el.fontSize} fontFamily={el.fontFamily} color={INK_SOFT} />
            <TextBlock x={index * colW + 12} y={36} w={colW - 24} h={34} text={values[index] ?? '0'} fontSize={20} fontFamily={FONT_SKETCH} fontWeight={700} color={el.textColor} />
          </g>
        ))}
      </g>
    );
  }
});

export const dataDefinitions = [
  tableDefinition,
  dataGridDefinition,
  listDefinition,
  numberedListDefinition,
  bulletListDefinition,
  chartPlaceholderDefinition,
  barChartDefinition,
  lineChartDefinition,
  pieChartDefinition,
  progressDefinition,
  ratingDefinition,
  statCardDefinition,
  kpiCardDefinition,
  dashboardWidgetDefinition,
  timelineDefinition,
  calendarDefinition,
  dataSummaryDefinition
];
