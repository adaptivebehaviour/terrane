import folderOpenIcon from './icons/folder-open.svg';
import folderPlusIcon from './icons/folder-plus.svg';
import plusIcon from './icons/plus.svg';

/** The horizontal strip of buttons at the top of the screen. */
export function Toolbar({ onNewWorkspace, onOpenWorkspace, onAdd }: { onNewWorkspace(): void; onOpenWorkspace(): void; onAdd(): void }) {
  return (
    <nav className="flex items-center gap-1 border-b border-[var(--border-default)] p-1" data-testid="toolbar">
      <ToolbarButton label="New workspace" icon={folderPlusIcon} testId="new-workspace" onClick={onNewWorkspace} />
      <ToolbarButton label="Open workspace" icon={folderOpenIcon} testId="open-workspace" onClick={onOpenWorkspace} />
      <ToolbarButton label="Add" icon={plusIcon} testId="add" onClick={onAdd} />
    </nav>
  );
}

function ToolbarButton({ label, icon, testId, onClick }: { label: string; icon: string; testId: string; onClick?: () => void }) {
  return (
    <button type="button" title={label} aria-label={label} data-testid={testId} onClick={onClick} className="icon-button icon-button-ghost icon-button-sm">
      <img src={icon} alt="" className="h-5 w-5" />
    </button>
  );
}
