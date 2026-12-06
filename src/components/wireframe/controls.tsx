import type { ReactNode } from 'react';
import { FONT_SKETCH, INK, INK_SOFT, PLACEHOLDER, WIREFRAME_BG } from '../../constants';
import type { WFElement } from '../../types';
import { defineComponent } from './define';
import {
  Box,
  CheckGlyph,
  Chevron,
  IconGlyph,
  Line,
  SearchGlyph,
  Spinner,
  TextBlock,
  pBool,
  pLines,
  pNumber,
  pString
} from './common';

function sw(el: WFElement): number {
  return Math.max(0, el.strokeWidth);
}

function disabledOpacity(el: WFElement): number {
  return pBool(el, 'disabled') ? 0.5 : 1;
}

function FieldShell({
  el,
  children,
  boxHeight
}: {
  el: WFElement;
  children: ReactNode;
  boxHeight?: number;
}) {
  const label = el.text || pString(el, 'label', '');
  const labelH = label ? Math.min(22, el.h * 0.4) : 0;
  const height = boxHeight ?? el.h - labelH;
  const required = pBool(el, 'required');
  return (
    <g opacity={disabledOpacity(el)}>
      {label && (
        <g>
          <TextBlock
            x={0}
            y={0}
            w={el.w}
            h={labelH}
            text={required ? `${label} *` : label}
            fontSize={Math.min(12, el.fontSize)}
            fontFamily={el.fontFamily}
            fontWeight={600}
            color={el.textColor}
            vAlign="middle"
          />
        </g>
      )}
      <g transform={`translate(0 ${labelH})`}>{children}</g>
      {pString(el, 'helper') && (
        <TextBlock
          x={0}
          y={labelH + height + 4}
          w={el.w}
          h={14}
          text={pString(el, 'helper')}
          fontSize={10}
          fontFamily={el.fontFamily}
          color={INK_SOFT}
        />
      )}
    </g>
  );
}

function inputText(el: WFElement): string {
  const value = pString(el, 'value');
  return value || pString(el, 'placeholder', 'Enter text');
}

export const inputDefinition = defineComponent({
  type: 'input',
  name: 'Input',
  category: 'Forms',
  w: 250,
  h: 58,
  supportsText: true,
  keywords: ['field', 'text', 'form'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 5, fontSize: 13, text: 'Field label' },
  props: { placeholder: 'Enter text', value: '', disabled: false, required: false, helper: '' },
  fields: [
    { key: 'placeholder', label: 'Placeholder', kind: 'text' },
    { key: 'value', label: 'Value', kind: 'text' },
    { key: 'helper', label: 'Helper text', kind: 'text' },
    { key: 'required', label: 'Required', kind: 'boolean' },
    { key: 'disabled', label: 'Disabled', kind: 'boolean' }
  ],
  render: (el) => {
    const label = el.text || pString(el, 'label');
    const labelH = label ? Math.min(22, el.h * 0.4) : 0;
    const boxH = el.h - labelH - (pString(el, 'helper') ? 14 : 0);
    return (
      <FieldShell el={el} boxHeight={boxH}>
        <Box x={0} y={0} w={el.w} h={boxH} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock
          x={12}
          y={0}
          w={el.w - 24}
          h={boxH}
          text={inputText(el)}
          fontSize={el.fontSize}
          fontFamily={el.fontFamily}
          fontWeight={el.fontWeight}
          color={pString(el, 'value') ? el.textColor : '#8a9099'}
          vAlign="middle"
        />
      </FieldShell>
    );
  }
});

export const passwordDefinition = defineComponent({
  type: 'password',
  name: 'Password',
  category: 'Forms',
  w: 250,
  h: 58,
  supportsText: true,
  keywords: ['field', 'secret', 'login'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 5, fontSize: 13, text: 'Password' },
  props: { placeholder: '••••••••', disabled: false, helper: '' },
  fields: [
    { key: 'placeholder', label: 'Placeholder', kind: 'text' },
    { key: 'helper', label: 'Helper text', kind: 'text' },
    { key: 'disabled', label: 'Disabled', kind: 'boolean' }
  ],
  render: (el) => {
    const label = el.text || pString(el, 'label');
    const labelH = label ? Math.min(22, el.h * 0.4) : 0;
    const boxH = el.h - labelH;
    const dots = Math.max(6, Math.floor((el.w - 60) / 13));
    return (
      <FieldShell el={el} boxHeight={boxH}>
        <Box x={0} y={0} w={el.w} h={boxH} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <g fill="#6b7280">
          {Array.from({ length: Math.min(dots, 18) }, (_, i) => (
            <circle key={i} cx={14 + i * 12} cy={boxH / 2} r={3.2} />
          ))}
        </g>
        <IconGlyph name="eyeOff" x={el.w - 30} y={(boxH - 16) / 2} size={16} color="#8a9099" strokeWidth={1.5} />
      </FieldShell>
    );
  }
});

