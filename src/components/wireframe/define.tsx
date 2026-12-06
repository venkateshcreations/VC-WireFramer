import type {
  ComponentCategory,
  ComponentDefinition,
  ComponentField,
  ElementType,
  PropValue,
  WFElement
} from '../../types';
import { createBaseElement } from '../../lib/element';

export interface DefineOptions {
  type: ElementType;
  name: string;
  category: ComponentCategory;
  w: number;
  h: number;
  supportsText?: boolean;
  keywords?: string[];
  description?: string;
  defaults?: Partial<WFElement>;
  props?: Record<string, PropValue>;
  fields?: ComponentField[];
  render: ComponentDefinition['render'];
}

export function defineComponent(options: DefineOptions): ComponentDefinition {
  const {
    type,
    name,
    category,
    w,
    h,
    supportsText = false,
    keywords = [],
    description,
    defaults,
    props = {},
    fields = [],
    render
  } = options;
  const create = (x: number, y: number, overrides: Partial<WFElement> = {}) => {
    const { props: overrideProps, ...styleOverrides } = overrides;
    return createBaseElement(type, x, y, {
      name,
      w,
      h,
      ...defaults,
      ...styleOverrides,
      props: { ...props, ...(overrideProps ?? {}) }
    });
  };
  return {
    type,
    name,
    category,
    keywords,
    width: w,
    height: h,
    description,
    supportsText,
    fields,
    create,
    render
  };
}
