import { Layers, SlidersHorizontal } from 'lucide-react';
import { useUiStore } from '../../stores/ui';
import { PropertiesPanel } from './PropertiesPanel';
import { LayersPanel } from './LayersPanel';

export function Inspector({ width }: { width: number }) {
  const tab = useUiStore((state) => state.inspectorTab);
  return (
    <aside className="inspector" style={{ width }}>
      <div className="sidebar-tabs inspector-tabs" role="tablist" aria-label="Inspector">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'properties'}
          className={`sidebar-tab${tab === 'properties' ? ' active' : ''}`}
          onClick={() => useUiStore.getState().setInspectorTab('properties')}
        >
          <SlidersHorizontal size={15} />
          <span>Properties</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'layers'}
          className={`sidebar-tab${tab === 'layers' ? ' active' : ''}`}
          onClick={() => useUiStore.getState().setInspectorTab('layers')}
        >
          <Layers size={15} />
          <span>Layers</span>
        </button>
      </div>
      <div className="inspector-content">{tab === 'properties' ? <PropertiesPanel /> : <LayersPanel />}</div>
    </aside>
  );
}
