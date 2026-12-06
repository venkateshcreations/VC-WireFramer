import { createRoot } from 'react-dom/client';
import { App } from './App';
import { useEditorStore } from './stores/editor';
import { createFromTemplate } from './templates';
import './styles.css';

const store = useEditorStore.getState();
if (!store.project.boards.length) {
  store.loadProject(createFromTemplate('blank'), null);
}

const container = document.getElementById('root');
if (!container) throw new Error('The root container is missing.');

createRoot(container).render(<App />);
