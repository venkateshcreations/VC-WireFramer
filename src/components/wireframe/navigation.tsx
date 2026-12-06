import { FONT_SKETCH, INK, INK_SOFT, PLACEHOLDER, WIREFRAME_BG } from '../../constants';
import type { WFElement } from '../../types';
import { defineComponent } from './define';
import {
  Box,
  CheckGlyph,
  Chevron,
  IconGlyph,
  Line,
  TextBlock,
  pLines,
  pNumber,
  pString
} from './common';

function sw(el: WFElement): number {
  return Math.max(0, el.strokeWidth);
}

export const navbarDefinition = defineComponent({
  type: 'navbar',
  name: 'Navbar',
  category: 'Navigation',
  w: 720,
  h: 68,
  supportsText: true,
  keywords: ['header', 'menu', 'top bar'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.4, fontSize: 15, text: 'Brand' },
  props: { items: 'Home\nFeatures\nPricing\nAbout', cta: 'Get started' },
  fields: [
    { key: 'items', label: 'Menu items (one per line)', kind: 'textarea' },
    { key: 'cta', label: 'Button label', kind: 'text' }
  ],
  render: (el) => {
    const items = pLines(el, 'items', ['Home', 'Features', 'Pricing', 'About']);
    const cta = pString(el, 'cta', 'Get started');
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={20} y={0} w={160} h={el.h} text={el.text || 'Brand'} fontSize={20} fontFamily={FONT_SKETCH} fontWeight={700} color={el.textColor} vAlign="middle" />
        {items.slice(0, 6).map((item, index) => (
          <TextBlock
            key={index}
            x={210 + index * 82}
            y={0}
            w={74}
            h={el.h}
            text={item}
            fontSize={13}
            fontFamily={el.fontFamily}
            color={index === 0 ? el.textColor : INK_SOFT}
            align="center"
            vAlign="middle"
          />
        ))}
        <Box x={el.w - 140} y={el.h / 2 - 17} w={120} h={34} fill={INK} stroke={INK} strokeWidth={1} radius={5} />
        <TextBlock x={el.w - 140} y={el.h / 2 - 17} w={120} h={34} text={cta} fontSize={12} fontFamily={el.fontFamily} color="#ffffff" align="center" vAlign="middle" />
      </g>
    );
  }
});

export const topnavDefinition = defineComponent({
  type: 'topnav',
  name: 'Top nav',
  category: 'Navigation',
  w: 760,
  h: 46,
  supportsText: true,
  keywords: ['app bar', 'header', 'menu'],
  defaults: { fill: '#1f2937', stroke: '#1f2937', strokeWidth: 1, fontSize: 13, textColor: '#ffffff', text: 'Workspace' },
  props: { items: 'Dashboard\nProjects\nTeam\nReports' },
  fields: [{ key: 'items', label: 'Menu items (one per line)', kind: 'textarea' }],
  render: (el) => {
    const items = pLines(el, 'items', ['Dashboard', 'Projects', 'Team', 'Reports']);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <circle cx={22} cy={el.h / 2} r={9} fill={el.textColor} opacity={0.9} />
        <TextBlock x={38} y={0} w={150} h={el.h} text={el.text || 'Workspace'} fontSize={14} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
        {items.slice(0, 5).map((item, index) => (
          <TextBlock key={index} x={200 + index * 84} y={0} w={80} h={el.h} text={item} fontSize={12} fontFamily={el.fontFamily} color={index === 0 ? el.textColor : '#c7cbd1'} align="center" vAlign="middle" />
        ))}
        <circle cx={el.w - 24} cy={el.h / 2} r={9} fill="none" stroke={el.textColor} strokeWidth={1.2} opacity={0.7} />
      </g>
    );
  }
});

