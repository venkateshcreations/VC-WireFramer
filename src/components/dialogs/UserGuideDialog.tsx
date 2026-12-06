import { BookOpen, MousePointer2, Layers3, Link2, HardDrive, Component } from 'lucide-react';
import { Modal } from '../ui/Modal';

const SECTIONS = [
  {
    icon: MousePointer2,
    title: 'Draw and arrange',
    body: 'Pick a tool from the toolbar or press V, H, R, O, L, A or T. Drag on the canvas to draw, then move, resize and align with the inspector. Hold Space to pan and use Ctrl+0 to fit the board.'
  },
  {
    icon: Component,
    title: 'Build with components',
    body: 'Open the Components panel, click a component to add it to the centre of the board, or drag it exactly where you want it. Search by name or filter by category. Images can be imported from the Assets tab or with Ctrl+I.'
  },
  {
    icon: Layers3,
    title: 'Boards and layers',
    body: 'Create screens in the Boards panel and switch between them there. The Layers tab shows stacking order; drag rows to reorder or nest elements inside groups. Group with Ctrl+G and ungroup with Ctrl+Shift+G.'
  },
  {
    icon: Link2,
    title: 'Prototype links',
    body: 'Select an element, open Properties and choose a target board in the Link section. Press Ctrl+P to run the prototype, then click hotspots to navigate. Use the Prototype Flow dialog to review connections.'
  },
  {
    icon: BookOpen,
    title: 'Reusable symbols',
    body: 'Select elements and choose Create Symbol in the Components panel. Every placed copy follows the symbol source; edit the source board to update all instances, or detach a copy when it needs to diverge.'
  },
  {
    icon: HardDrive,
    title: 'Local-first files',
    body: 'Projects are portable .vcwf files with embedded images. Save with Ctrl+S, export PNG, SVG, PDF or JSON from the Export dialog, and recover unsaved work after a restart from the recovery prompt.'
  }
];

export function UserGuideDialog({ onClose }: { onClose: () => void }) {
  return (
    <Modal
      title="User guide"
      subtitle="Everything you need to go from blank board to clickable prototype."
      size="lg"
      onClose={onClose}
      footer={
        <button type="button" className="button primary" onClick={onClose}>
          Start creating
        </button>
      }
    >
      <div className="guide-grid">
        {SECTIONS.map(({ icon: Icon, title, body }) => (
          <section key={title} className="guide-section">
            <span className="guide-icon">
              <Icon size={17} />
            </span>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </section>
        ))}
      </div>
      <p className="guide-footnote">
        Open Help &gt; Keyboard Shortcuts for the full shortcut list. VC-WireFramer works entirely offline; no account
        or network connection is required.
      </p>
    </Modal>
  );
}
