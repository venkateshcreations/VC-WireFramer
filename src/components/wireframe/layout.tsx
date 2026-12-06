import { INK, INK_SOFT, PLACEHOLDER, WIREFRAME_BG } from '../../constants';
import type { WFElement } from '../../types';
import { defineComponent } from './define';
import {
  Box,
  Chevron,
  IconGlyph,
  PersonGlyph,
  PlaceholderLines,
  TextBlock,
  pLines,
  pNumber,
  pString
} from './common';

function sw(el: WFElement): number {
  return Math.max(0, el.strokeWidth);
}

export const browserDefinition = defineComponent({
  type: 'browser',
  name: 'Browser window',
  category: 'Layout',
  w: 640,
  h: 440,
  supportsText: false,
  keywords: ['chrome', 'web', 'frame'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 8 },
  props: { url: 'https://example.com' },
  fields: [{ key: 'url', label: 'URL', kind: 'text' }],
  render: (el) => {
    const barH = Math.min(38, el.h * 0.12);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <path d={`M 0 ${barH} H ${el.w}`} stroke={el.stroke} strokeWidth={1} />
        {[14, 28, 42].map((cx, index) => (
          <circle key={index} cx={cx} cy={barH / 2} r={4} fill={index === 0 ? '#f87171' : index === 1 ? '#fbbf24' : '#34d399'} opacity={0.8} />
        ))}
        <rect x={62} y={barH / 2 - 9} width={Math.max(80, el.w - 120)} height={18} rx={9} fill="#eef0f2" stroke="#d1d5db" strokeWidth={1} />
        <TextBlock x={72} y={barH / 2 - 9} w={Math.max(60, el.w - 140)} h={18} text={pString(el, 'url', 'https://example.com')} fontSize={10} fontFamily={el.fontFamily} color={INK_SOFT} vAlign="middle" />
        <g transform={`translate(${el.w - 34} ${barH / 2 - 8})`}>
          <IconGlyph name="more" x={0} y={0} size={16} color={INK_SOFT} />
        </g>
      </g>
    );
  }
});

export const desktopWindowDefinition = defineComponent({
  type: 'desktopWindow',
  name: 'Desktop window',
  category: 'Layout',
  w: 560,
  h: 380,
  supportsText: true,
  keywords: ['app', 'titlebar', 'window'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 7, fontSize: 12, text: 'Application' },
  render: (el) => {
    const barH = Math.min(34, el.h * 0.12);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <rect x={1} y={1} width={el.w - 2} height={barH} rx={el.radius - 1} fill="#f1f3f5" />
        <line x1={0} y1={barH} x2={el.w} y2={barH} stroke={el.stroke} strokeWidth={1} />
        <rect x={12} y={barH / 2 - 6} width={12} height={12} rx={2} fill="none" stroke={INK_SOFT} strokeWidth={1.2} />
        <TextBlock x={32} y={0} w={el.w - 140} h={barH} text={el.text || 'Application'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
        <line x1={el.w - 82} y1={barH / 2 - 4} x2={el.w - 72} y2={barH / 2 - 4} stroke={INK_SOFT} strokeWidth={1.2} />
        <rect x={el.w - 58} y={barH / 2 - 5} width={9} height={9} fill="none" stroke={INK_SOFT} strokeWidth={1.2} />
        <path d={`M ${el.w - 30} ${barH / 2 - 5} L ${el.w - 20} ${barH / 2 + 5} M ${el.w - 20} ${barH / 2 - 5} L ${el.w - 30} ${barH / 2 + 5}`} stroke={INK_SOFT} strokeWidth={1.2} />
      </g>
    );
  }
});