export const sidenavDefinition = defineComponent({
  type: 'sidenav',
  name: 'Side navigation',
  category: 'Navigation',
  w: 230,
  h: 420,
  supportsText: true,
  keywords: ['sidebar', 'menu', 'vertical'],
  defaults: { fill: '#f8f9fa', stroke: '#c7cbd1', strokeWidth: 1.2, fontSize: 13, text: 'Workspace' },
  props: { items: 'Overview\nProjects\nTasks\nCalendar\nSettings' },
  fields: [{ key: 'items', label: 'Menu items (one per line)', kind: 'textarea' }],
  render: (el) => {
    const items = pLines(el, 'items', ['Overview', 'Projects', 'Tasks', 'Calendar', 'Settings']);
    const icons = ['home', 'folder', 'list', 'calendar', 'settings'];
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <circle cx={24} cy={28} r={10} fill={INK} />
        <TextBlock x={42} y={16} w={el.w - 52} h={24} text={el.text || 'Workspace'} fontSize={15} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
        <Line x1={0} y1={54} x2={el.w} y2={54} stroke={el.stroke} strokeWidth={1} />
        {items.slice(0, 9).map((item, index) => {
          const active = index === 0;
          return (
            <g key={index}>
              {active && <rect x={8} y={66 + index * 40} width={el.w - 16} height={34} rx={6} fill="#e8eeff" />}
              <IconGlyph name={icons[index] ?? 'list'} x={22} y={77 + index * 40} size={15} color={active ? INK : INK_SOFT} strokeWidth={1.6} />
              <TextBlock x={48} y={66 + index * 40} w={el.w - 66} h={34} text={item} fontSize={13} fontFamily={el.fontFamily} fontWeight={active ? 600 : 400} color={active ? INK : '#4b5563'} vAlign="middle" />
            </g>
          );
        })}
        <Line x1={0} y1={el.h - 54} x2={el.w} y2={el.h - 54} stroke={el.stroke} strokeWidth={1} />
        <circle cx={28} cy={el.h - 27} r={12} fill="#d1d5db" />
        <TextBlock x={48} y={el.h - 40} w={el.w - 62} h={26} text="Alex Morgan" fontSize={12} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} vAlign="middle" />
      </g>
    );
  }
});

export const breadcrumbsDefinition = defineComponent({
  type: 'breadcrumbs',
  name: 'Breadcrumbs',
  category: 'Navigation',
  w: 320,
  h: 26,
  keywords: ['path', 'trail', 'navigation'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0, fontSize: 12, textColor: INK_SOFT },
  props: { items: 'Home / Products / Detail' },
  fields: [{ key: 'items', label: 'Items', kind: 'text' }],
  render: (el) => (
    <TextBlock
      x={0}
      y={0}
      w={el.w}
      h={el.h}
      text={pString(el, 'items', 'Home / Products / Detail')}
      fontSize={el.fontSize}
      fontFamily={el.fontFamily}
      color={el.textColor}
      vAlign="middle"
    />
  ),
  supportsText: false
});

export const tabsDefinition = defineComponent({
  type: 'tabs',
  name: 'Tabs',
  category: 'Navigation',
  w: 420,
  h: 44,
  keywords: ['navigation', 'sections', 'tab'],
  defaults: { fill: WIREFRAME_BG, stroke: '#c7cbd1', strokeWidth: 1.2, fontSize: 13, textColor: INK },
  props: { items: 'Overview\nDetails\nReviews', selected: 0 },
  fields: [
    { key: 'items', label: 'Tabs (one per line)', kind: 'textarea' },
    { key: 'selected', label: 'Selected', kind: 'number', min: 0, max: 10, step: 1 }
  ],
  render: (el) => {
    const items = pLines(el, 'items', ['Overview', 'Details', 'Reviews']);
    const selected = pNumber(el, 'selected', 0);
    const tabW = el.w / Math.max(1, items.length);
    return (
      <g>
        <line x1={0} y1={el.h - 1} x2={el.w} y2={el.h - 1} stroke={el.stroke} strokeWidth={1} />
        {items.map((item, index) => (
          <g key={index}>
            {index === selected && <line x1={index * tabW + 8} y1={el.h - 1.5} x2={(index + 1) * tabW - 8} y2={el.h - 1.5} stroke={INK} strokeWidth={3} strokeLinecap="round" />}
            <TextBlock x={index * tabW} y={0} w={tabW} h={el.h - 3} text={item} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={index === selected ? 600 : 400} color={index === selected ? INK : INK_SOFT} align="center" vAlign="middle" />
          </g>
        ))}
      </g>
    );
  },
  supportsText: false
});

