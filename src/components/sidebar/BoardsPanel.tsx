import { useMemo, useState } from 'react';
import { Copy, GripVertical, Plus, Settings2, Star, Trash2 } from 'lucide-react';
import { useEditorStore } from '../../stores/editor';
import { useUiStore } from '../../stores/ui';
import { BoardThumbnail } from './BoardThumbnail';

export function BoardsPanel() {
  const project = useEditorStore((state) => state.project);
  const boardId = useEditorStore((state) => state.boardId);
  const [dragId, setDragId] = useState<string | null>(null);
  const confirm = useUiStore((state) => state.requestConfirm);

  const groups = useMemo(() => {
    const visible = project.boards.filter((board) => !board.hidden);
    const map = new Map<string, typeof visible>();
    for (const board of visible) {
      const key = board.group?.trim() || 'Boards';
      const list = map.get(key) ?? [];
      list.push(board);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [project.boards]);

  const addBoard = () => {
    const editor = useEditorStore.getState();
    const id = editor.addBoard();
    if (id) useUiStore.getState().openDialog('boardSettings');
  };

  const removeBoard = (id: string, name: string) => {
    if (project.boards.filter((board) => !board.hidden).length <= 1) {
      useUiStore.getState().pushToast('A project needs at least one board.', 'error');
      return;
    }
    confirm({
      title: 'Delete board?',
      message: `“${name}” and everything on it will be removed. You can undo this with Ctrl+Z.`,
      confirmLabel: 'Delete board',
      danger: true,
      action: () => useEditorStore.getState().deleteBoard(id)
    });
  };

  return (
    <div className="sidebar-panel boards-panel">
      <div className="sidebar-panel-head">
        <div>
          <h3>Boards</h3>
          <p>{project.boards.filter((board) => !board.hidden).length} screens in this project</p>
        </div>
        <button type="button" className="button tiny primary" onClick={addBoard} title="Add board">
          <Plus size={13} /> Add
        </button>
      </div>
      <div className="sidebar-scroll">
        {groups.map(([group, boards]) => (
          <section key={group} className="board-group">
            <div className="board-group-title">{group}</div>
            <div className="board-list">
              {boards.map((board) => {
                const active = board.id === boardId;
                const isStart = board.id === project.startBoardId;
                return (
                  <div
                    key={board.id}
                    className={`board-card${active ? ' active' : ''}${dragId === board.id ? ' dragging' : ''}`}
                    draggable
                    onDragStart={(event) => {
                      setDragId(board.id);
                      event.dataTransfer.setData('application/x-vcwf-board', board.id);
                      event.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragEnd={() => setDragId(null)}
                    onDragOver={(event) => {
                      if (event.dataTransfer.types.includes('application/x-vcwf-board')) {
                        event.preventDefault();
                        event.dataTransfer.dropEffect = 'move';
                      }
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      const from = event.dataTransfer.getData('application/x-vcwf-board');
                      setDragId(null);
                      if (from && from !== board.id) useEditorStore.getState().reorderBoards(from, board.id);
                    }}
                    onClick={() => useEditorStore.getState().setBoard(board.id)}
                  >
                    <div className="board-card-thumb">
                      <BoardThumbnail project={project} board={board} />
                      {isStart ? (
                        <span className="board-start-badge" title="Prototype start board">
                          <Star size={10} /> Start
                        </span>
                      ) : null}
                    </div>
                    <div className="board-card-meta">
                      <div className="board-card-name">
                        <GripVertical size={12} className="board-grip" />
                        <span>{board.name}</span>
                      </div>
                      <small>{Math.round(board.width)} × {Math.round(board.height)}</small>
                    </div>
                    <div className="board-card-actions" onClick={(event) => event.stopPropagation()}>
                      <button
                        type="button"
                        title="Set as prototype start"
                        className={`icon-button${isStart ? ' active' : ''}`}
                        onClick={() => useEditorStore.getState().setStartBoard(board.id)}
                      >
                        <Star size={12} />
                      </button>
                      <button
                        type="button"
                        title="Board settings"
                        className="icon-button"
                        onClick={() => {
                          useEditorStore.getState().setBoard(board.id);
                          useUiStore.getState().openDialog('boardSettings');
                        }}
                      >
                        <Settings2 size={12} />
                      </button>
                      <button
                        type="button"
                        title="Duplicate board"
                        className="icon-button"
                        onClick={() => useEditorStore.getState().duplicateBoard(board.id)}
                      >
                        <Copy size={12} />
                      </button>
                      <button
                        type="button"
                        title="Delete board"
                        className="icon-button danger"
                        onClick={() => removeBoard(board.id, board.name)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
