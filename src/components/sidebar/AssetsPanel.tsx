import { Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { useEditorStore } from '../../stores/editor';
import { useUiStore } from '../../stores/ui';
import { useCommands } from '../../hooks/useCommands';
import type { Asset } from '../../types';

export function AssetsPanel() {
  const assets = useEditorStore((state) => state.project.assets);
  const commands = useCommands();

  const insert = (asset: Asset) => {
    const editor = useEditorStore.getState();
    const board = editor.currentBoard();
    if (!board) return;
    const scale = Math.min(1, 480 / Math.max(1, asset.width), 360 / Math.max(1, asset.height));
    const width = Math.max(40, Math.round(asset.width * scale));
    const height = Math.max(30, Math.round(asset.height * scale));
    editor.addAsset(asset);
    editor.addElement('image', Math.max(24, Math.round((board.width - width) / 2)), Math.max(24, Math.round((board.height - height) / 2)), {
      w: width,
      h: height,
      text: asset.name,
      props: { assetId: asset.id, fit: 'cover' }
    });
  };

  return (
    <div className="sidebar-panel assets-panel">
      <div className="sidebar-panel-head">
        <div>
          <h3>Assets</h3>
          <p>Images stay embedded in the project file.</p>
        </div>
        <button type="button" className="button tiny primary" onClick={() => void commands.importImages()} title="Import images">
          <Plus size={13} /> Import
        </button>
      </div>
      {assets.length === 0 ? (
        <div className="empty-state assets-empty">
          <ImageIcon size={28} />
          <h4>No images yet</h4>
          <p>Drop screenshots or photos anywhere to add them, or import files here. Assets never leave this computer.</p>
          <button type="button" className="button secondary" onClick={() => void commands.importImages()}>
            Choose images
          </button>
        </div>
      ) : (
        <div className="asset-grid">
          {assets.map((asset) => (
            <figure key={asset.id} className="asset-card">
              <button type="button" className="asset-image" onClick={() => insert(asset)} title={`Insert ${asset.name}`}>
                <img src={asset.dataUrl} alt={asset.name} loading="lazy" />
              </button>
              <figcaption>
                <span title={asset.name}>{asset.name}</span>
                <button
                  type="button"
                  className="icon-button danger"
                  title="Remove asset"
                  onClick={() => {
                    useUiStore.getState().requestConfirm({
                      title: 'Remove image?',
                      message: `“${asset.name}” will be removed from the project. Elements using it will show a placeholder.`,
                      confirmLabel: 'Remove asset',
                      danger: true,
                      action: () => useEditorStore.getState().removeAsset(asset.id)
                    });
                  }}
                >
                  <Trash2 size={12} />
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