export const searchFieldDefinition = defineComponent({
  type: 'search',
  name: 'Search',
  category: 'Forms',
  w: 260,
  h: 40,
  supportsText: true,
  keywords: ['field', 'find', 'query'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 20, fontSize: 13, text: '' },
  props: { placeholder: 'Search...' },
  fields: [{ key: 'placeholder', label: 'Placeholder', kind: 'text' }],
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={Math.min(el.h / 2, el.radius || el.h / 2)} />
      <SearchGlyph x={14} y={el.h / 2} size={16} color={INK_SOFT} />
      <TextBlock
        x={36}
        y={0}
        w={el.w - 52}
        h={el.h}
        text={pString(el, 'placeholder', 'Search...')}
        fontSize={el.fontSize}
        fontFamily={el.fontFamily}
        color="#8a9099"
        vAlign="middle"
      />
    </g>
  )
});

export const textareaDefinition = defineComponent({
  type: 'textarea',
  name: 'Textarea',
  category: 'Forms',
  w: 260,
  h: 116,
  supportsText: true,
  keywords: ['field', 'multiline', 'form'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 5, fontSize: 13, text: 'Message' },
  props: { placeholder: 'Write something...', value: '' },
  fields: [
    { key: 'placeholder', label: 'Placeholder', kind: 'text' },
    { key: 'value', label: 'Value', kind: 'textarea' }
  ],
  render: (el) => {
    const label = el.text || pString(el, 'label');
    const labelH = label ? Math.min(22, el.h * 0.2) : 0;
    const boxH = el.h - labelH;
    return (
      <FieldShell el={el} boxHeight={boxH}>
        <Box x={0} y={0} w={el.w} h={boxH} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock
          x={12}
          y={10}
          w={el.w - 24}
          h={boxH - 30}
          text={pString(el, 'value') || pString(el, 'placeholder', 'Write something...')}
          fontSize={el.fontSize}
          fontFamily={el.fontFamily}
          color={pString(el, 'value') ? el.textColor : '#8a9099'}
          lineHeight={1.45}
        />
        <path d={`M ${el.w - 14} ${boxH - 4} L ${el.w - 4} ${boxH - 14} M ${el.w - 9} ${boxH - 4} L ${el.w - 4} ${boxH - 9}`} stroke="#b6bac0" strokeWidth={1} />
      </FieldShell>
    );
  }
});

export const checkboxDefinition = defineComponent({
  type: 'checkbox',
  name: 'Checkbox',
  category: 'Forms',
  w: 180,
  h: 26,
  supportsText: true,
  keywords: ['field', 'tick', 'option'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, fontSize: 13, text: 'Checkbox option' },
  props: { checked: true },
  fields: [{ key: 'checked', label: 'Checked', kind: 'boolean' }],
  render: (el) => {
    const size = Math.min(18, el.h);
    return (
      <g opacity={disabledOpacity(el)}>
        <Box x={0} y={(el.h - size) / 2} w={size} h={size} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={3} />
        {pBool(el, 'checked', true) && <CheckGlyph x={size / 2} y={el.h / 2} size={size * 0.55} color={el.stroke} />}
        <TextBlock
          x={size + 9}
          y={0}
          w={el.w - size - 9}
          h={el.h}
          text={el.text || 'Checkbox option'}
          fontSize={el.fontSize}
          fontFamily={el.fontFamily}
          color={el.textColor}
          vAlign="middle"
        />
      </g>
    );
  }
});

export const radioDefinition = defineComponent({
  type: 'radio',
  name: 'Radio',
  category: 'Forms',
  w: 180,
  h: 26,
  supportsText: true,
  keywords: ['field', 'option', 'choice'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, fontSize: 13, text: 'Radio option' },
  props: { checked: true },
  fields: [{ key: 'checked', label: 'Selected', kind: 'boolean' }],
  render: (el) => {
    const r = Math.min(9, el.h / 2);
    return (
      <g opacity={disabledOpacity(el)}>
        <circle cx={r + 1} cy={el.h / 2} r={r} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} />
        {pBool(el, 'checked', true) && <circle cx={r + 1} cy={el.h / 2} r={r * 0.48} fill={el.stroke} />}
        <TextBlock
          x={r * 2 + 5}
          y={0}
          w={el.w - r * 2 - 5}
          h={el.h}
          text={el.text || 'Radio option'}
          fontSize={el.fontSize}
          fontFamily={el.fontFamily}
          color={el.textColor}
          vAlign="middle"
        />
      </g>
    );
  }
});