export const phoneDefinition = defineComponent({
  type: 'phone',
  name: 'Phone frame',
  category: 'Layout',
  w: 320,
  h: 660,
  keywords: ['mobile', 'iphone', 'frame'],
  defaults: { fill: '#f8f9fa', stroke: INK, strokeWidth: 2, radius: 30 },
  props: { notch: true },
  fields: [{ key: 'notch', label: 'Notch', kind: 'boolean' }],
  render: (el) => {
    const radius = Math.min(el.radius, Math.min(el.w, el.h) / 3);
    const bezel = Math.max(8, Math.min(el.w, el.h) * 0.035);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.stroke} stroke={el.stroke} strokeWidth={1} radius={radius} />
        <rect x={bezel} y={bezel} width={el.w - bezel * 2} height={el.h - bezel * 2} rx={radius - bezel} fill={el.fill} stroke="#9aa0a8" strokeWidth={1} />
        <rect x={el.w * 0.32} y={bezel} width={el.w * 0.36} height={Math.min(22, el.h * 0.035)} rx={Math.min(12, el.h * 0.018)} fill={el.stroke} />
        <rect x={el.w / 2 - 32} y={el.h - bezel - 6} width={64} height={4} rx={2} fill={el.stroke} opacity={0.7} />
      </g>
    );
  }
});

export const tabletDefinition = defineComponent({
  type: 'tablet',
  name: 'Tablet frame',
  category: 'Layout',
  w: 560,
  h: 740,
  keywords: ['ipad', 'mobile', 'frame'],
  defaults: { fill: '#f8f9fa', stroke: INK, strokeWidth: 2, radius: 22 },
  render: (el) => {
    const radius = Math.min(el.radius, Math.min(el.w, el.h) / 3);
    const bezel = Math.max(10, Math.min(el.w, el.h) * 0.03);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.stroke} stroke={el.stroke} strokeWidth={1} radius={radius} />
        <rect x={bezel} y={bezel} width={el.w - bezel * 2} height={el.h - bezel * 2} rx={radius - bezel} fill={el.fill} stroke="#9aa0a8" strokeWidth={1} />
        <circle cx={el.w / 2} cy={bezel / 2} r={Math.min(3, bezel / 3)} fill="#6b7280" />
      </g>
    );
  },
  supportsText: false
});

export const cardDefinition = defineComponent({
  type: 'card',
  name: 'Card',
  category: 'Layout',
  w: 260,
  h: 240,
  supportsText: true,
  keywords: ['panel', 'tile', 'content'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.4, radius: 8, fontSize: 15, text: 'Card title' },
  props: { lines: 3, showImage: true },
  fields: [
    { key: 'lines', label: 'Body lines', kind: 'number', min: 1, max: 6, step: 1 },
    { key: 'showImage', label: 'Show media', kind: 'boolean' }
  ],
  render: (el) => {
    const showImage = el.props.showImage !== false;
    const imageH = showImage ? Math.min(el.h * 0.45, 130) : 0;
    const lines = Math.max(1, pNumber(el, 'lines', 3));
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        {showImage && (
          <g>
            <rect x={1} y={1} width={el.w - 2} height={imageH} rx={el.radius - 1} fill="#eef0f2" />
            <PersonGlyph cx={el.w / 2} cy={imageH / 2} r={Math.min(imageH * 0.25, 28)} color="#b6bac0" />
            <line x1={0} y1={imageH} x2={el.w} y2={imageH} stroke={el.stroke} strokeWidth={1} />
          </g>
        )}
        <TextBlock x={14} y={imageH + 10} w={el.w - 28} h={26} text={el.text || 'Card title'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} />
        <PlaceholderLines x={14} y={imageH + 46} w={el.w - 28} count={lines} gap={11} color={PLACEHOLDER} />
      </g>
    );
  }
});