export const tabbarDefinition = defineComponent({
  type: 'tabbar',
  name: 'Tab bar',
  category: 'Navigation',
  w: 390,
  h: 64,
  keywords: ['bottom', 'mobile', 'icons'],
  defaults: { fill: WIREFRAME_BG, stroke: '#c7cbd1', strokeWidth: 1.2, fontSize: 10, textColor: INK_SOFT },
  props: { items: 'Home\nSearch\nSaved\nProfile', selected: 0 },
  fields: [
    { key: 'items', label: 'Tabs (one per line)', kind: 'textarea' },
    { key: 'selected', label: 'Selected', kind: 'number', min: 0, max: 8, step: 1 }
  ],
  render: (el) => {
    const items = pLines(el, 'items', ['Home', 'Search', 'Saved', 'Profile']);
    const selected = pNumber(el, 'selected', 0);
    const icons = ['home', 'search', 'heart', 'user'];
    const tabW = el.w / Math.max(1, items.length);
    return (
      <g>
        <line x1={0} y1={0} x2={el.w} y2={0} stroke={el.stroke} strokeWidth={1} />
        {items.map((item, index) => (
          <g key={index}>
            <IconGlyph name={icons[index] ?? 'grid'} x={index * tabW + tabW / 2 - 10} y={10} size={20} color={index === selected ? INK : INK_SOFT} strokeWidth={1.7} />
            <TextBlock x={index * tabW} y={el.h - 24} w={tabW} h={18} text={item} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={index === selected ? 600 : 400} color={index === selected ? INK : INK_SOFT} align="center" />
          </g>
        ))}
      </g>
    );
  },
  supportsText: false
});

export const paginationDefinition = defineComponent({
  type: 'pagination',
  name: 'Pagination',
  category: 'Navigation',
  w: 300,
  h: 36,
  keywords: ['pages', 'next', 'previous'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.2, radius: 5, fontSize: 12, textColor: INK },
  props: { pages: 5, current: 2 },
  fields: [
    { key: 'pages', label: 'Pages', kind: 'number', min: 1, max: 20, step: 1 },
    { key: 'current', label: 'Current', kind: 'number', min: 1, max: 20, step: 1 }
  ],
  render: (el) => {
    const pages = Math.max(1, Math.min(8, pNumber(el, 'pages', 5)));
    const current = Math.max(1, Math.min(pages, pNumber(el, 'current', 2)));
    const cell = Math.min(36, (el.w - 16) / (pages + 2));
    return (
      <g>
        <Box x={0} y={0} w={cell} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <Chevron x={cell / 2} y={el.h / 2} size={4} direction="left" color={INK_SOFT} />
        {Array.from({ length: pages }, (_, i) => (
          <g key={i}>
            <rect x={cell + 4 + i * cell} y={0} width={cell - 4} height={el.h} rx={el.radius} fill={i + 1 === current ? INK : 'transparent'} stroke={i + 1 === current ? INK : '#d1d5db'} strokeWidth={1} />
            <TextBlock x={cell + 4 + i * cell} y={0} w={cell - 4} h={el.h} text={String(i + 1)} fontSize={el.fontSize} fontFamily={el.fontFamily} color={i + 1 === current ? '#ffffff' : INK_SOFT} align="center" vAlign="middle" />
          </g>
        ))}
        <Box x={cell + 4 + pages * cell} y={0} w={cell} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <Chevron x={cell + 4 + pages * cell + cell / 2} y={el.h / 2} size={4} direction="right" color={INK_SOFT} />
      </g>
    );
  },
  supportsText: false
});