export const radiogroupDefinition = defineComponent({
  type: 'radiogroup',
  name: 'Radio group',
  category: 'Forms',
  w: 220,
  h: 120,
  supportsText: true,
  keywords: ['field', 'choice', 'options'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.4, fontSize: 13, text: 'Choose one' },
  props: { options: 'Option A\nOption B\nOption C', selected: 0 },
  fields: [
    { key: 'options', label: 'Options (one per line)', kind: 'textarea' },
    { key: 'selected', label: 'Selected index', kind: 'number', min: 0, max: 20, step: 1 }
  ],
  render: (el) => {
    const options = pLines(el, 'options', ['Option A', 'Option B', 'Option C']);
    const selected = pNumber(el, 'selected', 0);
    const titleH = 22;
    const rowH = Math.min(26, (el.h - titleH) / Math.max(1, options.length));
    return (
      <g>
        <TextBlock x={0} y={0} w={el.w} h={titleH} text={el.text || 'Choose one'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />
        {options.map((option, index) => (
          <g key={index} transform={`translate(0 ${titleH + index * rowH})`}>
            <circle cx={9} cy={rowH / 2} r={7} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={sw(el)} />
            {index === selected && <circle cx={9} cy={rowH / 2} r={3.2} fill={el.stroke} />}
            <TextBlock x={23} y={0} w={el.w - 23} h={rowH} text={option} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
          </g>
        ))}
      </g>
    );
  }
});

export const toggleDefinition = defineComponent({
  type: 'toggle',
  name: 'Toggle switch',
  category: 'Forms',
  w: 160,
  h: 30,
  supportsText: true,
  keywords: ['switch', 'on', 'off'],
  defaults: { fill: '#d1d5db', stroke: INK, strokeWidth: 1.2, fontSize: 13, text: 'Toggle' },
  props: { on: true },
  fields: [{ key: 'on', label: 'On', kind: 'boolean' }],
  render: (el) => {
    const trackW = Math.min(46, el.w * 0.5);
    const trackH = Math.min(24, el.h - 4);
    const on = pBool(el, 'on', true);
    return (
      <g opacity={disabledOpacity(el)}>
        <rect x={0} y={(el.h - trackH) / 2} width={trackW} height={trackH} rx={trackH / 2} fill={on ? el.stroke : el.fill} stroke={el.stroke} strokeWidth={sw(el)} />
        <circle cx={on ? trackW - trackH / 2 : trackH / 2} cy={el.h / 2} r={trackH / 2 - 3.5} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={1} />
        <TextBlock x={trackW + 10} y={0} w={el.w - trackW - 10} h={el.h} text={el.text || 'Toggle'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
      </g>
    );
  }
});

export const dropdownDefinition = defineComponent({
  type: 'dropdown',
  name: 'Dropdown',
  category: 'Forms',
  w: 240,
  h: 58,
  supportsText: true,
  keywords: ['select', 'menu', 'choice'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 5, fontSize: 13, text: 'Select label' },
  props: { placeholder: 'Choose an option', value: 'Selected option', open: false },
  fields: [
    { key: 'placeholder', label: 'Placeholder', kind: 'text' },
    { key: 'value', label: 'Selected value', kind: 'text' },
    { key: 'open', label: 'Open', kind: 'boolean' }
  ],
  render: (el) => {
    const label = el.text || pString(el, 'label');
    const labelH = label ? Math.min(22, el.h * 0.4) : 0;
    const boxH = el.h - labelH;
    return (
      <g opacity={disabledOpacity(el)}>
        {label && <TextBlock x={0} y={0} w={el.w} h={labelH} text={label} fontSize={Math.min(12, el.fontSize)} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />}
        <g transform={`translate(0 ${labelH})`}>
          <Box x={0} y={0} w={el.w} h={boxH} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
          <TextBlock x={12} y={0} w={el.w - 44} h={boxH} text={pString(el, 'value') || pString(el, 'placeholder', 'Choose an option')} fontSize={el.fontSize} fontFamily={el.fontFamily} color={pString(el, 'value') ? el.textColor : '#8a9099'} vAlign="middle" />
          <Chevron x={el.w - 18} y={boxH / 2} size={5} direction={pBool(el, 'open') ? 'up' : 'down'} color={INK_SOFT} />
        </g>
      </g>
    );
  }
});

export const multiselectDefinition = defineComponent({
  type: 'multiselect',
  name: 'Multi-select',
  category: 'Forms',
  w: 280,
  h: 58,
  supportsText: true,
  keywords: ['tags', 'select', 'chips'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 5, fontSize: 12, text: 'Tags' },
  props: { values: 'Design\nResearch' },
  fields: [{ key: 'values', label: 'Values (one per line)', kind: 'textarea' }],
  render: (el) => {
    const label = el.text || pString(el, 'label');
    const labelH = label ? Math.min(22, el.h * 0.4) : 0;
    const boxH = el.h - labelH;
    const values = pLines(el, 'values', ['Design', 'Research']);
    let cursor = 10;
    return (
      <g opacity={disabledOpacity(el)}>
        {label && <TextBlock x={0} y={0} w={el.w} h={labelH} text={label} fontSize={12} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />}
        <g transform={`translate(0 ${labelH})`}>
          <Box x={0} y={0} w={el.w} h={boxH} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
          {values.slice(0, 4).map((value, index) => {
            const chipW = Math.min(el.w * 0.35, value.length * 7 + 36);
            const x = cursor;
            cursor += chipW + 6;
            return (
              <g key={index}>
                <rect x={x} y={(boxH - 22) / 2} width={chipW} height={22} rx={11} fill="#eef0f2" stroke="#c7cbd1" strokeWidth={1} />
                <TextBlock x={x + 9} y={(boxH - 22) / 2} w={chipW - 26} h={22} text={value} fontSize={11} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
                <path d={`M ${x + chipW - 14} ${boxH / 2 - 3} L ${x + chipW - 9} ${boxH / 2 + 2} M ${x + chipW - 9} ${boxH / 2 - 3} L ${x + chipW - 14} ${boxH / 2 + 2}`} stroke={INK_SOFT} strokeWidth={1.2} strokeLinecap="round" />
              </g>
            );
          })}
          <Chevron x={el.w - 18} y={boxH / 2} size={5} color={INK_SOFT} />
        </g>
      </g>
    );
  }
});

export const datepickerDefinition = defineComponent({
  type: 'datepicker',
  name: 'Date picker',
  category: 'Forms',
  w: 230,
  h: 58,
  supportsText: true,
  keywords: ['calendar', 'date', 'field'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 5, fontSize: 13, text: 'Date' },
  props: { value: 'MM / DD / YYYY' },
  fields: [{ key: 'value', label: 'Value', kind: 'text' }],
  render: (el) => {
    const label = el.text || pString(el, 'label');
    const labelH = label ? Math.min(22, el.h * 0.4) : 0;
    const boxH = el.h - labelH;
    return (
      <g>
        {label && <TextBlock x={0} y={0} w={el.w} h={labelH} text={label} fontSize={12} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />}
        <g transform={`translate(0 ${labelH})`}>
          <Box x={0} y={0} w={el.w} h={boxH} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
          <TextBlock x={12} y={0} w={el.w - 48} h={boxH} text={pString(el, 'value', 'MM / DD / YYYY')} fontSize={el.fontSize} fontFamily={el.fontFamily} color={INK_SOFT} vAlign="middle" />
          <IconGlyph name="calendar" x={el.w - 32} y={(boxH - 16) / 2} size={16} color={el.stroke} strokeWidth={1.4} />
        </g>
      </g>
    );
  }
});

export const timepickerDefinition = defineComponent({
  type: 'timepicker',
  name: 'Time picker',
  category: 'Forms',
  w: 190,
  h: 58,
  supportsText: true,
  keywords: ['time', 'clock', 'field'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 5, fontSize: 13, text: 'Time' },
  props: { value: '09:30 AM' },
  fields: [{ key: 'value', label: 'Value', kind: 'text' }],
  render: (el) => {
    const label = el.text || pString(el, 'label');
    const labelH = label ? Math.min(22, el.h * 0.4) : 0;
    const boxH = el.h - labelH;
    return (
      <g>
        {label && <TextBlock x={0} y={0} w={el.w} h={labelH} text={label} fontSize={12} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />}
        <g transform={`translate(0 ${labelH})`}>
          <Box x={0} y={0} w={el.w} h={boxH} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
          <TextBlock x={12} y={0} w={el.w - 48} h={boxH} text={pString(el, 'value', '09:30 AM')} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
          <IconGlyph name="clock" x={el.w - 30} y={(boxH - 16) / 2} size={16} color={el.stroke} strokeWidth={1.4} />
        </g>
      </g>
    );
  }
});

export const sliderDefinition = defineComponent({
  type: 'slider',
  name: 'Slider',
  category: 'Forms',
  w: 240,
  h: 54,
  supportsText: true,
  keywords: ['range', 'value', 'control'],
  defaults: { fill: '#e5e7eb', stroke: INK, strokeWidth: 1.5, fontSize: 12, text: 'Volume' },
  props: { value: 55, min: 0, max: 100 },
  fields: [
    { key: 'value', label: 'Value', kind: 'number', min: 0, max: 100, step: 1 },
    { key: 'min', label: 'Minimum', kind: 'number' },
    { key: 'max', label: 'Maximum', kind: 'number' }
  ],
  render: (el) => {
    const min = pNumber(el, 'min', 0);
    const max = Math.max(min + 1, pNumber(el, 'max', 100));
    const value = Math.min(max, Math.max(min, pNumber(el, 'value', 55)));
    const ratio = (value - min) / (max - min);
    const label = el.text || pString(el, 'label', '');
    const trackY = label ? el.h - 16 : el.h / 2;
    const trackW = el.w;
    return (
      <g>
        {label && (
          <TextBlock x={0} y={0} w={el.w - 40} h={22} text={label} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />
        )}
        {label && <TextBlock x={el.w - 40} y={0} w={40} h={22} text={String(value)} fontSize={el.fontSize} fontFamily={el.fontFamily} color={INK_SOFT} align="right" vAlign="middle" />}
        <line x1={0} y1={trackY} x2={trackW} y2={trackY} stroke={el.fill} strokeWidth={5} strokeLinecap="round" />
        <line x1={0} y1={trackY} x2={trackW * ratio} y2={trackY} stroke={el.stroke} strokeWidth={5} strokeLinecap="round" />
        <circle cx={trackW * ratio} cy={trackY} r={8} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={2} />
      </g>
    );
  }
});

export const numberInputDefinition = defineComponent({
  type: 'numberInput',
  name: 'Number input',
  category: 'Forms',
  w: 180,
  h: 58,
  supportsText: true,
  keywords: ['field', 'quantity', 'stepper'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 5, fontSize: 14, text: 'Quantity' },
  props: { value: 1 },
  fields: [{ key: 'value', label: 'Value', kind: 'number', step: 1 }],
  render: (el) => {
    const label = el.text || pString(el, 'label');
    const labelH = label ? Math.min(22, el.h * 0.4) : 0;
    const boxH = el.h - labelH;
    const btnW = Math.min(34, el.w * 0.25);
    return (
      <g>
        {label && <TextBlock x={0} y={0} w={el.w} h={labelH} text={label} fontSize={12} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />}
        <g transform={`translate(0 ${labelH})`}>
          <Box x={0} y={0} w={el.w} h={boxH} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
          <line x1={btnW} y1={2} x2={btnW} y2={boxH - 2} stroke={el.stroke} strokeWidth={1} />
          <line x1={el.w - btnW} y1={2} x2={el.w - btnW} y2={boxH - 2} stroke={el.stroke} strokeWidth={1} />
          <line x1={btnW / 2 - 6} y1={boxH / 2} x2={btnW / 2 + 6} y2={boxH / 2} stroke={el.stroke} strokeWidth={1.6} strokeLinecap="round" />
          <line x1={el.w - btnW / 2 - 6} y1={boxH / 2} x2={el.w - btnW / 2 + 6} y2={boxH / 2} stroke={el.stroke} strokeWidth={1.6} strokeLinecap="round" />
          <line x1={el.w - btnW / 2} y1={boxH / 2 - 6} x2={el.w - btnW / 2} y2={boxH / 2 + 6} stroke={el.stroke} strokeWidth={1.6} strokeLinecap="round" />
          <TextBlock x={btnW} y={0} w={el.w - btnW * 2} h={boxH} text={String(pNumber(el, 'value', 1))} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} align="center" vAlign="middle" />
        </g>
      </g>
    );
  }
});

export const fileUploadDefinition = defineComponent({
  type: 'fileUpload',
  name: 'File upload',
  category: 'Forms',
  w: 300,
  h: 120,
  supportsText: true,
  keywords: ['dropzone', 'attach', 'upload'],
  defaults: { fill: '#f8f9fa', stroke: '#9aa0a8', strokeWidth: 1.5, radius: 8, fontSize: 13, text: 'Drop files here or browse' },
  props: { hint: 'PNG, JPG, PDF up to 10MB' },
  fields: [{ key: 'hint', label: 'Hint', kind: 'text' }],
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} strokeDasharray="7 5" />
      <g transform={`translate(${el.w / 2} ${el.h / 2 - 22})`}>
        <IconGlyph name="upload" x={-14} y={-14} size={28} color={el.stroke} strokeWidth={1.5} />
      </g>
      <TextBlock x={12} y={el.h / 2 + 10} w={el.w - 24} h={22} text={el.text || 'Drop files here or browse'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} align="center" />
      <TextBlock x={12} y={el.h / 2 + 32} w={el.w - 24} h={18} text={pString(el, 'hint', 'PNG, JPG, PDF up to 10MB')} fontSize={10} fontFamily={el.fontFamily} color={INK_SOFT} align="center" />
    </g>
  )
});