export const panelDefinition = defineComponent({
  type: 'panel',
  name: 'Panel',
  category: 'Layout',
  w: 300,
  h: 220,
  supportsText: true,
  keywords: ['section', 'box', 'header'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.4, radius: 6, fontSize: 13, text: 'Panel title' },
  render: (el) => {
    const headerH = Math.min(38, el.h * 0.18);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <rect x={1} y={1} width={el.w - 2} height={headerH} rx={el.radius - 1} fill="#f1f3f5" />
        <line x1={0} y1={headerH} x2={el.w} y2={headerH} stroke={el.stroke} strokeWidth={1} />
        <TextBlock x={12} y={0} w={el.w - 50} h={headerH} text={el.text || 'Panel title'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />
        <circle cx={el.w - 17} cy={headerH / 2} r={1.6} fill={INK_SOFT} />
        <circle cx={el.w - 24} cy={headerH / 2} r={1.6} fill={INK_SOFT} />
        <circle cx={el.w - 31} cy={headerH / 2} r={1.6} fill={INK_SOFT} />
        <PlaceholderLines x={14} y={headerH + 18} w={el.w - 28} count={Math.max(1, Math.floor((el.h - headerH - 24) / 12))} gap={12} color={PLACEHOLDER} />
      </g>
    );
  }
});

export const containerDefinition = defineComponent({
  type: 'container',
  name: 'Container',
  category: 'Layout',
  w: 300,
  h: 200,
  supportsText: true,
  keywords: ['box', 'region', 'outline'],
  defaults: { fill: 'transparent', stroke: '#b6bac0', strokeWidth: 1, radius: 6, fontSize: 11, text: 'Container', textColor: INK_SOFT },
  render: (el) => (
    <g>
      <rect x={0} y={0} width={el.w} height={el.h} rx={el.radius} fill={el.fill === 'transparent' ? 'none' : el.fill} stroke={el.stroke} strokeWidth={sw(el)} strokeDasharray="6 4" />
      <rect x={8} y={-8} width={Math.max(46, Math.min(el.w - 16, (el.text || 'Container').length * 6.4 + 14))} height={16} fill={WIREFRAME_BG} />
      <TextBlock x={15} y={-8} w={el.w - 30} h={16} text={el.text || 'Container'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
    </g>
  )
});

export const accordionDefinition = defineComponent({
  type: 'accordion',
  name: 'Accordion',
  category: 'Layout',
  w: 320,
  h: 240,
  supportsText: false,
  keywords: ['collapsible', 'faq', 'sections'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 6, fontSize: 12, textColor: INK },
  props: { items: 'Section one\nSection two\nSection three', expanded: 0 },
  fields: [
    { key: 'items', label: 'Sections (one per line)', kind: 'textarea' },
    { key: 'expanded', label: 'Expanded index', kind: 'number', min: -1, max: 10, step: 1 }
  ],
  render: (el) => {
    const items = pLines(el, 'items', ['Section one', 'Section two', 'Section three']);
    const expanded = pNumber(el, 'expanded', 0);
    const headerH = 38;
    let cursor = 0;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        {items.slice(0, 5).map((item, index) => {
          const open = index === expanded;
          const y = cursor;
          const bodyH = open ? Math.min(56, (el.h - headerH * items.length) / Math.max(1, items.filter((_, i) => i === expanded).length)) : 0;
          cursor += headerH + bodyH;
          return (
            <g key={index}>
              <TextBlock x={14} y={y} w={el.w - 46} h={headerH} text={item} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />
              <Chevron x={el.w - 18} y={y + headerH / 2} size={5} direction={open ? 'up' : 'down'} color={INK_SOFT} />
              <line x1={0} y1={y + headerH} x2={el.w} y2={y + headerH} stroke={el.stroke} strokeWidth={1} />
              {open && <PlaceholderLines x={14} y={y + headerH + 12} w={el.w - 28} count={2} gap={12} color={PLACEHOLDER} />}
            </g>
          );
        })}
      </g>
    );
  }
});