export const menuDefinition = defineComponent({
  type: 'menu',
  name: 'Menu',
  category: 'Navigation',
  w: 190,
  h: 174,
  supportsText: false,
  keywords: ['context', 'list', 'actions'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.2, radius: 6, fontSize: 12, textColor: INK },
  props: { items: 'Cut\nCopy\nPaste\n---\nDelete' },
  fields: [{ key: 'items', label: 'Menu items (one per line)', kind: 'textarea' }],
  render: (el) => {
    const items = pLines(el, 'items', ['Cut', 'Copy', 'Paste', 'Delete']);
    const rowH = Math.min(32, (el.h - 12) / Math.max(1, items.length));
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        {items.map((item, index) => (
          <g key={index}>
            {item !== '---' ? (
              <TextBlock x={14} y={6 + index * rowH} w={el.w - 28} h={rowH} text={item} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
            ) : (
              <Line x1={8} y1={6 + index * rowH + rowH / 2} x2={el.w - 8} y2={6 + index * rowH + rowH / 2} stroke={PLACEHOLDER} strokeWidth={1} />
            )}
          </g>
        ))}
      </g>
    );
  }
});

export const dropdownMenuDefinition = defineComponent({
  type: 'dropdownMenu',
  name: 'Dropdown menu',
  category: 'Navigation',
  w: 200,
  h: 190,
  supportsText: true,
  keywords: ['menu', 'popover', 'actions'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.3, radius: 6, fontSize: 12, textColor: INK, text: 'Actions' },
  props: { items: 'Edit\nDuplicate\nShare\nDelete' },
  fields: [{ key: 'items', label: 'Menu items (one per line)', kind: 'textarea' }],
  render: (el) => {
    const items = pLines(el, 'items', ['Edit', 'Duplicate', 'Share', 'Delete']);
    const buttonH = 36;
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={buttonH} fill={WIREFRAME_BG} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={12} y={0} w={el.w - 36} h={buttonH} text={el.text || 'Actions'} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
        <Chevron x={el.w - 16} y={buttonH / 2} size={5} color={INK_SOFT} />
        <Box x={0} y={buttonH + 6} w={el.w} h={el.h - buttonH - 6} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        {items.slice(0, 6).map((item, index) => (
          <TextBlock key={index} x={12} y={buttonH + 14 + index * 26} w={el.w - 24} h={24} text={item} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
        ))}
      </g>
    );
  }
});

export const sidebarMenuDefinition = defineComponent({
  type: 'sidebarMenu',
  name: 'Sidebar menu',
  category: 'Navigation',
  w: 210,
  h: 300,
  supportsText: true,
  keywords: ['list', 'navigation', 'side'],
  defaults: { fill: WIREFRAME_BG, stroke: '#c7cbd1', strokeWidth: 1.2, fontSize: 13, text: 'Menu' },
  props: { items: 'Inbox\nStarred\nArchive\nTrash' },
  fields: [{ key: 'items', label: 'Items (one per line)', kind: 'textarea' }],
  render: (el) => {
    const items = pLines(el, 'items', ['Inbox', 'Starred', 'Archive', 'Trash']);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={16} y={10} w={el.w - 32} h={28} text={el.text || 'Menu'} fontSize={13} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} vAlign="middle" />
        {items.slice(0, 9).map((item, index) => (
          <g key={index}>
            {index === 0 && <rect x={8} y={46 + index * 32} width={el.w - 16} height={28} rx={5} fill="#eef0f2" />}
            <TextBlock x={18} y={46 + index * 32} w={el.w - 36} h={28} text={item} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={index === 0 ? 600 : 400} color={index === 0 ? INK : INK_SOFT} vAlign="middle" />
          </g>
        ))}
      </g>
    );
  }
});

export const toolbarDefinition = defineComponent({
  type: 'toolbar',
  name: 'Toolbar',
  category: 'Navigation',
  w: 500,
  h: 44,
  keywords: ['actions', 'icons', 'bar'],
  defaults: { fill: '#f8f9fa', stroke: '#c7cbd1', strokeWidth: 1.2, radius: 6 },
  props: { tools: 'bold\nitalic\nunderline' },
  fields: [{ key: 'tools', label: 'Tools (one per line)', kind: 'textarea' }],
  render: (el) => {
    const tools = pLines(el, 'tools', ['Bold', 'Italic', 'Underline']);
    return (
      <g>
        <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        {tools.slice(0, 7).map((tool, index) => (
          <g key={index}>
            <TextBlock x={8 + index * 36} y={0} w={32} h={el.h} text={tool.slice(0, 2)} fontSize={12} fontFamily={el.fontFamily} fontWeight={700} color={el.textColor} align="center" vAlign="middle" />
            {(index === 0 || index === tools.length - 1) && <line x1={44 + index * 36} y1={10} x2={44 + index * 36} y2={el.h - 10} stroke={PLACEHOLDER} strokeWidth={1} />}
          </g>
        ))}
        <line x1={el.w - 36} y1={10} x2={el.w - 36} y2={el.h - 10} stroke={PLACEHOLDER} strokeWidth={1} />
        <IconGlyph name="more" x={el.w - 28} y={el.h / 2 - 7} size={14} color={INK_SOFT} />
      </g>
    );
  },
  supportsText: false
});

