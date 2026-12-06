import {
  FONT_SKETCH,
  FONT_UI,
  NOTE_BLUE,
  NOTE_GREEN,
  STICKY_YELLOW
} from '../constants';
import { createComponent } from '../components/wireframe/registry';
import { createBoard, createEmptyProject } from '../lib/project';
import type { Board, ElementLink, Project, ProjectTemplate, WFElement } from '../types';

function el(
  type: string,
  x: number,
  y: number,
  overrides: Partial<WFElement> & { props?: Record<string, string | number | boolean | string[]> } = {}
): WFElement {
  const element = createComponent(type, x, y, overrides);
  if (!element) throw new Error(`Unknown component in template: ${type}`);
  return element;
}

function link(kind: 'board' | 'url', target: string): ElementLink {
  return { kind, target };
}

function withLinks(elements: WFElement[], targets: Record<string, string>): WFElement[] {
  return elements.map((element) =>
    element.link && targets[element.link.target] ? { ...element, link: { ...element.link, target: targets[element.link.target] } } : element
  );
}

const blankTemplate: ProjectTemplate = {
  id: 'blank',
  name: 'Blank canvas',
  description: 'One empty desktop board. Start from scratch.',
  create: () => createEmptyProject('Untitled Project')
};

const landingTemplate: ProjectTemplate = {
  id: 'saas-landing',
  name: 'SaaS landing page',
  description: 'Hero, social proof, features and footer on a 1440px desktop board.',
  create: () => {
    const elements = [
      el('navbar', 80, 28, { w: 1280, h: 64, text: 'Northstar', props: { items: 'Product\nSolutions\nPricing\nDocs', cta: 'Start free' } }),
      el('label', 80, 140, { w: 220, h: 28, text: 'NEW  ·  WIREFRAME TO PROTOTYPE', fontSize: 11, letterSpacing: 1.4, textColor: '#4f7cff', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('heading', 80, 180, {
        w: 640,
        h: 104,
        text: 'Design the product before you build it.',
        fontSize: 46,
        fontWeight: 700,
        fontFamily: FONT_SKETCH,
        lineHeight: 1.05
      }),
      el('paragraph', 80, 304, {
        w: 540,
        h: 84,
        text: 'Sketch real interfaces, link screens into a clickable flow, and hand off something everyone can understand. No design degree required.',
        fontSize: 17,
        lineHeight: 1.55
      }),
      el('button', 80, 416, { w: 176, h: 52, text: 'Create a project', fontSize: 15, fontWeight: 700 }),
      el('secondaryButton', 272, 416, { w: 152, h: 52, text: 'Watch the tour', fontSize: 15 }),
      el('rating', 80, 504, { w: 220, h: 28, props: { value: 5, max: 5, showValue: false } }),
      el('label', 80, 540, { w: 340, h: 24, text: 'Trusted by 4,000+ product teams', fontSize: 13, textColor: '#6b7078', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('browser', 748, 128, {
        w: 612,
        h: 420,
        text: 'app.northstar.design',
        props: { url: 'app.northstar.design/board' }
      }),
      el('panel', 784, 184, { w: 540, h: 328, fill: '#fbfbf9', props: {} }),
      el('sectionLabel', 812, 208, { w: 300, h: 28, text: 'Q3 product roadmap', fontSize: 16, fontWeight: 700 }),
      el('barChart', 812, 248, { w: 460, h: 180, props: { values: '32,48,26,64,52,76,44' } }),
      el('label', 812, 438, { w: 300, h: 20, text: 'Last updated 2 minutes ago', fontSize: 11, textColor: '#6b7078', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('hline', 80, 616, { w: 1280, strokeWidth: 1, stroke: '#d9d9d4' }),
      el('sectionLabel', 80, 656, { w: 480, h: 32, text: 'Everything you need to move faster', fontSize: 22, fontWeight: 700 }),
      el('card', 80, 712, { w: 392, h: 200, text: 'Sketch at speed', props: { lines: 3, showImage: true } }),
      el('card', 504, 712, { w: 392, h: 200, text: 'Link real flows', props: { lines: 3, showImage: true } }),
      el('card', 928, 712, { w: 392, h: 200, text: 'Share anywhere', props: { lines: 3, showImage: true } }),
      el('hline', 80, 952, { w: 1280, strokeWidth: 1, stroke: '#d9d9d4' }),
      el('label', 80, 972, { w: 300, h: 24, text: '© 2026 Northstar Labs', fontSize: 12, textColor: '#6b7078', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('linkbar', 1000, 968, { w: 360, h: 28, props: { items: 'Privacy\nTerms\nContact' } })
    ];
    const board = createBoard('Marketing home', { width: 1440, height: 1024, elements });
    return createEmptyProject('Northstar Landing', { boards: [board], startBoardId: board.id });
  }
};

const dashboardTemplate: ProjectTemplate = {
  id: 'dashboard',
  name: 'Analytics dashboard',
  description: 'Sidebar, metrics, charts and a data table in a ready-to-edit shell.',
  create: () => {
    const elements = [
      el('sidebarMenu', 0, 0, { w: 232, h: 900, text: 'Orbit', fill: '#232733', textColor: '#e9ebf2', stroke: '#232733', props: { items: 'Overview\nCustomers\nRevenue\nReports\nSettings' } }),
      el('topnav', 232, 0, { w: 1208, h: 64, fill: '#ffffff', props: { items: 'Overview\nActivity\nForecasts' } }),
      el('search', 948, 16, { w: 260, h: 34, props: { placeholder: 'Search customers…' } }),
      el('avatar', 1252, 14, { w: 36, h: 36 }),
      el('heading', 268, 92, { w: 320, h: 44, text: 'Overview', fontSize: 30, fontWeight: 700, fontFamily: FONT_SKETCH }),
      el('label', 268, 134, { w: 420, h: 24, text: 'Tuesday, 2 June · Live data', fontSize: 13, textColor: '#6b7078', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('secondaryButton', 1136, 96, { w: 132, h: 40, text: 'Export CSV', fontSize: 13 }),
      el('button', 1280, 96, { w: 140, h: 40, text: 'New report', fontSize: 13 }),
      el('statCard', 268, 176, { w: 264, h: 118, text: 'Active customers', props: { value: '12,483', delta: '+8.2%', up: true } }),
      el('statCard', 548, 176, { w: 264, h: 118, text: 'Monthly revenue', props: { value: '$84,210', delta: '+12.4%', up: true } }),
      el('statCard', 828, 176, { w: 264, h: 118, text: 'Churn rate', props: { value: '1.8%', delta: '-0.3%', up: false } }),
      el('statCard', 1108, 176, { w: 312, h: 118, text: 'Open tickets', props: { value: '36', delta: '+4', up: false } }),
      el('card', 268, 318, { w: 700, h: 312, text: '', fill: '#ffffff' }),
      el('sectionLabel', 292, 338, { w: 300, h: 26, text: 'Revenue this quarter', fontSize: 15, fontWeight: 700 }),
      el('dropdown', 820, 336, { w: 124, h: 32, text: 'Last 90 days', props: { value: 'Last 90 days' } }),
      el('lineChart', 292, 376, { w: 640, h: 228, props: { values: '24,38,30,52,46,68,60,82' } }),
      el('card', 992, 318, { w: 448, h: 312, text: '', fill: '#ffffff' }),
      el('sectionLabel', 1016, 338, { w: 300, h: 26, text: 'Acquisition channels', fontSize: 15, fontWeight: 700 }),
      el('pieChart', 1016, 376, { w: 400, h: 230, props: { values: '45,30,25', labels: 'Direct\nSearch\nSocial' } }),
      el('card', 268, 654, { w: 700, h: 300, text: '', fill: '#ffffff' }),
      el('sectionLabel', 292, 674, { w: 360, h: 26, text: 'Recent customers', fontSize: 15, fontWeight: 700 }),
      el('table', 292, 710, { w: 650, h: 220, props: { headers: 'Customer,Plan,Status,MRR', rows: 5, columns: 4 } }),
      el('card', 992, 654, { w: 448, h: 300, text: '', fill: '#ffffff' }),
      el('sectionLabel', 1016, 674, { w: 300, h: 26, text: 'Team activity', fontSize: 15, fontWeight: 700 }),
      el('timeline', 1016, 710, { w: 400, h: 220, props: { items: 'Maya closed a deal\nInvoice #1042 paid\nNew signup from Berlin\nReport shared with team' } })
    ];
    const board = createBoard('Dashboard', { width: 1440, height: 980, background: '#f4f4ef', elements });
    return createEmptyProject('Orbit Dashboard', { boards: [board], startBoardId: board.id });
  }
};

const mobileTemplate: ProjectTemplate = {
  id: 'mobile-app',
  name: 'Mobile app flow',
  description: 'Three linked phone screens with a working tap-through prototype.',
  create: () => {
    const home = createBoard('Home', { width: 390, height: 844, background: '#ffffff' });
    const search = createBoard('Search', { width: 390, height: 844, background: '#ffffff' });
    const profile = createBoard('Profile', { width: 390, height: 844, background: '#ffffff' });

    home.elements = [
      el('phoneStatus', 0, 0, { w: 390, h: 44 }),
      el('mobileHeader', 0, 44, { w: 390, h: 76, text: 'Discover', props: { title: 'Discover' } }),
      el('search', 20, 134, { w: 350, h: 42, props: { placeholder: 'Search places, people…' } }),
      el('sectionLabel', 20, 194, { w: 220, h: 26, text: 'Near you', fontSize: 17, fontWeight: 700 }),
      el('mobileCard', 20, 230, { w: 350, h: 158, text: 'Riverside Coffee', link: link('board', 'SEARCH'), props: {} }),
      el('mobileCard', 20, 402, { w: 350, h: 158, text: 'North Loop Studio', link: link('board', 'PROFILE'), props: {} }),
      el('sectionLabel', 20, 584, { w: 260, h: 26, text: 'Recommended', fontSize: 17, fontWeight: 700 }),
      el('mobileListItem', 20, 620, { w: 350, h: 64, text: 'Weekend market', props: {} }),
      el('mobileListItem', 20, 690, { w: 350, h: 64, text: 'Sunset trail', props: {} }),
      el('tabbar', 0, 764, { w: 390, h: 80, props: { items: 'Home\nSearch\nSaved\nProfile', selected: 0 } })
    ];
    search.elements = [
      el('phoneStatus', 0, 0, { w: 390, h: 44 }),
      el('mobileHeader', 0, 44, { w: 390, h: 76, text: 'Search', props: { title: 'Search' } }),
      el('search', 20, 132, { w: 350, h: 42, props: { placeholder: 'Try “coffee”' } }),
      el('segmentedControl', 20, 190, { w: 350, h: 36, props: { count: 3, selected: 1 } }),
      el('list', 0, 244, { w: 390, h: 420, props: { items: 'Riverside Coffee\nNorth Loop Studio\nCedar & Stone\nAtlas Books\nSunday Market\nHarbor Kitchen', rows: 6, showAvatar: true } }),
      el('button', 20, 700, { w: 350, h: 48, text: 'Back to discover', link: link('board', 'HOME') }),
      el('tabbar', 0, 764, { w: 390, h: 80, props: { items: 'Home\nSearch\nSaved\nProfile', selected: 1 } })
    ];
    profile.elements = [
      el('phoneStatus', 0, 0, { w: 390, h: 44 }),
      el('mobileHeader', 0, 44, { w: 390, h: 76, text: 'Profile', props: { title: 'Profile' } }),
      el('avatar', 147, 136, { w: 96, h: 96 }),
      el('heading', 20, 248, { w: 350, h: 38, text: 'Alex Morgan', fontSize: 24, fontWeight: 700, textAlign: 'center' }),
      el('label', 20, 288, { w: 350, h: 22, text: 'Product designer · Berlin', fontSize: 13, textColor: '#6b7078', textAlign: 'center', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('buttonBar', 65, 330, { w: 260, h: 44, props: { count: 2 } }),
      el('panel', 20, 398, { w: 350, h: 240 }),
      el('menu', 20, 398, { w: 350, h: 240, props: { items: 'Saved places\nTrips\nPayment methods\nNotifications\nHelp & support' } }),
      el('secondaryButton', 20, 664, { w: 350, h: 46, text: 'Back to home', link: link('board', 'HOME') }),
      el('tabbar', 0, 764, { w: 390, h: 80, props: { items: 'Home\nSearch\nSaved\nProfile', selected: 3 } })
    ];

    const ids = { HOME: home.id, SEARCH: search.id, PROFILE: profile.id };
    home.elements = withLinks(home.elements, ids);
    search.elements = withLinks(search.elements, ids);
    profile.elements = withLinks(profile.elements, ids);

    return createEmptyProject('Roam Mobile', { boards: [home, search, profile], startBoardId: home.id });
  }
};

const commerceTemplate: ProjectTemplate = {
  id: 'product-page',
  name: 'E-commerce product',
  description: 'A product detail page with gallery, buying controls and recommendations.',
  create: () => {
    const elements = [
      el('navbar', 72, 24, { w: 1296, h: 64, text: 'FORM & FIELD', props: { items: 'Shop\nCollections\nJournal\nAbout', cta: 'Bag (2)' } }),
      el('breadcrumbs', 72, 112, { w: 420, h: 26, props: { items: 'Home / Seating / Aero Chair' } }),
      el('gallery', 72, 164, { w: 660, h: 560 }),
      el('label', 780, 164, { w: 300, h: 24, text: 'SEATING  ·  NEW', fontSize: 11, letterSpacing: 1.3, textColor: '#6b7078', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('heading', 780, 200, { w: 560, h: 52, text: 'Aero Lounge Chair', fontSize: 38, fontWeight: 700, fontFamily: FONT_SKETCH }),
      el('rating', 780, 268, { w: 240, h: 26, props: { value: 4, max: 5, showValue: true } }),
      el('heading', 780, 318, { w: 300, h: 42, text: '$349', fontSize: 30, fontWeight: 700 }),
      el('paragraph', 780, 372, { w: 540, h: 76, text: 'A low-slung lounge chair in solid oak and woven wool. Built for long conversations and longer afternoons.', fontSize: 15, lineHeight: 1.55 }),
      el('label', 780, 468, { w: 160, h: 24, text: 'Finish', fontSize: 13, fontWeight: 700, fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('segmentedControl', 780, 496, { w: 300, h: 38, props: { count: 3, selected: 0 } }),
      el('label', 780, 556, { w: 160, h: 24, text: 'Quantity', fontSize: 13, fontWeight: 700, fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('numberInput', 780, 584, { w: 110, h: 42, props: { value: 1 } }),
      el('button', 910, 584, { w: 300, h: 42, text: 'Add to bag', fontSize: 14, fontWeight: 700 }),
      el('secondaryButton', 780, 640, { w: 430, h: 42, text: 'Save for later', fontSize: 14 }),
      el('accordion', 780, 712, { w: 560, h: 170, props: { items: 'Details & dimensions\nShipping & returns\nCare guide', expanded: 0 } }),
      el('hline', 72, 788, { w: 1296, strokeWidth: 1, stroke: '#d9d9d4' }),
      el('sectionLabel', 72, 824, { w: 420, h: 30, text: 'Pairs well with', fontSize: 20, fontWeight: 700 }),
      el('card', 72, 870, { w: 400, h: 220, text: 'Aster Side Table', props: { lines: 2, showImage: true } }),
      el('card', 508, 870, { w: 400, h: 220, text: 'Wool Throw', props: { lines: 2, showImage: true } }),
      el('card', 944, 870, { w: 424, h: 220, text: 'Halo Floor Lamp', props: { lines: 2, showImage: true } }),
      el('hline', 72, 1128, { w: 1296, strokeWidth: 1, stroke: '#d9d9d4' }),
      el('label', 72, 1146, { w: 320, h: 24, text: '© 2026 Form & Field', fontSize: 12, textColor: '#6b7078', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 })
    ];
    const board = createBoard('Product detail', { width: 1440, height: 1200, background: '#faf9f6', elements });
    return createEmptyProject('Form & Field Product', { boards: [board], startBoardId: board.id });
  }
};

const flowTemplate: ProjectTemplate = {
  id: 'prototype-flow',
  name: 'Clickable prototype',
  description: 'A three-screen onboarding flow wired with hotspots you can preview immediately.',
  create: () => {
    const welcome = createBoard('Welcome', { width: 1200, height: 820, background: '#fbfbf7' });
    const details = createBoard('Your details', { width: 1200, height: 820, background: '#fbfbf7' });
    const success = createBoard('All set', { width: 1200, height: 820, background: '#fbfbf7' });

    welcome.elements = [
      el('browser', 220, 64, { w: 760, h: 692, props: { url: 'app.acme.co/welcome' } }),
      el('label', 300, 152, { w: 260, h: 24, text: 'ACME STUDIO', fontSize: 11, letterSpacing: 1.6, textColor: '#4f7cff', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('heading', 300, 192, { w: 560, h: 112, text: 'Let’s build your first workspace.', fontSize: 40, fontWeight: 700, fontFamily: FONT_SKETCH, lineHeight: 1.08 }),
      el('paragraph', 300, 322, { w: 520, h: 66, text: 'Three quick questions, one tailored setup. You can change everything later.', fontSize: 16, lineHeight: 1.55 }),
      el('stepper', 300, 418, { w: 520, h: 64, props: { steps: 'Welcome\nDetails\nDone', current: 0 } }),
      el('button', 300, 532, { w: 200, h: 50, text: 'Get started', fontSize: 15, fontWeight: 700, link: link('board', 'DETAILS') }),
      el('label', 300, 604, { w: 300, h: 24, text: 'Takes about 90 seconds', fontSize: 12, textColor: '#6b7078', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 })
    ];

    details.elements = [
      el('browser', 220, 64, { w: 760, h: 692, props: { url: 'app.acme.co/setup' } }),
      el('stepper', 300, 130, { w: 600, h: 64, props: { steps: 'Welcome\nDetails\nDone', current: 1 } }),
      el('heading', 300, 218, { w: 560, h: 48, text: 'Tell us about your team', fontSize: 30, fontWeight: 700, fontFamily: FONT_SKETCH }),
      el('label', 300, 286, { w: 160, h: 24, text: 'Workspace name', fontSize: 13, fontWeight: 700, fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('input', 300, 314, { w: 560, h: 44, props: { placeholder: 'Acme Studio', value: '' } }),
      el('label', 300, 378, { w: 200, h: 24, text: 'Team size', fontSize: 13, fontWeight: 700, fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('radiogroup', 300, 406, { w: 560, h: 96, props: { options: 'Just me\n2–10 people\n11–50 people', selected: 1 } }),
      el('label', 300, 520, { w: 240, h: 24, text: 'What are you building?', fontSize: 13, fontWeight: 700, fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('dropdown', 300, 548, { w: 560, h: 44, props: { value: 'A digital product' } }),
      el('secondaryButton', 300, 628, { w: 140, h: 46, text: 'Back', fontSize: 14, link: link('board', 'WELCOME') }),
      el('button', 660, 628, { w: 200, h: 46, text: 'Create workspace', fontSize: 14, fontWeight: 700, link: link('board', 'SUCCESS') })
    ];

    success.elements = [
      el('browser', 220, 64, { w: 760, h: 692, props: { url: 'app.acme.co/ready' } }),
      el('stepper', 300, 130, { w: 600, h: 64, props: { steps: 'Welcome\nDetails\nDone', current: 2 } }),
      el('ellipse', 416, 230, { w: 88, h: 88, fill: NOTE_GREEN, stroke: '#57a773', strokeWidth: 2 }),
      el('icon', 438, 252, { w: 44, h: 44, props: { icon: 'check', strokeWeight: 2.4 } }),
      el('heading', 300, 348, { w: 600, h: 50, text: 'You’re all set.', fontSize: 36, fontWeight: 700, fontFamily: FONT_SKETCH, textAlign: 'center' }),
      el('paragraph', 330, 414, { w: 540, h: 60, text: 'Acme Studio is ready. Invite your team or jump straight into the first project.', fontSize: 16, textAlign: 'center', lineHeight: 1.55 }),
      el('button', 380, 520, { w: 200, h: 50, text: 'Open workspace', fontSize: 15, fontWeight: 700, link: link('board', 'WELCOME') }),
      el('label', 380, 586, { w: 200, h: 24, text: 'Replay prototype', fontSize: 12, textColor: '#4f7cff', textAlign: 'center', fill: 'transparent', stroke: 'transparent', strokeWidth: 0, link: link('board', 'WELCOME') })
    ];

    const ids = { WELCOME: welcome.id, DETAILS: details.id, SUCCESS: success.id };
    welcome.elements = withLinks(welcome.elements, ids);
    details.elements = withLinks(details.elements, ids);
    success.elements = withLinks(success.elements, ids);

    return createEmptyProject('Acme Onboarding Flow', { boards: [welcome, details, success], startBoardId: welcome.id });
  }
};

const brainstormTemplate: ProjectTemplate = {
  id: 'brainstorm',
  name: 'Brainstorm wall',
  description: 'Sticky notes, callouts and a loose canvas for early thinking.',
  create: () => {
    const elements = [
      el('heading', 80, 64, { w: 620, h: 52, text: 'Onboarding ideas', fontSize: 38, fontWeight: 700, fontFamily: FONT_SKETCH }),
      el('label', 80, 122, { w: 500, h: 24, text: 'Workshop · Tuesday · 10:00', fontSize: 13, textColor: '#6b7078', fill: 'transparent', stroke: 'transparent', strokeWidth: 0 }),
      el('sticky', 80, 200, { w: 250, h: 210, fill: STICKY_YELLOW, text: 'Skip the tour\n\nLet people explore a live sample instead of slides.' }),
      el('sticky', 366, 200, { w: 250, h: 210, fill: NOTE_BLUE, text: 'One question per screen\n\nReduce the setup form to the three decisions that matter.' }),
      el('sticky', 652, 200, { w: 250, h: 210, fill: NOTE_GREEN, text: 'Show progress\n\nTiny checklist on the dashboard for the first week.' }),
      el('sticky', 938, 200, { w: 250, h: 210, fill: '#fce7f3', text: 'Personal invite\n\nFounder welcome video, 40 seconds max.' }),
      el('speech', 80, 470, { w: 380, h: 150, text: 'What would make setup feel worth it?' }),
      el('thought', 500, 470, { w: 380, h: 150, text: 'Maybe the first project should create itself…' }),
      el('callout', 80, 670, { w: 520, h: 110, text: 'Parking lot: pricing, permissions, import from spreadsheets.' }),
      el('sectionLabel', 940, 480, { w: 300, h: 28, text: 'Vote next', fontSize: 18, fontWeight: 700 }),
      el('bulletList', 940, 520, { w: 380, h: 150, props: { items: 'Live sample over tour\nFewer setup questions\nProgress checklist', bullet: 'dot' } }),
      el('annotation', 940, 700, { w: 380, h: 70, text: 'Decide by Friday, then sketch the top two.' })
    ];
    const board = createBoard('Ideas wall', { width: 1440, height: 900, background: '#f6f4ec', elements });
    return createEmptyProject('Onboarding Brainstorm', { boards: [board], startBoardId: board.id });
  }
};

export const TEMPLATES: ProjectTemplate[] = [
  blankTemplate,
  flowTemplate,
  mobileTemplate,
  landingTemplate,
  dashboardTemplate,
  commerceTemplate,
  brainstormTemplate
];

export function templateById(id: string): ProjectTemplate | undefined {
  return TEMPLATES.find((template) => template.id === id);
}

export function createFromTemplate(id: string): Project {
  const template = templateById(id) ?? TEMPLATES[0];
  return template.create();
}

export { blankTemplate };
