import { useUiStore } from '../../stores/ui';
import type { Commands } from '../../hooks/useCommands';
import { NewProjectDialog } from './NewProjectDialog';
import { BoardSettingsDialog } from './BoardSettingsDialog';
import { ProjectSettingsDialog } from './ProjectSettingsDialog';
import { ExportDialog } from './ExportDialog';
import { FlowDialog } from './FlowDialog';
import { ShortcutsDialog } from './ShortcutsDialog';
import { AboutDialog } from './AboutDialog';
import { UserGuideDialog } from './UserGuideDialog';

export function DialogHost({ commands }: { commands: Commands }) {
  const dialog = useUiStore((state) => state.dialog);
  const close = () => useUiStore.getState().closeDialog();

  switch (dialog) {
    case 'newProject':
      return (
        <NewProjectDialog
          onClose={close}
          onCreate={(templateId, name) => {
            commands.createProject(templateId, name);
            close();
          }}
        />
      );
    case 'boardSettings':
      return <BoardSettingsDialog onClose={close} />;
    case 'projectSettings':
      return <ProjectSettingsDialog onClose={close} />;
    case 'export':
      return <ExportDialog onClose={close} />;
    case 'flow':
      return <FlowDialog onClose={close} />;
    case 'shortcuts':
      return <ShortcutsDialog onClose={close} />;
    case 'about':
      return <AboutDialog onClose={close} />;
    case 'guide':
      return <UserGuideDialog onClose={close} />;
    default:
      return null;
  }
}
