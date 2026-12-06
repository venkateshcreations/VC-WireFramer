import { INK, INK_SOFT, PLACEHOLDER, WIREFRAME_BG } from '../../constants';
import { defineComponent } from './define';
import {
  Box,
  Chevron,
  Dots,
  IconGlyph,
  PersonGlyph,
  PhotoGlyph,
  TextBlock,
  pBool,
  pNumber,
  pString
} from './common';

function sw(el: { strokeWidth: number }): number {
  return Math.max(0, el.strokeWidth);
}

export const phoneStatusDefinition = defineComponent({
  type: 'phoneStatus',
  name: 'Phone status bar',
  category: 'Mobile',
  w: 390,
  h: 44,
  supportsText: false,
  keywords: ['ios', 'signal', 'battery'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 0, fontSize: 14, textColor: INK },
  props: { time: '9:41', battery: 82 },
  fields: [
    { key: 'time', label: 'Time', kind: 'text' },
    { key: 'battery', label: 'Battery %', kind: 'number', min: 0, max: 100, step: 1 }
  ],
  render: (el) => {
    const battery = Math.max(0, Math.min(100, pNumber(el, 'battery', 82)));
    return (
      <g>
        <TextBlock x={22} y={0} w={60} h={el.h} text={pString(el, 'time', '9:41')} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
        <g transform={`translate(${el.w - 86} ${el.h / 2 - 7})`}>
          {[0, 1, 2, 3].map((index) => (
            <rect key={index} x={index * 4} y={8 - index * 2.5} width={2.6} height={2 + index * 2.5} rx={0.6} fill={el.textColor} />
          ))}
        </g>
        <g transform={`translate(${el.w - 62} ${el.h / 2 - 6})`} fill="none" stroke={el.textColor} strokeWidth={1.5} strokeLinecap="round">
          <path d="M 0 7 A 12 12 0 0 1 12 7" opacity={0.4} />
          <path d="M 3 10 A 7 7 0 0 1 9 10" />
          <circle cx={6} cy={12} r={1.2} fill={el.textColor} stroke="none" />
        </g>
        <g transform={`translate(${el.w - 34} ${el.h / 2 - 5})`}>
          <rect x={0} y={0} width={20} height={10} rx={2.5} fill="none" stroke={el.textColor} strokeWidth={1.2} opacity={0.5} />
          <rect x={2} y={2} width={(16 * battery) / 100} height={6} rx={1} fill={el.textColor} />
          <line x1={22} y1={3.5} x2={22} y2={6.5} stroke={el.textColor} strokeWidth={1.4} strokeLinecap="round" />
        </g>
      </g>
    );
  }
});

export const mobileHeaderDefinition = defineComponent({
  type: 'mobileHeader',
  name: 'Mobile header',
  category: 'Mobile',
  w: 390,
  h: 56,
  supportsText: true,
  keywords: ['app bar', 'title', 'toolbar'],
  defaults: { fill: WIREFRAME_BG, stroke: '#dfe2e6', strokeWidth: 1, fontSize: 16, textColor: INK, text: 'Screen title' },
  props: { showBack: true, showMenu: true },
  fields: [
    { key: 'showBack', label: 'Show back arrow', kind: 'boolean' },
    { key: 'showMenu', label: 'Show menu', kind: 'boolean' }
  ],
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={0} />
      {pBool(el, 'showBack', true) && <Chevron x={22} y={el.h / 2} size={7} direction="left" color={el.textColor} />}
      <TextBlock x={44} y={0} w={el.w - 88} h={el.h} text={el.text || 'Screen title'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} align="center" vAlign="middle" />
      {pBool(el, 'showMenu', true) ? (
        <Dots x={el.w - 28} y={el.h / 2} color={el.textColor} gap={4} />
      ) : (
        <IconGlyph name="plus" x={el.w - 32} y={el.h / 2 - 8} size={16} color={el.textColor} />
      )}
    </g>
  )
});