export const modalDefinition = defineComponent({
  type: 'modal',
  name: 'Modal',
  category: 'Layout',
  w: 420,
  h: 280,
  supportsText: true,
  keywords: ['overlay', 'dialog', 'window'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 10, fontSize: 16, text: 'Modal title' },
  props: { body: 'Modal content goes here. Add fields or supporting copy.', primary: 'Save', secondary: 'Cancel' },
  fields: [
    { key: 'body', label: 'Body copy', kind: 'textarea' },
    { key: 'primary', label: 'Primary action', kind: 'text' },
    { key: 'secondary', label: 'Secondary action', kind: 'text' }
  ],
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <rect x={1} y={1} width={el.w - 2} height={46} rx={el.radius - 1} fill="#f8f9fa" />
      <line x1={0} y1={46} x2={el.w} y2={46} stroke={el.stroke} strokeWidth={1} />
      <TextBlock x={18} y={0} w={el.w - 70} h={46} text={el.text || 'Modal title'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
      <path d={`M ${el.w - 28} 19 L ${el.w - 18} 29 M ${el.w - 18} 19 L ${el.w - 28} 29`} stroke={INK_SOFT} strokeWidth={1.6} strokeLinecap="round" />
      <TextBlock x={18} y={62} w={el.w - 36} h={el.h - 136} text={pString(el, 'body', 'Modal content goes here. Add fields or supporting copy.')} fontSize={13} fontFamily={el.fontFamily} color="#4b5563" lineHeight={1.5} />
      <line x1={0} y1={el.h - 58} x2={el.w} y2={el.h - 58} stroke="#d1d5db" strokeWidth={1} />
      <Box x={el.w - 112} y={el.h - 44} w={94} h={30} fill={INK} stroke={INK} strokeWidth={1} radius={5} />
      <TextBlock x={el.w - 112} y={el.h - 44} w={94} h={30} text={pString(el, 'primary', 'Save')} fontSize={12} fontFamily={el.fontFamily} color="#ffffff" align="center" vAlign="middle" />
      <Box x={el.w - 216} y={el.h - 44} w={94} h={30} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={1.2} radius={5} />
      <TextBlock x={el.w - 216} y={el.h - 44} w={94} h={30} text={pString(el, 'secondary', 'Cancel')} fontSize={12} fontFamily={el.fontFamily} color={el.textColor} align="center" vAlign="middle" />
    </g>
  )
});

export const dialogDefinition = defineComponent({
  type: 'dialog',
  name: 'Dialog',
  category: 'Layout',
  w: 340,
  h: 190,
  supportsText: true,
  keywords: ['alert', 'confirm', 'prompt'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 9, fontSize: 15, text: 'Confirm action' },
  props: { message: 'Are you sure you want to continue?', primary: 'Confirm', secondary: 'Cancel' },
  fields: [
    { key: 'message', label: 'Message', kind: 'textarea' },
    { key: 'primary', label: 'Primary action', kind: 'text' },
    { key: 'secondary', label: 'Secondary action', kind: 'text' }
  ],
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <circle cx={32} cy={32} r={14} fill="#fef3c7" stroke="#d97706" strokeWidth={1.2} />
      <TextBlock x={27.5} y={20} w={9} h={24} text="!" fontSize={16} fontFamily={el.fontFamily} fontWeight={700} color="#b45309" align="center" />
      <TextBlock x={54} y={14} w={el.w - 70} h={26} text={el.text || 'Confirm action'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} />
      <TextBlock x={24} y={54} w={el.w - 48} h={el.h - 116} text={pString(el, 'message', 'Are you sure you want to continue?')} fontSize={12} fontFamily={el.fontFamily} color="#4b5563" lineHeight={1.45} />
      <Box x={el.w - 98} y={el.h - 44} w={80} h={30} fill={INK} stroke={INK} strokeWidth={1} radius={5} />
      <TextBlock x={el.w - 98} y={el.h - 44} w={80} h={30} text={pString(el, 'primary', 'Confirm')} fontSize={12} fontFamily={el.fontFamily} color="#ffffff" align="center" vAlign="middle" />
      <Box x={el.w - 186} y={el.h - 44} w={80} h={30} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={1.1} radius={5} />
      <TextBlock x={el.w - 186} y={el.h - 44} w={80} h={30} text={pString(el, 'secondary', 'Cancel')} fontSize={12} fontFamily={el.fontFamily} color={el.textColor} align="center" vAlign="middle" />
    </g>
  )
});