export const formGroupDefinition = defineComponent({
  type: 'formGroup',
  name: 'Form group',
  category: 'Forms',
  w: 320,
  h: 250,
  supportsText: true,
  keywords: ['form', 'fields', 'section'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.5, fontSize: 13, text: 'Form title' },
  props: { fields: 3 },
  fields: [{ key: 'fields', label: 'Fields', kind: 'number', min: 1, max: 8, step: 1 }],
  render: (el) => {
    const count = Math.max(1, pNumber(el, 'fields', 3));
    const titleH = 28;
    const gap = 12;
    const fieldH = Math.min(58, (el.h - titleH - gap * (count - 1)) / count);
    return (
      <g>
        <TextBlock x={0} y={0} w={el.w} h={titleH} text={el.text || 'Form title'} fontSize={16} fontFamily={FONT_SKETCH} fontWeight={700} color={el.textColor} vAlign="middle" />
        {Array.from({ length: count }, (_, i) => (
          <g key={i} transform={`translate(0 ${titleH + i * (fieldH + gap)})`}>
            <TextBlock x={0} y={0} w={el.w} h={18} text={`Field ${i + 1}`} fontSize={11} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />
            <Box x={0} y={19} w={el.w} h={fieldH - 19} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={sw(el)} radius={4} />
          </g>
        ))}
      </g>
    );
  }
});