export const mobileListItemDefinition = defineComponent({
  type: 'mobileListItem',
  name: 'Mobile list item',
  category: 'Mobile',
  w: 390,
  h: 68,
  supportsText: true,
  keywords: ['row', 'contact', 'list'],
  defaults: { fill: WIREFRAME_BG, stroke: '#e5e7eb', strokeWidth: 1, fontSize: 14, textColor: INK, text: 'List item' },
  props: { subtitle: 'Supporting text', showAvatar: true },
  fields: [
    { key: 'subtitle', label: 'Subtitle', kind: 'text' },
    { key: 'showAvatar', label: 'Show avatar', kind: 'boolean' }
  ],
  render: (el) => {
    const showAvatar = pBool(el, 'showAvatar', true);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={0} />
        {showAvatar && (
          <g>
            <circle cx={36} cy={el.h / 2} r={19} fill="#eef0f2" stroke="#d1d5db" strokeWidth={1} />
            <PersonGlyph cx={36} cy={el.h / 2 + 2} r={12} color="#9aa0a8" />
          </g>
        )}
        <TextBlock x={showAvatar ? 68 : 18} y={el.h / 2 - 19} w={el.w - (showAvatar ? 100 : 50)} h={20} text={el.text || 'List item'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} />
        <TextBlock x={showAvatar ? 68 : 18} y={el.h / 2 + 1} w={el.w - (showAvatar ? 100 : 50)} h={18} text={pString(el, 'subtitle', 'Supporting text')} fontSize={11} fontFamily={el.fontFamily} color={INK_SOFT} />
        <Chevron x={el.w - 20} y={el.h / 2} size={4} direction="right" color={INK_SOFT} />
      </g>
    );
  }
});

export const mobileCardDefinition = defineComponent({
  type: 'mobileCard',
  name: 'Mobile card',
  category: 'Mobile',
  w: 350,
  h: 280,
  supportsText: true,
  keywords: ['feed', 'post', 'card'],
  defaults: { fill: WIREFRAME_BG, stroke: '#dfe2e6', strokeWidth: 1, radius: 12, fontSize: 14, textColor: INK, text: 'Card title' },
  props: { subtitle: 'Card supporting copy that wraps onto a second line.', meta: '3 min read' },
  fields: [
    { key: 'subtitle', label: 'Body text', kind: 'textarea' },
    { key: 'meta', label: 'Meta', kind: 'text' }
  ],
  render: (el) => {
    const imageH = el.h * 0.48;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <clipPath id={`mobile-card-image-${el.id}`}>
          <rect x={1} y={1} width={el.w - 2} height={imageH} rx={el.radius - 1} />
        </clipPath>
        <g clipPath={`url(#mobile-card-image-${el.id})`}>
          <rect x={1} y={1} width={el.w - 2} height={imageH} fill="#eef0f2" />
          <PhotoGlyph x={0} y={0} w={el.w} h={imageH} color="#aab0b8" />
        </g>
        <TextBlock x={16} y={imageH + 12} w={el.w - 32} h={24} text={el.text || 'Card title'} fontSize={el.fontSize + 2} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} />
        <TextBlock x={16} y={imageH + 38} w={el.w - 32} h={54} text={pString(el, 'subtitle', '')} fontSize={12} fontFamily={el.fontFamily} color={INK_SOFT} lineHeight={1.35} maxLines={3} />
        <line x1={16} y1={el.h - 42} x2={el.w - 16} y2={el.h - 42} stroke={el.stroke} strokeWidth={1} opacity={0.6} />
        <circle cx={28} cy={el.h - 22} r={10} fill="#e5e7eb" />
        <PersonGlyph cx={28} cy={el.h - 21} r={6} color="#9aa0a8" />
        <TextBlock x={44} y={el.h - 34} w={el.w - 140} h={24} text={pString(el, 'meta', '3 min read')} fontSize={10} fontFamily={el.fontFamily} color={INK_SOFT} vAlign="middle" />
        <IconGlyph name="heart" x={el.w - 62} y={el.h - 28} size={14} color={INK_SOFT} />
        <IconGlyph name="messageSquare" x={el.w - 34} y={el.h - 28} size={14} color={INK_SOFT} />
      </g>
    );
  }
});

