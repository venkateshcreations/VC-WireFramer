import { Box, FolderOpen, Image as ImageIcon, LayoutGrid } from 'lucide-react';
import { useEditorStore } from '../../stores/editor';
import { useUiStore } from '../../stores/ui';
import { ComponentsPanel } from '../sidebar/ComponentsPanel';
import { BoardsPanel } from '../sidebar/BoardsPanel';
import { AssetsPanel } from '../sidebar/AssetsPanel';
import type { LeftTab } from '../../stores/ui';

const TABS: { id: LeftTab; label: string; icon: React.ReactNode }[] = [
  { id: 'components', label: 'Components', icon: <Box size={15} /> },
  { id: 'boards', label: 'Boards', icon: <LayoutGrid size={15} /> },
  { id: 'assets', label: 'Assets', icon: <ImageIcon size={15} /> }
];

export function LeftSidebar({ width }: { width: number }) {
  const tab = useUiStore((state) => state.leftTab);
  const projectName = useEditorStore((state) => state.project.name);
  return (
    <aside className="left-sidebar" style={{ width }}>
      <div className="sidebar-tabs" role="tablist" aria-label="Library">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            className={`sidebar-tab${tab === entry.id ? ' active' : ''}`}
            onClick={() => useUiStore.getState().setLeftTab(entry.id)}
          >
            {entry.icon}
            <span>{entry.label}</span>
          </button>
        ))}
      </div>
      <div className="sidebar-content">
        {tab === 'components' ? <ComponentsPanel /> : null}
        {tab === 'boards' ? <BoardsPanel /> : null}
        {tab === 'assets' ? <AssetsPanel /> : null}
      </div>
      <div className="sidebar-project">
        <FolderOpen size={12} />
        <span title={projectName}>{projectName}</span>
      </div>
    </aside>
  );
}
