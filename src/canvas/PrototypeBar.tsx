import { ArrowLeft, ArrowRight, RotateCcw, X } from 'lucide-react';
import { canGoBack, canGoForward } from '../lib/prototype';
import { useEditorStore } from '../stores/editor';

export function PrototypeBar() {
  const project = useEditorStore((state) => state.project);
  const boardId = useEditorStore((state) => state.boardId);
  const prototype = useEditorStore((state) => state.prototype);
  const back = useEditorStore((state) => state.prototypeBack);
  const forward = useEditorStore((state) => state.prototypeForward);
  const goTo = useEditorStore((state) => state.prototypeGoTo);
  const stop = useEditorStore((state) => state.stopPrototype);
  const board = project.boards.find((item) => item.id === boardId) ?? null;
  const backEnabled = canGoBack(prototype);
  const forwardEnabled = canGoForward(prototype);

  return (
    <div className="prototype-bar" onPointerDown={(event) => event.stopPropagation()}>
      <div className="prototype-bar-title">
        <span className="prototype-dot" />
        Prototype
        <span className="prototype-board-name">{board?.name ?? 'Missing board'}</span>
      </div>
      <div className="prototype-bar-actions">
        <button type="button" onClick={back} disabled={!backEnabled} title="Back" aria-label="Back">
          <ArrowLeft size={15} />
        </button>
        <button type="button" onClick={forward} disabled={!forwardEnabled} title="Forward" aria-label="Forward">
          <ArrowRight size={15} />
        </button>
        <button
          type="button"
          onClick={() => {
            if (prototype.startBoardId) goTo(prototype.startBoardId);
          }}
          title="Restart"
          aria-label="Restart prototype"
        >
          <RotateCcw size={15} />
        </button>
        <span className="prototype-divider" />
        <button type="button" className="prototype-exit" onClick={stop} title="Exit prototype (Esc)" aria-label="Exit prototype">
          <X size={15} />
          Exit
        </button>
      </div>
    </div>
  );
}
