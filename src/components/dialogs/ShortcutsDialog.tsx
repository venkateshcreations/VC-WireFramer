import { Keyboard } from 'lucide-react';
import { Modal } from '../ui/Modal';

const GROUPS: { title: string; shortcuts: [string, string][] }[] = [
  {
    title: 'Tools',
    shortcuts: [
      ['V', 'Select'],
      ['H', 'Pan'],
      ['R', 'Rectangle'],
      ['O', 'Ellipse'],
      ['L', 'Line'],
      ['A', 'Arrow'],
      ['T', 'Text']
    ]
  },
  {
    title: 'File',
    shortcuts: [
      ['Ctrl+N', 'New project'],
      ['Ctrl+O', 'Open project'],
      ['Ctrl+S', 'Save'],
      ['Ctrl+Shift+S', 'Save as'],
      ['Ctrl+E', 'Export dialog'],
      ['Ctrl+Shift+E', 'Quick export PNG'],
      ['Ctrl+P', 'Preview prototype']
    ]
  },
  {
    title: 'Edit',
    shortcuts: [
      ['Ctrl+Z', 'Undo'],
      ['Ctrl+Shift+Z', 'Redo'],
      ['Ctrl+X / C / V', 'Cut / copy / paste'],
      ['Ctrl+D', 'Duplicate'],
      ['Ctrl+A', 'Select all'],
      ['Ctrl+G', 'Group'],
      ['Ctrl+Shift+G', 'Ungroup'],
      ['Delete', 'Delete selection']
    ]
  },
  {
    title: 'Arrange',
    shortcuts: [
      ['Ctrl+]', 'Bring forward'],
      ['Ctrl+[', 'Send backward'],
      ['Ctrl+Shift+]', 'Bring to front'],
      ['Ctrl+Shift+[', 'Send to back'],
      ['Ctrl+L', 'Lock / unlock'],
      ['Arrows', 'Nudge 1px'],
      ['Shift+Arrows', 'Nudge 10px']
    ]
  },
  {
    title: 'View',
    shortcuts: [
      ['Ctrl+0', 'Fit board'],
      ['Ctrl+1', 'Actual size'],
      ['Ctrl+=', 'Zoom in'],
      ['Ctrl+-', 'Zoom out'],
      ['Space+drag', 'Pan canvas'],
      ['?', 'Show shortcuts']
    ]
  },
  {
    title: 'Board',
    shortcuts: [
      ['Ctrl+Shift+N', 'New board'],
      ['Enter / F2', 'Edit text'],
      ['Double-click', 'Edit text'],
      ['Esc', 'Deselect / close']
    ]
  }
];

export function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  return (
    <Modal
      title="Keyboard shortcuts"
      subtitle="Work faster without leaving the canvas."
      size="lg"
      onClose={onClose}
      footer={
        <>
          <span className="dialog-hint">
            <Keyboard size={13} /> Shortcuts work when focus is not in a text field.
          </span>
          <button type="button" className="button primary" onClick={onClose}>
            Got it
          </button>
        </>
      }
    >
      <div className="shortcut-grid">
        {GROUPS.map((group) => (
          <section key={group.title} className="shortcut-group">
            <h3>{group.title}</h3>
            <dl>
              {group.shortcuts.map(([keys, label]) => (
                <div key={`${group.title}-${keys}`} className="shortcut-row">
                  <dt>{label}</dt>
                  <dd>
                    {keys.split(' / ').map((part) => (
                      <kbd key={part}>{part}</kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Modal>
  );
}