export const mobileFormDefinition = defineComponent({
  type: 'mobileForm',
  name: 'Mobile form',
  category: 'Mobile',
  w: 350,
  h: 330,
  supportsText: true,
  keywords: ['signup', 'login', 'fields'],
  defaults: { fill: WIREFRAME_BG, stroke: '#dfe2e6', strokeWidth: 1, radius: 12, fontSize: 13, textColor: INK, text: 'Create account' },
  props: { fields: 3, button: 'Continue' },
  fields: [
    { key: 'fields', label: 'Fields', kind: 'number', min: 1, max: 5, step: 1 },
    { key: 'button', label: 'Button label', kind: 'text' }
  ],
  render: (el) => {
    const fields = Math.max(1, Math.min(5, pNumber(el, 'fields', 3)));
    const labels = ['Full name', 'Email address', 'Password', 'Phone number', 'Company'];
    const top = 66;
    const fieldH = 54;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={20} y={18} w={el.w - 40} h={30} text={el.text || 'Create account'} fontSize={el.fontSize + 6} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} />
        {Array.from({ length: fields }, (_, index) => (
          <g key={index}>
            <TextBlock x={20} y={top + index * fieldH} w={el.w - 40} h={16} text={labels[index] ?? `Field ${index + 1}`} fontSize={10} fontFamily={el.fontFamily} fontWeight={600} color={INK_SOFT} />
            <rect x={20} y={top + index * fieldH + 18} width={el.w - 40} height={30} rx={6} fill="#f9fafb" stroke="#d1d5db" strokeWidth={1} />
          </g>
        ))}
        <rect x={20} y={top + fields * fieldH + 10} width={el.w - 40} height={42} rx={8} fill={el.stroke} />
        <TextBlock x={20} y={top + fields * fieldH + 10} w={el.w - 40} h={42} text={pString(el, 'button', 'Continue')} fontSize={13} fontFamily={el.fontFamily} fontWeight={600} color="#ffffff" align="center" vAlign="middle" />
        <TextBlock x={20} y={el.h - 30} w={el.w - 40} h={18} text="Already have an account? Sign in" fontSize={10} fontFamily={el.fontFamily} color={INK_SOFT} align="center" />
      </g>
    );
  }
});

export const mobileDialogDefinition = defineComponent({
  type: 'mobileDialog',
  name: 'Mobile dialog',
  category: 'Mobile',
  w: 390,
  h: 240,
  supportsText: true,
  keywords: ['sheet', 'modal', 'confirm'],
  defaults: { fill: WIREFRAME_BG, stroke: '#dfe2e6', strokeWidth: 1, radius: 20, fontSize: 15, textColor: INK, text: 'Confirm action' },
  props: { message: 'This action cannot be undone. Continue?', confirmText: 'Continue', cancelText: 'Cancel' },
  fields: [
    { key: 'message', label: 'Message', kind: 'textarea' },
    { key: 'confirmText', label: 'Confirm button', kind: 'text' },
    { key: 'cancelText', label: 'Cancel button', kind: 'text' }
  ],
  render: (el) => (
    <g>
      <path
        d={`M 0 20 Q 0 0 20 0 L ${el.w - 20} 0 Q ${el.w} 0 ${el.w} 20 L ${el.w} ${el.h} L 0 ${el.h} Z`}
        fill={el.fill}
        stroke={el.stroke}
        strokeWidth={sw(el)}
      />
      <rect x={el.w / 2 - 22} y={10} width={44} height={5} rx={2.5} fill="#d1d5db" />
      <TextBlock x={24} y={30} w={el.w - 48} h={30} text={el.text || 'Confirm action'} fontSize={el.fontSize + 2} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} />
      <TextBlock x={24} y={68} w={el.w - 48} h={64} text={pString(el, 'message', '')} fontSize={12} fontFamily={el.fontFamily} color={INK_SOFT} lineHeight={1.4} maxLines={3} />
      <rect x={24} y={el.h - 66} width={el.w - 48} height={44} rx={8} fill={el.stroke} />
      <TextBlock x={24} y={el.h - 66} w={el.w - 48} h={44} text={pString(el, 'confirmText', 'Continue')} fontSize={13} fontFamily={el.fontFamily} fontWeight={600} color="#ffffff" align="center" vAlign="middle" />
      <TextBlock x={24} y={el.h - 20} w={el.w - 48} h={18} text={pString(el, 'cancelText', 'Cancel')} fontSize={12} fontFamily={el.fontFamily} color={INK_SOFT} align="center" />
      <g opacity={0.35}>
        <circle cx={el.w / 2} cy={el.h - 11} r={0} fill={PLACEHOLDER} />
      </g>
    </g>
  )
});

export const mobileDefinitions = [
  phoneStatusDefinition,
  mobileHeaderDefinition,
  mobileListItemDefinition,
  mobileCardDefinition,
  mobileFormDefinition,
  mobileDialogDefinition
];