export const linkbarDefinition = defineComponent({
  type: 'linkbar',
  name: 'Link bar',
  category: 'Navigation',
  w: 360,
  h: 26,
  keywords: ['links', 'footer', 'horizontal'],
  defaults: { fill: 'transparent', stroke: 'transparent', strokeWidth: 0, fontSize: 12, textColor: '#2563eb' },
  props: { items: 'About\nCareers\nPrivacy\nTerms' },
  fields: [{ key: 'items', label: 'Links (one per line)', kind: 'textarea' }],
  render: (el) => {
    const items = pLines(el, 'items', ['About', 'Careers', 'Privacy', 'Terms']);
    return (
      <g>
        {items.slice(0, 6).map((item, index) => (
          <TextBlock key={index} x={index * (el.w / Math.max(1, items.length))} y={0} w={el.w / Math.max(1, items.length)} h={el.h} text={item} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} vAlign="middle" />
        ))}
      </g>
    );
  },
  supportsText: false
});

export const sitemapDefinition = defineComponent({
  type: 'sitemap',
  name: 'Sitemap',
  category: 'Navigation',
  w: 360,
  h: 220,
  supportsText: true,
  keywords: ['flow', 'pages', 'structure'],
  defaults: { fill: WIREFRAME_BG, stroke: INK, strokeWidth: 1.5, radius: 6, fontSize: 11, textColor: INK, text: 'Home' },
  props: { children: 'Products\nPricing\nAbout' },
  fields: [{ key: 'children', label: 'Child pages (one per line)', kind: 'textarea' }],
  render: (el) => {
    const children = pLines(el, 'children', ['Products', 'Pricing', 'About']);
    const rootW = Math.min(110, el.w * 0.4);
    const rootH = 36;
    const childH = 28;
    const gap = Math.max(8, (el.h - rootH - 30) / Math.max(1, children.length));
    return (
      <g>
        <Box x={(el.w - rootW) / 2} y={0} w={rootW} h={rootH} fill="#eef2ff" stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
        <TextBlock x={(el.w - rootW) / 2} y={0} w={rootW} h={rootH} text={el.text || 'Home'} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} align="center" vAlign="middle" />
        {children.map((child, index) => {
          const y = rootH + 18 + index * (childH + Math.min(24, gap));
          const x = 12 + index * ((el.w - 24) / Math.max(1, children.length));
          const boxW = (el.w - 24) / Math.max(1, children.length) - 8;
          return (
            <g key={index}>
              <Line x1={el.w / 2} y1={rootH} x2={el.w / 2} y2={rootH + 9} stroke={el.stroke} strokeWidth={1.2} />
              <Line x1={el.w / 2} y1={rootH + 9} x2={x + boxW / 2} y2={rootH + 9} stroke={el.stroke} strokeWidth={1.2} />
              <Line x1={x + boxW / 2} y1={rootH + 9} x2={x + boxW / 2} y2={y} stroke={el.stroke} strokeWidth={1.2} />
              <Box x={x} y={y} w={boxW} h={childH} fill={el.fill} stroke={el.stroke} strokeWidth={1.2} radius={el.radius} />
              <TextBlock x={x + 4} y={y} w={boxW - 8} h={childH} text={child} fontSize={el.fontSize} fontFamily={el.fontFamily} color={el.textColor} align="center" vAlign="middle" />
            </g>
          );
        })}
      </g>
    );
  }
});