export const fieldsetDefinition = defineComponent({
  type: 'fieldset',
  name: 'Fieldset',
  category: 'Forms',
  w: 320,
  h: 180,
  supportsText: true,
  keywords: ['group', 'legend', 'form'],
  defaults: { fill: 'transparent', stroke: '#9aa0a8', strokeWidth: 1.4, radius: 6, fontSize: 12, text: 'Fieldset legend' },
  render: (el) => (
    <g>
      <rect x={0} y={10} width={el.w} height={el.h - 10} rx={el.radius} fill={el.fill === 'transparent' ? 'none' : el.fill} stroke={el.stroke} strokeWidth={sw(el)} />
      <rect x={12} y={0} width={Math.max(60, Math.min(el.w - 24, (el.text || 'Fieldset legend').length * 7 + 16))} height={20} fill={WIREFRAME_BG} />
      <TextBlock x={20} y={0} w={el.w - 40} h={20} text={el.text || 'Fieldset legend'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />
      <g transform="translate(16 34)">
        <Line x1={0} y1={0} x2={el.w - 32} y2={0} stroke={PLACEHOLDER} strokeWidth={1.5} />
        <Line x1={0} y1={26} x2={el.w - 32} y2={26} stroke={PLACEHOLDER} strokeWidth={1.5} />
        <Line x1={0} y1={52} x2={(el.w - 32) * 0.7} y2={52} stroke={PLACEHOLDER} strokeWidth={1.5} />
      </g>
    </g>
  )
});

export const buttonDefinition = defineComponent({
  type: 'button',
  name: 'Button',
  category: 'Buttons',
  w: 130,
  h: 40,
  supportsText: true,
  keywords: ['cta', 'action', 'primary'],
  defaults: { fill: INK, stroke: INK, strokeWidth: 1.2, radius: 6, fontSize: 14, textColor: '#ffffff', text: 'Button' },
  props: { icon: '', disabled: false },
  fields: [
    { key: 'icon', label: 'Icon', kind: 'text' },
    { key: 'disabled', label: 'Disabled', kind: 'boolean' }
  ],
  render: (el) => (
    <g opacity={disabledOpacity(el)}>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <TextBlock x={8} y={0} w={el.w - 16} h={el.h} text={el.text || 'Button'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={el.fontWeight} color={el.textColor} align={el.textAlign === 'left' ? 'left' : 'center'} vAlign="middle" />
    </g>
  )
});

export const secondaryButtonDefinition = defineComponent({
  type: 'secondaryButton',
  name: 'Secondary button',
  category: 'Buttons',
  w: 130,
  h: 40,
  supportsText: true,
  keywords: ['action', 'outline'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 6, fontSize: 14, textColor: INK, text: 'Button' },
  props: { disabled: false },
  fields: [{ key: 'disabled', label: 'Disabled', kind: 'boolean' }],
  render: (el) => (
    <g opacity={disabledOpacity(el)}>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <TextBlock x={8} y={0} w={el.w - 16} h={el.h} text={el.text || 'Button'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={el.fontWeight} color={el.textColor} align={el.textAlign === 'left' ? 'left' : 'center'} vAlign="middle" />
    </g>
  )
});

export const submitDefinition = defineComponent({
  type: 'submit',
  name: 'Submit',
  category: 'Buttons',
  w: 150,
  h: 44,
  supportsText: true,
  keywords: ['form', 'send', 'primary'],
  defaults: { fill: '#1f2937', stroke: '#1f2937', strokeWidth: 1.2, radius: 6, fontSize: 15, textColor: '#ffffff', text: 'Submit' },
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <TextBlock x={8} y={0} w={el.w - 16} h={el.h} text={el.text || 'Submit'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} align="center" vAlign="middle" />
    </g>
  )
});

export const iconButtonDefinition = defineComponent({
  type: 'iconButton',
  name: 'Icon button',
  category: 'Buttons',
  w: 40,
  h: 40,
  keywords: ['action', 'glyph', 'square'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 6 },
  props: { icon: 'more' },
  fields: [{ key: 'icon', label: 'Icon', kind: 'text' }],
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <IconGlyph name={pString(el, 'icon', 'more')} x={el.w / 2 - Math.min(el.w, el.h) * 0.28} y={el.h / 2 - Math.min(el.w, el.h) * 0.28} size={Math.min(el.w, el.h) * 0.56} color={el.textColor} strokeWidth={1.7} />
    </g>
  ),
  supportsText: false
});

export const buttonBarDefinition = defineComponent({
  type: 'buttonBar',
  name: 'Button bar',
  category: 'Buttons',
  w: 360,
  h: 44,
  keywords: ['actions', 'row', 'footer'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 6, fontSize: 13, textColor: INK },
  props: { count: 3 },
  fields: [{ key: 'count', label: 'Buttons', kind: 'number', min: 2, max: 6, step: 1 }],
  render: (el) => {
    const count = Math.max(2, pNumber(el, 'count', 3));
    const gap = 8;
    const btnW = (el.w - gap * (count - 1)) / count;
    return (
      <g>
        {Array.from({ length: count }, (_, i) => (
          <g key={i}>
            <Box x={i * (btnW + gap)} y={0} w={btnW} h={el.h} fill={i === count - 1 ? INK : el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
            <TextBlock x={i * (btnW + gap) + 8} y={0} w={btnW - 16} h={el.h} text={['Cancel', 'Save', 'Continue'][i] ?? `Action ${i + 1}`} fontSize={el.fontSize} fontFamily={el.fontFamily} color={i === count - 1 ? '#ffffff' : el.textColor} align="center" vAlign="middle" />
          </g>
        ))}
      </g>
    );
  },
  supportsText: false
});

export const buttonGroupDefinition = defineComponent({
  type: 'buttonGroup',
  name: 'Button group',
  category: 'Buttons',
  w: 300,
  h: 38,
  keywords: ['actions', 'attached', 'segmented'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 6, fontSize: 13, textColor: INK },
  props: { count: 3 },
  fields: [{ key: 'count', label: 'Buttons', kind: 'number', min: 2, max: 6, step: 1 }],
  render: (el) => {
    const count = Math.max(2, pNumber(el, 'count', 3));
    const btnW = el.w / count;
    return (
      <g>
        <rect x={0} y={0} width={el.w} height={el.h} rx={el.radius} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} />
        {Array.from({ length: count }, (_, i) => (
          <g key={i}>
            {i > 0 && <line x1={i * btnW} y1={2} x2={i * btnW} y2={el.h - 2} stroke={el.stroke} strokeWidth={1} />}
            <TextBlock x={i * btnW + 6} y={0} w={btnW - 12} h={el.h} text={['Left', 'Center', 'Right', 'More', 'Extra'][i] ?? `Item ${i + 1}`} fontSize={el.fontSize} fontFamily={el.fontFamily} color={i === 0 ? el.textColor : INK_SOFT} align="center" vAlign="middle" />
          </g>
        ))}
      </g>
    );
  },
  supportsText: false
});

export const splitButtonDefinition = defineComponent({
  type: 'splitButton',
  name: 'Split button',
  category: 'Buttons',
  w: 170,
  h: 40,
  supportsText: true,
  keywords: ['dropdown', 'action'],
  defaults: { fill: INK, stroke: INK, strokeWidth: 1.2, radius: 6, fontSize: 13, textColor: '#ffffff', text: 'Split button' },
  render: (el) => {
    const arrowW = Math.min(30, el.w * 0.25);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <line x1={el.w - arrowW} y1={2} x2={el.w - arrowW} y2={el.h - 2} stroke="#ffffff" strokeWidth={1} opacity={0.3} />
        <TextBlock x={8} y={0} w={el.w - arrowW - 12} h={el.h} text={el.text || 'Split button'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} align="center" vAlign="middle" />
        <Chevron x={el.w - arrowW / 2} y={el.h / 2} size={5} color={el.textColor} />
      </g>
    );
  }
});

