import { memo, useMemo, useState } from 'react';
import { ChevronDown, Plus, Search, Sparkles } from 'lucide-react';
import type { ComponentCategory, ComponentDefinition } from '../../types';
import { CATEGORY_ORDER, definitionsByCategory, searchComponents } from '../wireframe/registry';
import { useEditorStore } from '../../stores/editor';
import { useCommands } from '../../hooks/useCommands';
import { BoardThumbnail } from './BoardThumbnail';

const CATEGORIES: (ComponentCategory | 'All')[] = ['All', ...CATEGORY_ORDER];

const ComponentThumb = memo(function ComponentThumb({ definition }: { definition: ComponentDefinition }) {
  const project = useEditorStore((state) => state.project);
  const sample = useMemo(() => definition.create(0, 0), [definition]);
  const width = Math.max(definition.width, 8);
  const height = Math.max(definition.height, 8);
  const pad = Math.max(4, Math.min(width, height) * 0.06);

  return (
    <svg
      className="library-thumb-svg"
      viewBox={`${-pad} ${-pad} ${width + pad * 2} ${height + pad * 2}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <g>{definition.render(sample, { boardId: 'library', project })}</g>
    </svg>
  );
});

function LibraryCard({ definition }: { definition: ComponentDefinition }) {
  return (
    <button
      type="button"
      className="library-card"
      title={`Add ${definition.name}. Drag onto the canvas to place precisely.`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('application/x-vcwf-component', JSON.stringify({ type: definition.type }));
        event.dataTransfer.setData('text/plain', definition.type);
        event.dataTransfer.effectAllowed = 'copy';
      }}
      onClick={() => {
        const editor = useEditorStore.getState();
        const board = editor.currentBoard();
        if (!board) return;
        const x = Math.max(24, Math.round((board.width - definition.width) / 2 / 4) * 4);
        const y = Math.max(24, Math.round((board.height - definition.height) / 2 / 4) * 4);
        editor.addElement(definition.type, x, y);
        editor.setTool('select');
      }}
    >
      <span className="library-thumb">
        <ComponentThumb definition={definition} />
      </span>
      <span className="library-card-name">{definition.name}</span>
    </button>
  );
}

function SymbolsSection() {
  const project = useEditorStore((state) => state.project);
  const selection = useEditorStore((state) => state.selection);
  const commands = useCommands();

  return (
    <section className="library-symbols">
      <header className="sidebar-section-title">
        <Sparkles size={13} />
        Symbols
        <button
          type="button"
          className="sidebar-mini-button"
          title="Create a symbol from the selected elements"
          disabled={!selection.length}
          onClick={() => commands.createSymbolFromSelection()}
        >
          <Plus size={12} />
        </button>
      </header>
      {project.symbols.length === 0 ? (
        <p className="sidebar-hint">
          Select one or more elements, then click + to turn them into a reusable symbol.
        </p>
      ) : (
        <div className="symbol-list">
          {project.symbols.map((symbol) => {
            const source = project.boards.find((board) => board.id === symbol.boardId);
            return (
              <div key={symbol.id} className="symbol-row">
                <div className="symbol-thumb">
                  {source ? <BoardThumbnail project={project} board={source} /> : <Sparkles size={14} />}
                </div>
                <div className="symbol-meta">
                  <span>{symbol.name}</span>
                  <small>{Math.round(symbol.width)} × {Math.round(symbol.height)}</small>
                </div>
                <button type="button" className="button tiny secondary" onClick={() => commands.insertSymbol(symbol.id)}>
                  Place
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function ComponentsPanel() {
  const search = useEditorStore((state) => state.librarySearch);
  const category = useEditorStore((state) => state.libraryCategory);
  const setSearch = useEditorStore((state) => state.setLibrarySearch);
  const setCategory = useEditorStore((state) => state.setLibraryCategory);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const groups = useMemo(() => definitionsByCategory(), []);
  const results = useMemo(() => searchComponents(search, category), [category, search]);

  if (search.trim()) {
    return (
      <div className="sidebar-panel">
        <div className="library-search">
          <Search size={14} />
          <input autoFocus value={search} placeholder="Search components…" onChange={(event) => setSearch(event.target.value)} />
          <button type="button" className="library-search-clear" onClick={() => setSearch('')} aria-label="Clear search">
            ×
          </button>
        </div>
        <div className="sidebar-section-title">{results.length} result{results.length === 1 ? '' : 's'}</div>
        <div className="library-grid">
          {results.map((definition) => (
            <LibraryCard key={definition.type} definition={definition} />
          ))}
        </div>
        {!results.length ? <p className="sidebar-hint">No components match “{search}”.</p> : null}
        <SymbolsSection />
      </div>
    );
  }

  return (
    <div className="sidebar-panel">
      <div className="library-search">
        <Search size={14} />
        <input value={search} placeholder="Search components…" onChange={(event) => setSearch(event.target.value)} />
      </div>
      <div className="category-strip">
        {CATEGORIES.map((entry) => (
          <button
            key={entry}
            type="button"
            className={`category-chip${category === entry ? ' active' : ''}`}
            onClick={() => setCategory(entry)}
          >
            {entry}
          </button>
        ))}
      </div>
      <div className="library-scroll">
        {category !== 'All' ? (
          <div className="library-grid">
            {results.map((definition) => (
              <LibraryCard key={definition.type} definition={definition} />
            ))}
          </div>
        ) : (
          groups.map((group) => {
            const isOpen = !collapsed.has(group.category);
            return (
              <section key={group.category} className="library-section">
                <button
                  type="button"
                  className={`library-section-header${isOpen ? ' open' : ''}`}
                  onClick={() =>
                    setCollapsed((current) => {
                      const next = new Set(current);
                      if (next.has(group.category)) next.delete(group.category);
                      else next.add(group.category);
                      return next;
                    })
                  }
                >
                  <ChevronDown size={13} className="chevron" />
                  {group.category}
                  <span className="library-count">{group.definitions.length}</span>
                </button>
                {isOpen ? (
                  <div className="library-grid">
                    {group.definitions.map((definition) => (
                      <LibraryCard key={definition.type} definition={definition} />
                    ))}
                  </div>
                ) : null}
              </section>
            );
          })
        )}
        <SymbolsSection />
      </div>
      <div className="sidebar-footnote">Click to add · drag to place</div>
    </div>
  );
}