export const popupDefinition = defineComponent({
  type: 'popup',
  name: 'Popup',
  category: 'Layout',
  w: 200,
  h: 80,
  supportsText: true,
  keywords: ['tooltip', 'bubble', 'hint'],
  defaults: { fill: '#1f2937', stroke: '#1f2937', strokeWidth: 1, radius: 6, fontSize: 12, textColor: '#ffffff', text: 'Helpful tip goes here' },
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h - 8} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <polygon points={`${el.w / 2 - 7},${el.h - 9} ${el.w / 2 + 7},${el.h - 9} ${el.w / 2},${el.h}`} fill={el.fill} stroke={el.stroke} strokeWidth={1} strokeLinejoin="round" />
      <TextBlock x={10} y={0} w={el.w - 20} h={el.h - 8} text={el.text || 'Helpful tip goes here'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} align={el.textAlign} vAlign="middle" lineHeight={1.35} />
    </g>
  )
});

export const drawerDefinition = defineComponent({
  type: 'drawer',
  name: 'Drawer',
  category: 'Layout',
  w: 320,
  h: 420,
  supportsText: true,
  keywords: ['side panel', 'slide', 'menu'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 6, fontSize: 15, text: 'Drawer title' },
  props: { items: 'Profile\nNotifications\nBilling\nSign out' },
  fields: [{ key: 'items', label: 'Items (one per line)', kind: 'textarea' }],
  render: (el) => {
    const items = pLines(el, 'items', ['Profile', 'Notifications', 'Billing', 'Sign out']);
    const headerH = 54;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <rect x={1} y={1} width={el.w - 2} height={headerH} rx={el.radius - 1} fill="#f1f3f5" />
        <line x1={0} y1={headerH} x2={el.w} y2={headerH} stroke={el.stroke} strokeWidth={1} />
        <TextBlock x={16} y={0} w={el.w - 56} h={headerH} text={el.text || 'Drawer title'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
        <path d={`M ${el.w - 28} ${headerH / 2 - 6} L ${el.w - 18} ${headerH / 2 + 4} M ${el.w - 18} ${headerH / 2 - 6} L ${el.w - 28} ${headerH / 2 + 4}`} stroke={INK_SOFT} strokeWidth={1.5} strokeLinecap="round" />
        {items.slice(0, 8).map((item, index) => (
          <g key={index}>
            <TextBlock x={16} y={headerH + 10 + index * 34} w={el.w - 32} h={28} text={item} fontSize={13} fontFamily={el.fontFamily} color={index === items.length - 1 ? '#dc2626' : el.textColor} vAlign="middle" />
            <line x1={16} y1={headerH + 38 + index * 34} x2={el.w - 16} y2={headerH + 38 + index * 34} stroke="#eceef0" strokeWidth={1} />
          </g>
        ))}
      </g>
    );
  }
});

export const scrollAreaDefinition = defineComponent({
  type: 'scrollArea',
  name: 'Scroll area',
  category: 'Layout',
  w: 280,
  h: 220,
  supportsText: false,
  keywords: ['viewport', 'scrollbar', 'list'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 5, textColor: INK },
  render: (el) => {
    const barW = 7;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <PlaceholderLines x={14} y={20} w={el.w - 42} count={Math.max(2, Math.floor((el.h - 30) / 16))} gap={16} color={PLACEHOLDER} />
        <rect x={el.w - barW - 5} y={7} width={barW} height={(el.h - 14) * 0.42} rx={barW / 2} fill="#c7cbd1" />
        <line x1={el.w - barW - 6} y1={6} x2={el.w - barW - 6} y2={el.h - 6} stroke="#e5e7eb" strokeWidth={1} />
      </g>
    );
  }
});