export const stepperDefinition = defineComponent({
  type: 'stepper',
  name: 'Stepper',
  category: 'Navigation',
  w: 400,
  h: 62,
  keywords: ['steps', 'progress', 'wizard'],
  defaults: { fill: 'transparent', stroke: INK, strokeWidth: 1.4, fontSize: 11, textColor: INK },
  props: { steps: 'Cart\nAddress\nPayment\nDone', current: 1 },
  fields: [
    { key: 'steps', label: 'Steps (one per line)', kind: 'textarea' },
    { key: 'current', label: 'Current step', kind: 'number', min: 0, max: 10, step: 1 }
  ],
  render: (el) => {
    const steps = pLines(el, 'steps', ['Cart', 'Address', 'Payment', 'Done']);
    const current = pNumber(el, 'current', 1);
    const stepW = el.w / Math.max(1, steps.length);
    const cy = 15;
    return (
      <g>
        {steps.map((step, index) => (
          <g key={index}>
            {index < steps.length - 1 && (
              <line x1={index * stepW + 13} y1={cy} x2={(index + 1) * stepW + 3} y2={cy} stroke={index < current ? INK : PLACEHOLDER} strokeWidth={2} />
            )}
            <circle cx={index * stepW + 13} cy={cy} r={11} fill={index <= current ? INK : WIREFRAME_BG} stroke={index <= current ? INK : '#c7cbd1'} strokeWidth={1.2} />
            {index < current ? (
              <CheckGlyph x={index * stepW + 13} y={cy} size={6} color="#ffffff" />
            ) : (
              <text x={index * stepW + 13} y={cy + 4} textAnchor="middle" fontSize={10} fontFamily={el.fontFamily} fill={index === current ? '#ffffff' : INK_SOFT}>{index + 1}</text>
            )}
            <TextBlock x={index * stepW} y={cy + 16} w={stepW} h={22} text={step} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={index === current ? 600 : 400} color={index === current ? INK : INK_SOFT} align="center" />
          </g>
        ))}
      </g>
    );
  },
  supportsText: false
});

export const mobileNavDefinition = defineComponent({
  type: 'mobileNav',
  name: 'Mobile nav',
  category: 'Navigation',
  w: 390,
  h: 56,
  keywords: ['menu', 'mobile', 'header'],
  defaults: { fill: WIREFRAME_BG, stroke: '#c7cbd1', strokeWidth: 1.2, fontSize: 13, textColor: INK },
  props: { title: 'Screen title' },
  fields: [{ key: 'title', label: 'Title', kind: 'text' }],
  render: (el) => (
    <g>
      <Box x={0} y={0} w={el.w} h={el.h} fill={el.fill} stroke={el.stroke} strokeWidth={sw(el)} radius={el.radius} />
      <path d={`M 18 ${el.h / 2 - 6} H 30 M 18 ${el.h / 2} H 30 M 18 ${el.h / 2 + 6} H 30`} stroke={el.textColor} strokeWidth={1.6} strokeLinecap="round" />
      <TextBlock x={el.w / 2 - 100} y={0} w={200} h={el.h} text={pString(el, 'title', 'Screen title')} fontSize={el.fontSize} fontFamily={el.fontFamily} fontWeight={600} color={el.textColor} align="center" vAlign="middle" />
      <circle cx={el.w - 24} cy={el.h / 2} r={10} fill="none" stroke={el.stroke} strokeWidth={1.2} />
      <circle cx={el.w - 24} cy={el.h / 2 - 3} r={3.5} fill={el.stroke} />
      <path d={`M ${el.w - 30} ${el.h / 2 + 7} C ${el.w - 30} ${el.h / 2 + 1}, ${el.w - 18} ${el.h / 2 + 1}, ${el.w - 18} ${el.h / 2 + 7}`} fill="none" stroke={el.stroke} strokeWidth={1.2} />
    </g>
  ),
  supportsText: false
});

export const navigationDefinitions = [
  navbarDefinition,
  topnavDefinition,
  sidenavDefinition,
  breadcrumbsDefinition,
  tabsDefinition,
  tabbarDefinition,
  paginationDefinition,
  menuDefinition,
  dropdownMenuDefinition,
  sidebarMenuDefinition,
  toolbarDefinition,
  linkbarDefinition,
  sitemapDefinition,
  stepperDefinition,
  mobileNavDefinition
];
