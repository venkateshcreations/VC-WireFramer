import { useMemo } from 'react';
import { ArrowRight, ExternalLink, Flag, TriangleAlert } from 'lucide-react';
import { useEditorStore } from '../../stores/editor';
import { buildFlow, missingFlowTargets } from '../../lib/prototype';
import { BoardThumbnail } from '../sidebar/BoardThumbnail';
import { Modal } from '../ui/Modal';

const CARD_W = 232;
const CARD_H = 198;
const GAP_X = 76;
const GAP_Y = 104;
const PAD = 20;
const COLS = 3;

export function FlowDialog({ onClose }: { onClose: () => void }) {
  const project = useEditorStore((state) => state.project);
  const nodes = useMemo(() => buildFlow(project), [project]);
  const missing = useMemo(() => missingFlowTargets(project), [project]);
  const columns = Math.max(1, Math.min(COLS, nodes.length));
  const rows = Math.max(1, Math.ceil(nodes.length / COLS));
  const width = Math.max(760, PAD * 2 + columns * CARD_W + (columns - 1) * GAP_X);
  const height = PAD * 2 + rows * CARD_H + (rows - 1) * GAP_Y;
  const positions = new Map(
    nodes.map((node, index) => [
      node.board.id,
      {
        x: PAD + (index % COLS) * (CARD_W + GAP_X),
        y: PAD + Math.floor(index / COLS) * (CARD_H + GAP_Y)
      }
    ])
  );
  const totalLinks = nodes.reduce((sum, node) => sum + node.links.length, 0);
  const externalLinks = nodes.reduce((sum, node) => sum + node.links.filter((link) => link.external).length, 0);

  return (
    <Modal
      title="Prototype flow"
      subtitle={`${nodes.length} board${nodes.length === 1 ? '' : 's'} · ${totalLinks} link${totalLinks === 1 ? '' : 's'}${externalLinks ? ` · ${externalLinks} external` : ''}`}
      size="xl"
      className="flow-modal"
      onClose={onClose}
      footer={
        <>
          <span className="flow-legend">
            <span className="flow-legend-line" /> Board link
            <ExternalLink size={12} /> External URL
          </span>
          <button type="button" className="button secondary" onClick={onClose}>
            Close
          </button>
        </>
      }
    >
      <div className="flow-scroll">
        <div className="flow-map" style={{ width, height }}>
          <svg className="flow-lines" width={width} height={height} aria-hidden="true">
            <defs>
              <marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0 0 L8 4 L0 8 z" fill="currentColor" />
              </marker>
            </defs>
            {nodes.flatMap((node) =>
              node.links
                .filter((link) => link.targetBoardId && positions.has(link.targetBoardId))
                .map((link) => {
                  const from = positions.get(node.board.id);
                  const to = positions.get(link.targetBoardId as string);
                  if (!from || !to) return null;
                  const sx = from.x + CARD_W;
                  const sy = from.y + CARD_H / 2;
                  const tx = to.x;
                  const ty = to.y + CARD_H / 2;
                  const forward = tx >= sx;
                  const c1x = forward ? sx + 44 : sx + 70;
                  const c2x = forward ? tx - 44 : tx - 70;
                  return (
                    <path
                      key={`${node.board.id}-${link.element.id}`}
                      d={`M ${sx} ${sy} C ${c1x} ${sy}, ${c2x} ${ty}, ${tx} ${ty}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      markerEnd="url(#flow-arrow)"
                    />
                  );
                })
            )}
          </svg>
          {nodes.map((node, index) => {
            const position = positions.get(node.board.id);
            if (!position) return null;
            const isStart = node.board.id === project.startBoardId;
            const external = node.links.filter((link) => link.external).length;
            const missingCount = missing.filter((item) => item.boardId === node.board.id).length;
            return (
              <button
                key={node.board.id}
                type="button"
                className={`flow-node${isStart ? ' start' : ''}`}
                style={{ left: position.x, top: position.y }}
                onClick={() => {
                  useEditorStore.getState().setBoard(node.board.id);
                  onClose();
                }}
                title={`Open ${node.board.name}`}
              >
                <span className="flow-node-thumb">
                  <BoardThumbnail project={project} board={node.board} />
                  <span className="flow-node-index">{index + 1}</span>
                  {isStart ? (
                    <span className="flow-start">
                      <Flag size={10} /> Start
                    </span>
                  ) : null}
                </span>
                <span className="flow-node-copy">
                  <strong>{node.board.name}</strong>
                  <small>
                    {node.board.width} × {node.board.height}
                  </small>
                  <span className="flow-node-links">
                    {node.links.length ? (
                      <span>
                        <ArrowRight size={11} /> {node.links.length} link{node.links.length === 1 ? '' : 's'}
                      </span>
                    ) : (
                      <span className="muted">No links</span>
                    )}
                    {external ? (
                      <span>
                        <ExternalLink size={11} /> {external}
                      </span>
                    ) : null}
                    {missingCount ? (
                      <span className="flow-warning">
                        <TriangleAlert size={11} /> {missingCount} missing
                      </span>
                    ) : null}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {missing.length ? (
        <div className="flow-missing">
          <TriangleAlert size={14} />
          <span>
            {missing.length} link{missing.length === 1 ? ' points' : 's point'} to a board that no longer exists. Select
            the element and update its Prototype link.
          </span>
        </div>
      ) : null}
    </Modal>
  );
}
