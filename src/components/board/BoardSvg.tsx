import { useId, type ReactNode } from 'react';
import type { Board, Project, WFElement } from '../../types';
import { COMPONENT_MAP } from '../wireframe/registry';

export interface BoardSvgProps {
  board: Board;
  project: Project;
  background?: boolean;
  className?: string;
  title?: string;
  hiddenTextId?: string | null;
}

function childIdsOf(element: WFElement): string[] {
  const value = element.props.childIds;
  return Array.isArray(value) ? value : [];
}

function mapFor(board: Board): Map<string, WFElement> {
  return new Map(board.elements.map((element) => [element.id, element]));
}

export function BoardSvg({ board, project, background = true, className, title, hiddenTextId }: BoardSvgProps) {
  const reactId = useId();
  const prefix = `b${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const renderElement = (element: WFElement, siblings: Map<string, WFElement>): ReactNode => {
    if (element.hidden) return null;
    if (element.type === 'group') {
      const children = childIdsOf(element)
        .map((id) => siblings.get(id))
        .filter((child): child is WFElement => Boolean(child));
      return (
        <g
          key={element.id}
          opacity={element.opacity}
          transform={
            element.rotation
              ? `rotate(${element.rotation} ${element.x + element.w / 2} ${element.y + element.h / 2})`
              : undefined
          }
        >
          {children.map((child) => renderElement(child, siblings))}
        </g>
      );
    }
    if (element.type === 'symbol') {
      const symbol = project.symbols.find((item) => item.id === String(element.props.symbolId ?? ''));
      const source = symbol ? project.boards.find((item) => item.id === symbol.boardId) : null;
      if (!symbol || !source) {
        return (
          <g key={element.id} transform={`translate(${element.x} ${element.y})`}>
            <rect
              width={element.w}
              height={element.h}
              fill="none"
              stroke="#4f7cff"
              strokeDasharray="6 4"
              strokeWidth={1}
            />
          </g>
        );
      }
      const clipId = `${prefix}-sym-${element.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
      const sx = element.w / Math.max(1, symbol.width);
      const sy = element.h / Math.max(1, symbol.height);
      const sourceMap = mapFor(source);
      return (
        <g
          key={element.id}
          opacity={element.opacity}
          transform={`translate(${element.x} ${element.y}) rotate(${element.rotation} ${element.w / 2} ${element.h / 2})`}
        >
          <defs>
            <clipPath id={clipId}>
              <rect width={symbol.width} height={symbol.height} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`} transform={`scale(${sx} ${sy})`}>
            {source.elements
              .filter((child) => !child.parentId)
              .map((child) => renderElement(child, sourceMap))}
          </g>
        </g>
      );
    }
    const definition = COMPONENT_MAP.get(element.type);
    if (!definition) return null;
    const display = element.id === hiddenTextId ? { ...element, textColor: 'transparent' } : element;
    return (
      <g
        key={element.id}
        opacity={element.opacity}
        transform={`translate(${element.x} ${element.y})${
          element.rotation ? ` rotate(${element.rotation} ${element.w / 2} ${element.h / 2})` : ''
        }`}
      >
        {definition.render(display, { boardId: board.id, project })}
      </g>
    );
  };

  const roots = board.elements.filter((element) => !element.parentId && !element.hidden);
  const rootMap = mapFor(board);

  return (
    <svg
      className={className}
      viewBox={`0 0 ${board.width} ${board.height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title ?? board.name}
      preserveAspectRatio="xMidYMid meet"
    >
      {background ? (
        <rect x={0} y={0} width={board.width} height={board.height} fill={board.background || '#ffffff'} />
      ) : null}
      {roots.map((element) => renderElement(element, rootMap))}
    </svg>
  );
}