export const segmentedControlDefinition = defineComponent({
  type: 'segmentedControl',
  name: 'Segmented control',
  category: 'Buttons',
  w: 280,
  h: 36,
  keywords: ['tabs', 'switch', 'options'],
  defaults: { fill: '#eef0f2', stroke: '#c7cbd1', strokeWidth: 1.2, radius: 8, fontSize: 12, textColor: INK },
  props: { count: 3, selected: 0 },
  fields: [
    { key: 'count', label: 'Segments', kind: 'number', min: 2, max: 5, step: 1 },
    { key: 'selected', label: 'Selected', kind: 'number', min: 0, max: 5, step: 1 }
  ],
  render: (el) => {
    const count = Math.max(2, pNumber(el, 'count', 3));
    const selected = pNumber(el, 'selected', 0);
    const segW = (el.w - 6) / count;
    return (
      <g>
        <rect x={0} y={0} width={el.w} height={el.h} rx={el.radius} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} />
        {Array.from({ length: count }, (_, i) => (
          <g key={i}>
            {i === selected && <rect x={3 + i * segW} y={3} width={segW - 3} height={el.h - 6} rx={el.radius - 2} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={1} />}
            <TextBlock x={3 + i * segW} y={0} w={segW - 3} h={el.h} text={['Day', 'Week', 'Month', 'Year', 'All'][i] ?? `Tab ${i + 1}`} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={i === selected ? 600 : 400} color={el.textColor} align="center" vAlign="middle" />
          </g>
        ))}
      </g>
    );
  },
  supportsText: false
});

