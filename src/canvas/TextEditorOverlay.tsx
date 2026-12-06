import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '../stores/editor';
import type { Board, Point, WFElement } from '../types';

interface Props {
  element: WFElement;
  board: Board;
  zoom: number;
  pan: Point;
  viewportSize: { width: number; height: number };
}

const CONTROL_TYPES = new Set([
  'button',
  'secondaryButton',
  'submit',
  'loadingButton',
  'input',
  'password',
  'search',
  'textarea',
  'dropdown',
  'multiselect',
  'datepicker',
  'timepicker',
  'numberInput',
  'sticky',
  'callout',
  'speech',
  'thought',
  'browser',
  'card',
  'navbar',
  'tabbar',
  'topnav',
  'sidebarMenu',
  'statCard'
]);

const CENTERED_TYPES = new Set([
  'button',
  'secondaryButton',
  'submit',
  'loadingButton',
  'tabbar',
  'navbar'
]);

export function TextEditorOverlay({ element, board, zoom, pan, viewportSize }: Props) {
  const [value, setValue] = useState(element.text);
  const areaRef = useRef<HTMLTextAreaElement | null>(null);
  const dirtyRef = useRef(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    useEditorStore.getState().beginEdit();
    const node = areaRef.current;
    if (node) {
      node.focus();
      node.select();
    }
    const onWheel = (event: WheelEvent) => event.stopPropagation();
    node?.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      node?.removeEventListener('wheel', onWheel);
      if (!finishedRef.current) {
        useEditorStore.getState().endEdit();
        useEditorStore.getState().setEditing(null);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    useEditorStore.getState().endEdit();
    useEditorStore.getState().setEditing(null);
  };

  const cancel = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    useEditorStore.getState().cancelEdit();
    useEditorStore.getState().setEditing(null);
  };

  const pageLeft = viewportSize.width / 2 + pan.x - (board.width * zoom) / 2;
  const pageTop = viewportSize.height / 2 + pan.y - (board.height * zoom) / 2;
  const left = pageLeft + element.x * zoom;
  const top = pageTop + element.y * zoom;
  const width = Math.max(24, element.w * zoom);
  const height = Math.max(18, element.h * zoom);
  const fontSize = Math.max(7, element.fontSize * zoom);
  const controlLike = CONTROL_TYPES.has(element.type);
  const centered = CENTERED_TYPES.has(element.type) || element.textAlign === 'center';
  const horizontalPadding = controlLike ? Math.min(14, element.w * 0.08) * zoom : 0;
  const verticalPadding = controlLike
    ? Math.max(0, (height - fontSize * element.lineHeight) / 2)
    : 0;

  return (
    <div
      className="text-editor-overlay"
      style={{ left, top, width, height }}
      onPointerDown={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
    >
      <textarea
        ref={areaRef}
        value={value}
        spellCheck={false}
        aria-label={`Edit text of ${element.name}`}
        style={{
          width,
          height,
          paddingTop: verticalPadding,
          paddingBottom: 0,
          paddingLeft: centered ? horizontalPadding : horizontalPadding,
          paddingRight: horizontalPadding,
          fontFamily: element.fontFamily,
          fontSize,
          fontWeight: element.fontWeight,
          fontStyle: element.fontStyle,
          lineHeight: element.lineHeight,
          letterSpacing: element.letterSpacing * zoom,
          color: element.textColor,
          textAlign: centered ? 'center' : element.textAlign,
          background: controlLike ? element.fill : board.background
        }}
        onChange={(event) => {
          const next = event.target.value;
          setValue(next);
          dirtyRef.current = true;
          useEditorStore.getState().updateElement(element.id, { text: next }, false);
        }}
        onBlur={finish}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            cancel();
            return;
          }
          if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            finish();
          }
        }}
      />
    </div>
  );
}
