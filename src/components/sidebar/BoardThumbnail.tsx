import { BoardSvg } from '../board/BoardSvg';
import type { Board, Project } from '../../types';

export function BoardThumbnail({
  project,
  board,
  className = ''
}: {
  project: Project;
  board: Board;
  className?: string;
}) {
  return (
    <div className={`board-thumb-frame ${className}`}>
      <BoardSvg board={board} project={project} title={board.name} />
    </div>
  );
}