export const splitterDefinition = defineComponent({
  type: 'splitter',
  name: 'Split view',
  category: 'Layout',
  w: 420,
  h: 280,
  supportsText: false,
  keywords: ['panes', 'resize', 'layout'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 5, textColor: INK },
  props: { ratio: 50 },
  fields: [{ key: 'ratio', label: 'Split %', kind: 'number', min: 10, max: 90, step: 5 }],
  render: (el) => {
    const ratio = Math.min(90, Math.max(10, pNumber(el, 'ratio', 50))) / 100;
    const x = el.w * ratio;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <line x1={x} y1={0} x2={x} y2={el.h} stroke={el.stroke} strokeWidth={2} />
        <rect x={x - 3} y={el.h / 2 - 15} width={6} height={30} rx={3} fill="#d1d5db" stroke={el.stroke} strokeWidth={1} />
        <PlaceholderLines x={14} y={20} w={x - 30} count={Math.max(2, Math.floor((el.h - 30) / 14))} gap={14} color={PLACEHOLDER} />
        <PlaceholderLines x={x + 16} y={20} w={el.w - x - 30} count={Math.max(2, Math.floor((el.h - 30) / 14))} gap={14} color={PLACEHOLDER} />
      </g>
    );
  }
});

export const hLayoutDefinition = defineComponent({
  type: 'hLayout',
  name: 'Horizontal layout',
  category: 'Layout',
  w: 400,
  h: 160,
  supportsText: false,
  keywords: ['columns', 'row', 'grid'],
  defaults: { fill: 'transparent', stroke: '#b6bac0', strokeWidth: 1, radius: 4, textColor: INK_SOFT },
  props: { count: 3, gap: 12 },
  fields: [
    { key: 'count', label: 'Columns', kind: 'number', min: 2, max: 6, step: 1 },
    { key: 'gap', label: 'Gap', kind: 'number', min: 0, max: 60, step: 1 }
  ],
  render: (el) => {
    const count = Math.max(2, pNumber(el, 'count', 3));
    const gap = pNumber(el, 'gap', 12);
    const w = (el.w - gap * (count - 1)) / count;
    return (
      <g>
        {Array.from({ length: count }, (_, i) => (
          <rect key={i} x={i * (w + gap)} y={0} width={w} height={el.h} rx={el.radius} fill="#fafafa" stroke={el.stroke} strokeWidth={sw(el)} strokeDasharray="5 4" />
        ))}
      </g>
    );
  }
});

export const vLayoutDefinition = defineComponent({
  type: 'vLayout',
  name: 'Vertical layout',
  category: 'Layout',
  w: 240,
  h: 360,
  supportsText: false,
  keywords: ['rows', 'stack', 'grid'],
  defaults: { fill: 'transparent', stroke: '#b6bac0', strokeWidth: 1, radius: 4, textColor: INK_SOFT },
  props: { count: 3, gap: 12 },
  fields: [
    { key: 'count', label: 'Rows', kind: 'number', min: 2, max: 6, step: 1 },
    { key: 'gap', label: 'Gap', kind: 'number', min: 0, max: 60, step: 1 }
  ],
  render: (el) => {
    const count = Math.max(2, pNumber(el, 'count', 3));
    const gap = pNumber(el, 'gap', 12);
    const h = (el.h - gap * (count - 1)) / count;
    return (
      <g>
        {Array.from({ length: count }, (_, i) => (
          <rect key={i} x={0} y={i * (h + gap)} width={el.w} height={h} rx={el.radius} fill="#fafafa" stroke={el.stroke} strokeWidth={sw(el)} strokeDasharray="5 4" />
        ))}
      </g>
    );
  }
});

export const layoutDefinitions = [
  browserDefinition,
  desktopWindowDefinition,
  phoneDefinition,
  tabletDefinition,
  cardDefinition,
  panelDefinition,
  containerDefinition,
  accordionDefinition,
  modalDefinition,
  dialogDefinition,
  popupDefinition,
  drawerDefinition,
  scrollAreaDefinition,
  splitterDefinition,
  hLayoutDefinition,
  vLayoutDefinition
];
