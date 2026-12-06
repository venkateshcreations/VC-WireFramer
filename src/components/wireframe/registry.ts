import type {
  ComponentCategory,
  ComponentDefinition,
  ElementType,
  WFElement
} from '../../types';
import { ICON_OPTIONS } from './common';
import { basicDefinitions } from './basic';
import { controlsDefinitions } from './controls';
import { navigationDefinitions } from './navigation';
import { layoutDefinitions } from './layout';
import { dataDefinitions } from './data';
import { mediaDefinitions } from './media';
import { mobileDefinitions } from './mobile';

const RAW_DEFINITIONS: ComponentDefinition[] = [
  ...basicDefinitions,
  ...controlsDefinitions,
  ...navigationDefinitions,
  ...layoutDefinitions,
  ...dataDefinitions,
  ...mediaDefinitions,
  ...mobileDefinitions
];

function withFieldOptions(definition: ComponentDefinition): ComponentDefinition {
  const needsIconOptions = definition.fields.some((field) => field.key === 'icon');
  if (!needsIconOptions) return definition;
  return {
    ...definition,
    fields: definition.fields.map((field) =>
      field.key === 'icon' ? { ...field, kind: 'select', options: ICON_OPTIONS } : field
    )
  };
}

export const COMPONENT_DEFS: ComponentDefinition[] = RAW_DEFINITIONS.map(withFieldOptions);

export const COMPONENT_MAP: Map<ElementType, ComponentDefinition> = new Map(
  COMPONENT_DEFS.map((definition) => [definition.type, definition])
);

export const CATEGORY_ORDER: ComponentCategory[] = [
  'Basic',
  'Navigation',
  'Forms',
  'Buttons',
  'Layout',
  'Data',
  'Media',
  'Mobile',
  'Markup',
  'Symbols'
];

export function getDefinition(type: ElementType | string): ComponentDefinition | undefined {
  return COMPONENT_MAP.get(type as ElementType);
}

export function requireDefinition(type: ElementType | string): ComponentDefinition {
  const definition = getDefinition(type);
  if (!definition) throw new Error(`Unknown component type: ${type}`);
  return definition;
}

export function createComponent(
  type: ElementType | string,
  x: number,
  y: number,
  overrides: Partial<WFElement> = {}
): WFElement | null {
  const definition = getDefinition(type);
  if (!definition) return null;
  return definition.create(x, y, overrides);
}

export function definitionsByCategory(): { category: ComponentCategory; definitions: ComponentDefinition[] }[] {
  return CATEGORY_ORDER.map((category) => ({
    category,
    definitions: COMPONENT_DEFS.filter((definition) => definition.category === category)
  })).filter((group) => group.definitions.length > 0);
}

export function searchComponents(query: string, category?: ComponentCategory | 'All'): ComponentDefinition[] {
  const normalized = query.trim().toLowerCase();
  return COMPONENT_DEFS.filter((definition) => {
    if (category && category !== 'All' && definition.category !== category) return false;
    if (!normalized) return true;
    if (definition.name.toLowerCase().includes(normalized)) return true;
    if (definition.category.toLowerCase().includes(normalized)) return true;
    if (definition.description?.toLowerCase().includes(normalized)) return true;
    return definition.keywords.some((keyword) => keyword.toLowerCase().includes(normalized));
  });
}