export const toggleButtonDefinition = defineComponent({
  type: 'toggleButton',
  name: 'Toggle button',
  category: 'Buttons',
  w: 150,
  h: 38,
  supportsText: true,
  keywords: ['pressed', 'state', 'filter'],
  defaults: { fill: '#eef2ff', stroke: INK, strokeWidth: 1.4, radius: 6, fontSize: 13, textColor: INK, text: 'Toggle' },
  props: { pressed: true },
  fields: [{ key: 'pressed', label: 'Pressed', kind: 'boolean' }],
  render: (el) => {
    const pressed = pBool(el, 'pressed', true);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={pressed ? el.fill : WIREFRAME_BG} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        {pressed && <CheckGlyph x={16} y={el.h / 2} size={8} color={el.textColor} />}
        <TextBlock x={pressed ? 30 : 10} y={0} w={el.w - (pressed ? 38 : 20)} h={el.h} text={el.text || 'Toggle'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={pressed ? 600 : 400} color={el.textColor} vAlign="middle" />
      </g>
    );
  }
});

export const loadingButtonDefinition = defineComponent({
  type: 'loadingButton',
  name: 'Loading button',
  category: 'Buttons',
  w: 150,
  h: 42,
  supportsText: true,
  keywords: ['spinner', 'busy', 'action'],
  defaults: { fill: INK, stroke: INK, strokeWidth: 1.2, radius: 6, fontSize: 13, textColor: '#ffffff', text: 'Saving...' },
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <g transform={`translate(${el.w / 2 - 44} ${el.h / 2 - 7})`}>
        <Spinner cx={7} cy={7} r={6} color={el.textColor} />
      </g>
      <TextBlock x={26} y={0} w={el.w - 34} h={el.h} text={el.text || 'Saving...'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} align="center" vAlign="middle" />
    </g>
  )
});

export const controlsDefinitions = [
  inputDefinition,
  passwordDefinition,
  searchFieldDefinition,
  textareaDefinition,
  checkboxDefinition,
  radioDefinition,
  radiogroupDefinition,
  toggleDefinition,
  dropdownDefinition,
  multiselectDefinition,
  datepickerDefinition,
  timepickerDefinition,
  sliderDefinition,
  numberInputDefinition,
  fileUploadDefinition,
  formGroupDefinition,
  fieldsetDefinition,
  buttonDefinition,
  secondaryButtonDefinition,
  submitDefinition,
  iconButtonDefinition,
  buttonBarDefinition,
  buttonGroupDefinition,
  splitButtonDefinition,
  segmentedControlDefinition,
  toggleButtonDefinition,
  loadingButtonDefinition
];
