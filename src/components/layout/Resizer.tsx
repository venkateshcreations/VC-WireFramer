import { useCallback } from 'react';

interface Props {
  side: 'left' | 'right';
  width: number;
  onChange: (width: number) => void;
}

export function Resizer({ side, width, onChange }: Props) {
  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      const startX = event.clientX;
      const startWidth = width;
      const target = event.currentTarget;
      target.setPointerCapture(event.pointerId);
      const move = (moveEvent: PointerEvent) => {
        const delta = moveEvent.clientX - startX;
        onChange(side === 'left' ? startWidth + delta : startWidth - delta);
      };
      const up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    },
    [onChange, side, width]
  );

  return (
    <div
      className={`panel-resizer panel-resizer-${side}`}
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${side} panel`}
      onPointerDown={onPointerDown}
    />
  );
}
